import re
from typing import List, Tuple
from app.schemas.query import ParsedQuery, PerformanceIssue

class PerformanceAnalysisEngine:
    def analyze(self, query: str, parsed: ParsedQuery) -> Tuple[int, str, List[PerformanceIssue]]:
        issues: List[PerformanceIssue] = []
        sql_upper = query.upper()

        # Rule 1: SELECT *
        if parsed.queryType == "SELECT" and ("*" in parsed.columns or re.search(r'\bSELECT\s+\*\b', sql_upper)):
            issues.append(PerformanceIssue(
                ruleId="RULE_SELECT_STAR",
                issue="Avoid selecting all columns. Fetch only required columns.",
                severity="High",
                penalty=18,
                details="SELECT * retrieves all table columns, which bloats network payload, prevents covering indexes (index-only scans), and forces disk read of TOAST / large overflow attributes.",
                recommendation="Replace '*' with only the explicit column names required by your client application (e.g., SELECT id, name, email)."
            ))

        # Rule 2: Missing WHERE Condition
        if parsed.queryType in ["SELECT", "UPDATE", "DELETE"]:
            # Ignore purely aggregated queries without group by (e.g. SELECT COUNT(*) FROM t)
            is_simple_agg = parsed.hasAggregations and not parsed.groupBy and len(parsed.columns) == 1
            if not parsed.whereConditions and not is_simple_agg and len(parsed.tables) > 0:
                severity = "Critical" if parsed.queryType in ["UPDATE", "DELETE"] else "High"
                penalty = 30 if parsed.queryType in ["UPDATE", "DELETE"] else 22
                issues.append(PerformanceIssue(
                    ruleId="RULE_MISSING_WHERE",
                    issue="Potential Full Table Scan (Sequential Scan).",
                    severity=severity,
                    penalty=penalty,
                    details=f"The {parsed.queryType} query does not specify a WHERE clause. The storage engine must inspect every page and block in the heap.",
                    recommendation="Add a selective WHERE filter restricting the result set, or add a strict LIMIT clause for bounded pagination."
                ))

        # Rule 3: Excessive JOINs (> 3 joins)
        if len(parsed.joins) > 3 or len(parsed.tables) > 4:
            issues.append(PerformanceIssue(
                ruleId="RULE_EXCESSIVE_JOINS",
                issue="Complex join operation detected (more than three joins).",
                severity="High",
                penalty=20,
                details=f"Query joins {len(parsed.joins)} relations. The query planner's permutation space explodes exponentially (O(N!)), which increases planning latency and hash/merge join memory usage.",
                recommendation="Break down complex joins into denormalized views, materialize intermediate results, or split into targeted queries with application-level caching."
            ))

        # Rule 4: Leading wildcard LIKE '%keyword%'
        for cond in parsed.whereConditions:
            if re.search(r"LIKE\s+['\"][%_]", cond, re.IGNORECASE):
                issues.append(PerformanceIssue(
                    ruleId="RULE_LEADING_WILDCARD",
                    issue="Index cannot be efficiently utilized (leading wildcard search).",
                    severity="High",
                    penalty=20,
                    details=f"Condition '{cond.strip()}' uses a leading wildcard '%'. Standard B-Tree indexes only support left-anchored prefix lookups (e.g. 'prefix%').",
                    recommendation="Use PostgreSQL pg_trgm trigram GIN indexes, Full-Text Search (to_tsvector / tsquery), or Elasticsearch for substring matches."
                ))
                break

        # Rule 5: Nested Subqueries
        if parsed.subqueriesCount > 0:
            issues.append(PerformanceIssue(
                ruleId="RULE_NESTED_SUBQUERIES",
                issue="Nested subquery detected. Consider JOINs or CTE optimization.",
                severity="Medium",
                penalty=15,
                details=f"Found {parsed.subqueriesCount} subqueries. Correlated subqueries execute repetitively for every row of the outer table (N * M complexity).",
                recommendation="Refactor the subquery into a standard INNER/LEFT JOIN or a Common Table Expression (WITH clause) so the optimizer can vectorize execution."
            ))

        # Rule 6: Non-sargable functions on filtered columns (e.g. YEAR(col)=2024, UPPER(email)=...)
        for cond in parsed.whereConditions:
            if re.search(r'\b(YEAR|MONTH|DAY|DATE|TO_CHAR|LOWER|UPPER|SUBSTRING)\s*\([a-zA-Z0-9_.]+\)\s*=', cond, re.IGNORECASE):
                issues.append(PerformanceIssue(
                    ruleId="RULE_NON_SARGABLE_FUNCTION",
                    issue="Non-Sargable predicate: function call on indexed column.",
                    severity="High",
                    penalty=20,
                    details=f"Predicate '{cond.strip()}' wraps the target column in a scalar function. This prevents the database from performing B-Tree index seeks.",
                    recommendation="Rewrite condition to a sargable range comparison, e.g. 'col >= 2024-01-01 AND col < 2025-01-01', or create a functional/expression index."
                ))
                break

        # Rule 7: OR Conditions in WHERE
        if re.search(r'\bWHERE\b.*?\bOR\b', query, re.IGNORECASE | re.DOTALL):
            issues.append(PerformanceIssue(
                ruleId="RULE_OR_CONDITIONS",
                issue="OR conditions can invalidate single index lookups.",
                severity="Medium",
                penalty=12,
                details="OR clauses often prevent index range scans because rows satisfying either branch must be evaluated, forcing bitmap index merge or seq scan.",
                recommendation="Consider rewriting the query using 'UNION ALL' or replacing OR with an 'IN (...)' list if querying the same column."
            ))

        # Rule 8: Missing LIMIT on non-aggregated SELECT with multiple rows
        if parsed.queryType == "SELECT" and not parsed.hasLimit and not parsed.hasAggregations and len(parsed.tables) > 0:
            if not any(i.ruleId == "RULE_MISSING_WHERE" for i in issues):
                issues.append(PerformanceIssue(
                    ruleId="RULE_MISSING_LIMIT",
                    issue="Unbounded SELECT query without LIMIT pagination.",
                    severity="Low",
                    penalty=8,
                    details="The query does not limit the maximum row count returned, risking memory spikes in application connection pools during growth.",
                    recommendation="Enforce pagination using LIMIT <count> OFFSET <start> or keyset cursor pagination."
                ))

        # Rule 9: Cartesian Join (e.g. FROM table1, table2 without WHERE match)
        if len(parsed.tables) > 1 and len(parsed.joins) == 0:
            # Comma-separated tables without joins
            issues.append(PerformanceIssue(
                ruleId="RULE_CARTESIAN_PRODUCT",
                issue="Potential Cartesian product detected (implicit CROSS JOIN).",
                severity="Critical",
                penalty=30,
                details=f"Multiple tables {parsed.tables} are listed in FROM without explicit JOIN ON clauses.",
                recommendation="Convert comma joins to explicit ANSI JOINs with clear ON predicates (e.g., INNER JOIN orders ON customers.id = orders.customer_id)."
            ))

        # Calculate final performance score
        total_penalty = sum(issue.penalty for issue in issues)
        score = max(5, min(100, 100 - total_penalty))

        # If zero issues found, award clean 98 or 100
        if not issues:
            score = 100

        # Classification
        if score >= 90:
            category = "Excellent"
        elif score >= 70:
            category = "Good"
        elif score >= 50:
            category = "Moderate"
        else:
            category = "Poor"

        return score, category, issues
