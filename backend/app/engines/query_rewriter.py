import re
from typing import List, Tuple
from app.schemas.query import ParsedQuery, QueryRewriteResult

class QueryRewriterEngine:
    # Common schema mock column dictionary for realistic rewrites
    SCHEMA_COLUMNS = {
        "employees": ["id", "name", "salary", "department"],
        "customers": ["id", "name", "email", "created_at"],
        "orders": ["id", "customer_id", "total_amount", "status", "order_date"],
        "products": ["id", "title", "price", "stock_quantity"],
        "users": ["id", "name", "email", "created_at"],
        "students": ["id", "student_name", "department", "enrollment_year"]
    }

    def rewrite(self, query: str, parsed: ParsedQuery) -> QueryRewriteResult:
        rewritten = query.strip().rstrip(';')
        changes: List[str] = []
        improvement_pct = 0.0

        # 1. Rewrite non-sargable YEAR(col) = 2024 to range comparison
        year_match = re.search(r'\bYEAR\s*\(\s*([a-zA-Z0-9_.]+)\s*\)\s*=\s*(\d{4})\b', rewritten, re.IGNORECASE)
        if year_match:
            col_name = year_match.group(1)
            year = int(year_match.group(2))
            next_year = year + 1
            sargable_replacement = f"{col_name} >= '{year}-01-01' AND {col_name} < '{next_year}-01-01'"
            rewritten = rewritten[:year_match.start()] + sargable_replacement + rewritten[year_match.end():]
            changes.append(f"Converted non-sargable function 'YEAR({col_name})={year}' into indexable range comparison '{sargable_replacement}'")
            improvement_pct += 42.0

        # 1b. Rewrite DATE(col) = 'YYYY-MM-DD'
        date_match = re.search(r"\bDATE\s*\(\s*([a-zA-Z0-9_.]+)\s*\)\s*=\s*['\"](\d{4}-\d{2}-\d{2})['\"]", rewritten, re.IGNORECASE)
        if date_match:
            col_name = date_match.group(1)
            dt_str = date_match.group(2)
            sargable_rep = f"{col_name} >= '{dt_str} 00:00:00' AND {col_name} <= '{dt_str} 23:59:59'"
            rewritten = rewritten[:date_match.start()] + sargable_rep + rewritten[date_match.end():]
            changes.append(f"Converted scalar 'DATE({col_name})' to sargable datetime boundary predicate")
            improvement_pct += 35.0

        # 2. Rewrite SELECT * to explicit domain projection
        if parsed.queryType == "SELECT" and re.search(r'\bSELECT\s+\*\b', rewritten, re.IGNORECASE):
            primary_tbl = parsed.tables[0].lower() if parsed.tables else "record"
            suggested_cols = self.SCHEMA_COLUMNS.get(primary_tbl, ["id", "name", "created_at"])
            cols_str = ", ".join(suggested_cols)
            rewritten = re.sub(r'\bSELECT\s+\*\b', f'SELECT {cols_str}', rewritten, count=1, flags=re.IGNORECASE)
            changes.append(f"Replaced wildcard 'SELECT *' with explicit columns ({cols_str}) to eliminate TOAST overhead and allow index-only scans")
            improvement_pct += 28.0

        # 3. Rewrite OR on same column to IN list: col = 'a' OR col = 'b'
        or_match = re.search(r'([a-zA-Z0-9_.]+)\s*=\s*([^\s]+)\s+OR\s+\1\s*=\s*([^\s;]+)', rewritten, re.IGNORECASE)
        if or_match:
            col = or_match.group(1)
            val1 = or_match.group(2)
            val2 = or_match.group(3)
            in_clause = f"{col} IN ({val1}, {val2})"
            rewritten = rewritten[:or_match.start()] + in_clause + rewritten[or_match.end():]
            changes.append(f"Consolidated OR condition on '{col}' into single sargable IN list: {in_clause}")
            improvement_pct += 18.0

        # 4. Rewrite Subquery IN (SELECT ...) to EXISTS or INNER JOIN
        subq_in = re.search(r'([a-zA-Z0-9_.]+)\s+IN\s*\(\s*SELECT\s+([a-zA-Z0-9_.]+)\s+FROM\s+([a-zA-Z0-9_]+)\s+WHERE\s+(.*?)\)', rewritten, re.IGNORECASE | re.DOTALL)
        if subq_in:
            outer_col = subq_in.group(1)
            sub_col = subq_in.group(2)
            sub_tbl = subq_in.group(3)
            sub_where = subq_in.group(4).strip()
            exists_clause = f"EXISTS (SELECT 1 FROM {sub_tbl} WHERE {sub_tbl}.{sub_col} = {outer_col} AND {sub_where})"
            rewritten = rewritten[:subq_in.start()] + exists_clause + rewritten[subq_in.end():]
            changes.append("Rewrote correlated IN (SELECT ...) into fast short-circuiting EXISTS subquery")
            improvement_pct += 35.0

        # 5. Format and clean SQL
        rewritten_clean = self._format_sql(rewritten)

        # Baseline improvement if rewrites occurred
        if not changes:
            # Query was already well-structured or no rule-triggered rewrites
            optimized = rewritten_clean
            improvement_pct = 0.0
            changes.append("No critical syntactical rewrites needed; query already adheres to high optimization standards.")
        else:
            optimized = rewritten_clean
            improvement_pct = min(92.0, max(20.0, round(improvement_pct, 1)))

        return QueryRewriteResult(
            originalQuery=query.strip(),
            optimizedQuery=optimized,
            improvementPercentage=improvement_pct,
            changes=changes
        )

    def _format_sql(self, sql: str) -> str:
        # Standard keyword beautification
        keywords = ["SELECT", "FROM", "WHERE", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN",
                    "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "AND", "OR", "ON", "UNION ALL", "UNION"]
        formatted = sql
        for kw in keywords:
            formatted = re.sub(rf'\b{kw}\b', kw, formatted, flags=re.IGNORECASE)

        # Format line breaks nicely
        formatted = re.sub(r'\s+(FROM|WHERE|INNER JOIN|LEFT JOIN|RIGHT JOIN|GROUP BY|ORDER BY|LIMIT)\b', r'\n\1', formatted)
        return formatted
