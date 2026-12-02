from typing import List
from app.schemas.query import ParsedQuery, CostEstimate, PerformanceIssue

class CostEstimationEngine:
    def estimate(self, parsed: ParsedQuery, issues: List[PerformanceIssue]) -> CostEstimate:
        # Base database calibration units (similar to PostgreSQL planner)
        base_cost = 1.0
        table_scans = 0
        join_cost = 0.0
        scan_prob = 10

        # Evaluate table scan likelihood
        has_missing_where = any(i.ruleId == "RULE_MISSING_WHERE" for i in issues)
        has_wildcard = any(i.ruleId == "RULE_LEADING_WILDCARD" for i in issues)
        has_non_sargable = any(i.ruleId == "RULE_NON_SARGABLE_FUNCTION" for i in issues)

        if has_missing_where:
            table_scans += max(1, len(parsed.tables))
            scan_prob = 98
            base_cost += 35.0 * len(parsed.tables)
        elif has_wildcard or has_non_sargable:
            table_scans += 1
            scan_prob = 85
            base_cost += 22.0
        elif not parsed.whereConditions and parsed.queryType == "SELECT":
            scan_prob = 75
            base_cost += 15.0
        else:
            scan_prob = 25
            base_cost += 4.5

        # Evaluate JOIN complexity
        num_joins = len(parsed.joins)
        if num_joins > 0:
            # Join cost scales with factorial or polynomial factor
            join_cost = round((num_joins * 3.5) + (num_joins ** 1.8), 1)
            base_cost += join_cost
            if num_joins > 3:
                base_cost += 25.0

        # Subqueries penalty
        if parsed.subqueriesCount > 0:
            base_cost += parsed.subqueriesCount * 14.0

        # SELECT * penalty
        if "*" in parsed.columns:
            base_cost += 6.0

        # Cartesian join penalty
        if any(i.ruleId == "RULE_CARTESIAN_PRODUCT" for i in issues):
            base_cost += 80.0
            table_scans += max(2, len(parsed.tables))
            scan_prob = 100

        # Round cost
        execution_cost = round(base_cost, 1)

        # Categorize Complexity
        if execution_cost < 15:
            complexity = "Low"
            expected_latency = "< 5ms (Cached / Fast Index Scan)"
            io_impact = "Minimal"
        elif execution_cost < 40:
            complexity = "Medium"
            expected_latency = "12ms - 55ms (Moderate I/O)"
            io_impact = "Moderate"
        elif execution_cost < 85:
            complexity = "High"
            expected_latency = "150ms - 650ms (Significant Table Scans)"
            io_impact = "High"
        else:
            complexity = "Critical"
            expected_latency = "> 2.5s (Heavy I/O, Buffer Thrashing)"
            io_impact = "Severe"

        return CostEstimate(
            executionCost=execution_cost,
            complexity=complexity,
            tableScans=table_scans,
            joinCost=join_cost,
            scanProbability=scan_prob,
            expectedLatency=expected_latency,
            ioBufferImpact=io_impact
        )
