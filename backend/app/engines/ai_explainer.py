from typing import List
from app.schemas.query import ParsedQuery, PerformanceIssue, CostEstimate, AIExplanation

class AIExplanationEngine:
    def explain(
        self,
        query: str,
        parsed: ParsedQuery,
        score: int,
        category: str,
        issues: List[PerformanceIssue],
        cost: CostEstimate
    ) -> AIExplanation:

        # 1. Summary
        if score >= 90:
            summary = (
                f"This {parsed.queryType} query shows exceptional structural efficiency with a score of {score}/100. "
                f"The optimizer predicts low execution cost ({cost.executionCost}) and minimal I/O impact ({cost.ioBufferImpact}). "
                f"Predicates and projections follow database performance best practices."
            )
        elif score >= 70:
            summary = (
                f"The query scored {score}/100 ({category}). While fundamentally operable, minor bottlenecks exist "
                f"that could lead to degraded throughput under concurrent peak loads. Estimated latency is {cost.expectedLatency}."
            )
        elif score >= 50:
            summary = (
                f"The query scored {score}/100 ({category}) with an estimated execution cost of {cost.executionCost}. "
                f"It triggers {len(issues)} database performance warning(s), presenting a {cost.scanProbability}% likelihood "
                f"of unindexed sequential scans or high join memory overhead."
            )
        else:
            summary = (
                f"CRITICAL: The query scored only {score}/100 ({category}). The database engine will likely perform "
                f"exhaustive full table scans ({cost.tableScans} detected) or complex joins with high latency ({cost.expectedLatency}). "
                f"Immediate refactoring and index deployment are strongly recommended."
            )

        # 2. Execution Plan Walkthrough
        steps = []
        if cost.tableScans > 0:
            steps.append(
                f"1. [Storage Engine - Heap Fetch]: Without an applicable index, the engine initiates a sequential scan (Seq Scan) across table '{', '.join(parsed.tables)}', reading storage pages from disk into the database Shared Buffers."
            )
        else:
            steps.append(
                f"1. [Index Seek]: The optimizer leverages an existing or recommended B-Tree index to perform root-to-leaf binary search in O(log N) page reads."
            )

        if parsed.whereConditions:
            steps.append(
                f"2. [Filter Evaluation]: Predicates ({'; '.join(parsed.whereConditions)}) are evaluated on each row. In non-sargable expressions, the CPU evaluates scalar functions row-by-row, preventing index boundary pushdown."
            )

        if parsed.joins:
            steps.append(
                f"3. [Join Phase]: The planner builds hash tables or nested loop structures for {len(parsed.joins)} joined relations. If join keys lack indexes, memory spills to temporary work_mem disk files."
            )

        if "*" in parsed.columns:
            steps.append(
                "4. [Projection Phase]: All columns including unneeded large text/blob fields are projected, causing excessive tuple serialization and higher network socket bandwidth usage."
            )
        else:
            steps.append(
                f"4. [Projection Phase]: Only required target columns ({', '.join(parsed.columns[:4])}) are projected, allowing maximum cache density in client buffers."
            )

        execution_plan_walkthrough = "\n".join(steps)

        # 3. Bottlenecks Deep Dive
        if issues:
            deep_dives = []
            for idx, issue in enumerate(issues, 1):
                deep_dives.append(f"{idx}. **{issue.issue}** (Severity: {issue.severity}, Penalty: -{issue.penalty} pts):\n   {issue.details}\n   *Mitigation*: {issue.recommendation}")
            bottlenecks_deep_dive = "\n\n".join(deep_dives)
        else:
            bottlenecks_deep_dive = "No critical anti-patterns detected. The query avoids wildcard table scans, cartesian products, and non-sargable function wraps."

        # 4. Optimization Rationale
        rationale_parts = []
        if any(i.ruleId == "RULE_SELECT_STAR" for i in issues):
            rationale_parts.append(
                "Pruning SELECT * removes disk reads of large off-page TOAST attributes and enables the database to execute Index-Only Scans directly from RAM."
            )
        if any(i.ruleId == "RULE_LEADING_WILDCARD" for i in issues):
            rationale_parts.append(
                "Replacing or supporting leading wildcards with Trigram GIN indexes allows the database engine to search inverted word n-grams rather than sequentially inspecting millions of text bytes."
            )
        if any(i.ruleId == "RULE_NON_SARGABLE_FUNCTION" for i in issues):
            rationale_parts.append(
                "Converting scalar functions to range operators makes the predicate 'SARGable' (Search-Argument-Able), enabling the optimizer to execute index leaf boundary scans."
            )
        if any(i.ruleId == "RULE_MISSING_WHERE" for i in issues):
            rationale_parts.append(
                "Adding selective filters or bounds prevents exhaustive sequential disk scans, bounding execution time to milliseconds."
            )

        if not rationale_parts:
            rationale_parts.append("Maintaining explicit projections and targeted indexing ensures queries remain bounded in sub-millisecond execution times as dataset scales.")

        optimization_rationale = " ".join(rationale_parts)

        # 5. Senior Engineer Production Tips
        tips = [
            "Run 'EXPLAIN (ANALYZE, BUFFERS)' in PostgreSQL to measure exact shared hit buffer ratios and cache effectiveness.",
            "Verify that foreign key columns are indexed; Postgres does not automatically index foreign keys created by REFERENCES.",
            "Run 'VACUUM ANALYZE' after bulk inserts to update database catalog statistics (pg_statistic) so the cost-based optimizer makes accurate cardinality estimates.",
            "Utilize partial indexes (CREATE INDEX ... WHERE active = true) for heavily skewed boolean columns to save up to 90% index disk space.",
            "Configure connection pooling (e.g. PgBouncer or Neon connection pooling) to reuse server backend processes and eliminate connection handshake latency."
        ]

        return AIExplanation(
            summary=summary,
            executionPlanWalkthrough=execution_plan_walkthrough,
            bottlenecksDeepDive=bottlenecks_deep_dive,
            optimizationRationale=optimization_rationale,
            seniorEngineerTips=tips
        )
