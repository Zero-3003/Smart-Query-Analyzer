import re
from typing import List, Dict, Set
from app.schemas.query import ParsedQuery, IndexRecommendationItem

class IndexRecommendationEngine:
    def recommend(self, query: str, parsed: ParsedQuery) -> List[IndexRecommendationItem]:
        recommendations: List[IndexRecommendationItem] = []
        primary_table = parsed.tables[0] if parsed.tables else "target_table"

        # Extract WHERE columns per table
        table_filter_cols: Dict[str, List[str]] = {t: [] for t in parsed.tables}
        for cond in parsed.whereConditions:
            # Pattern matching: table.col = val or col = val
            matches = re.findall(r'([a-zA-Z0-9_]+)(?:\.([a-zA-Z0-9_]+))?\s*(?:=|>|<|>=|<=|LIKE|IN|BETWEEN)', cond, re.IGNORECASE)
            for m in matches:
                if m[1]:  # table.col format
                    t_name, col_name = m[0], m[1]
                    if t_name in table_filter_cols:
                        if col_name.lower() not in [c.lower() for c in table_filter_cols[t_name]]:
                            table_filter_cols[t_name].append(col_name)
                elif m[0]:  # col format
                    col_name = m[0]
                    # ignore SQL keywords that might get caught
                    if col_name.upper() not in ["AND", "OR", "WHERE", "NOT", "NULL", "SELECT", "YEAR", "MONTH", "DATE", "LOWER", "UPPER"]:
                        if primary_table in table_filter_cols:
                            if col_name.lower() not in [c.lower() for c in table_filter_cols[primary_table]]:
                                table_filter_cols[primary_table].append(col_name)

        # Extract JOIN keys
        join_foreign_keys: Dict[str, List[str]] = {t: [] for t in parsed.tables}
        for join in parsed.joins:
            if join.on:
                on_matches = re.findall(r'([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)', join.on)
                for t_name, col_name in on_matches:
                    if t_name in join_foreign_keys:
                        if col_name.lower() not in [c.lower() for c in join_foreign_keys[t_name]]:
                            join_foreign_keys[t_name].append(col_name)

        # 1. Recommend Composite Indexes for multi-column WHERE predicates
        for table, cols in table_filter_cols.items():
            if len(cols) >= 2:
                idx_name = f"idx_{table}_{'_'.join(cols[:3])}"
                col_list_sql = ", ".join(cols[:3])
                recommendations.append(IndexRecommendationItem(
                    indexName=idx_name,
                    tableName=table,
                    columns=cols[:3],
                    sql=f"CREATE INDEX {idx_name} ON {table}({col_list_sql});",
                    type="B-Tree Composite",
                    reason=f"Columns ({col_list_sql}) are queried together with AND predicates. A composite B-Tree index allows a single logarithmic tree traversal covering all filter bounds.",
                    expectedImprovement="85% - 95% reduction in page reads; converts sequential scan to Index Scan.",
                    impactScore=9.4
                ))
            elif len(cols) == 1:
                col = cols[0]
                idx_name = f"idx_{table}_{col}"
                recommendations.append(IndexRecommendationItem(
                    indexName=idx_name,
                    tableName=table,
                    columns=[col],
                    sql=f"CREATE INDEX {idx_name} ON {table}({col});",
                    type="B-Tree Single",
                    reason=f"Column '{col}' is used as a filter in WHERE predicate. Without an index, the database evaluates every record.",
                    expectedImprovement="75% - 90% faster lookup; enables O(log N) index seek.",
                    impactScore=8.8
                ))

        # 2. Recommend Indexes on JOIN Foreign Keys
        for table, fks in join_foreign_keys.items():
            for fk in fks:
                # Avoid duplicate if already covered in where index
                if table in table_filter_cols and fk in table_filter_cols[table]:
                    continue
                if fk.lower() not in ["id"]:  # Primary keys are usually already indexed
                    idx_name = f"idx_{table}_{fk}"
                    recommendations.append(IndexRecommendationItem(
                        indexName=idx_name,
                        tableName=table,
                        columns=[fk],
                        sql=f"CREATE INDEX {idx_name} ON {table}({fk});",
                        type="B-Tree Single (Foreign Key)",
                        reason=f"Foreign key '{table}.{fk}' is referenced in JOIN ON clause. An unindexed foreign key forces expensive Nested Loop / Hash Join scans.",
                        expectedImprovement="60% - 80% reduction in join hash build / probe time.",
                        impactScore=8.5
                    ))

        # 3. Check for Wildcard LIKE and recommend Trigram GIN index
        for cond in parsed.whereConditions:
            if re.search(r"LIKE\s+['\"][%_]", cond, re.IGNORECASE):
                # find column
                col_match = re.search(r'([a-zA-Z0-9_]+)\s+LIKE', cond, re.IGNORECASE)
                if col_match:
                    col = col_match.group(1)
                    idx_name = f"idx_{primary_table}_{col}_trgm"
                    recommendations.append(IndexRecommendationItem(
                        indexName=idx_name,
                        tableName=primary_table,
                        columns=[col],
                        sql=f"CREATE EXTENSION IF NOT EXISTS pg_trgm;\nCREATE INDEX {idx_name} ON {primary_table} USING gin ({col} gin_trgm_ops);",
                        type="Trigram GIN Index",
                        reason=f"Column '{col}' has substring wildcard matching ('%keyword%'). Standard B-Trees fail on leading wildcards. A GIN trigram index indexes 3-character sub-tokens.",
                        expectedImprovement="90%+ speedup for wildcard/fuzzy searches over sequential scans.",
                        impactScore=9.6
                    ))

        # 4. Covering Index Recommendation if SELECT has specific columns
        if parsed.columns and "*" not in parsed.columns and primary_table in table_filter_cols and table_filter_cols[primary_table]:
            filter_cols = table_filter_cols[primary_table]
            include_cols = [c for c in parsed.columns if c not in filter_cols and '.' not in c][:3]
            if include_cols:
                idx_name = f"idx_{primary_table}_{filter_cols[0]}_covering"
                include_str = ", ".join(include_cols)
                recommendations.append(IndexRecommendationItem(
                    indexName=idx_name,
                    tableName=primary_table,
                    columns=filter_cols + include_cols,
                    sql=f"CREATE INDEX {idx_name} ON {primary_table}({filter_cols[0]}) INCLUDE ({include_str});",
                    type="Covering Index (INCLUDE)",
                    reason=f"Allows Index-Only Scan. PostgreSQL can fulfill the entire query directly from the B-Tree leaf pages without touching heap storage pages.",
                    expectedImprovement="100% elimination of heap table reads (Zero Heap Fetches).",
                    impactScore=9.2
                ))

        return recommendations
