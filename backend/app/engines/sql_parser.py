import re
from typing import List, Dict, Any, Optional
import sqlparse
from sqlparse.sql import IdentifierList, Identifier, Where, Comparison, Parenthesis, Function
from sqlparse.tokens import Keyword, DML, Whitespace, Punctuation
from app.schemas.query import ParsedQuery, ParsedJoin

class SQLParserEngine:
    def __init__(self):
        self.agg_funcs = {"COUNT", "SUM", "AVG", "MIN", "MAX", "GROUP_CONCAT", "STRING_AGG"}

    def parse(self, raw_query: str) -> ParsedQuery:
        cleaned_sql = raw_query.strip().rstrip(';')
        parsed = sqlparse.parse(cleaned_sql)
        if not parsed:
            return ParsedQuery(
                queryType="UNKNOWN",
                tables=[],
                columns=[],
                joins=[],
                whereConditions=[],
                groupBy=[],
                orderBy=[],
                hasLimit=False,
                limitValue=None,
                subqueriesCount=0,
                hasAggregations=False
            )

        stmt = parsed[0]
        query_type = stmt.get_type() or "SELECT"
        if query_type == "UNKNOWN":
            first_word = cleaned_sql.split()[0].upper() if cleaned_sql else "SELECT"
            if first_word in ["SELECT", "INSERT", "UPDATE", "DELETE", "WITH", "CREATE", "ALTER", "DROP"]:
                query_type = first_word

        tables = self._extract_tables(cleaned_sql, stmt)
        columns = self._extract_columns(cleaned_sql, stmt, query_type)
        joins = self._extract_joins(cleaned_sql)
        where_conditions = self._extract_where_conditions(cleaned_sql, stmt)
        group_by = self._extract_group_by(cleaned_sql)
        order_by = self._extract_order_by(cleaned_sql)
        has_limit, limit_val = self._extract_limit(cleaned_sql)
        subqueries_count = self._count_subqueries(cleaned_sql)
        has_aggregations = self._check_aggregations(cleaned_sql)

        return ParsedQuery(
            queryType=query_type,
            tables=tables,
            columns=columns,
            joins=joins,
            whereConditions=where_conditions,
            groupBy=group_by,
            orderBy=order_by,
            hasLimit=has_limit,
            limitValue=limit_val,
            subqueriesCount=subqueries_count,
            hasAggregations=has_aggregations
        )

    def _extract_tables(self, sql: str, stmt: Any) -> List[str]:
        tables = []
        # Regex matching for FROM and JOIN clauses
        from_matches = re.findall(r'\bFROM\s+([a-zA-Z0-9_]+(?:\s*(?:AS\s*)?[a-zA-Z0-9_]+)?(?:\s*,\s*[a-zA-Z0-9_]+(?:\s*(?:AS\s*)?[a-zA-Z0-9_]+)?)*)', sql, re.IGNORECASE)
        for fm in from_matches:
            parts = fm.split(',')
            for part in parts:
                clean_part = part.strip()
                if clean_part and not clean_part.upper().startswith("SELECT"):
                    tbl = clean_part.split()[0]
                    if tbl.upper() not in ["WHERE", "GROUP", "ORDER", "JOIN", "LEFT", "RIGHT", "INNER", "OUTER", "HAVING"]:
                        tables.append(tbl)

        join_matches = re.findall(r'\b(?:INNER|LEFT|RIGHT|FULL|CROSS)?\s*JOIN\s+([a-zA-Z0-9_]+)', sql, re.IGNORECASE)
        for jm in join_matches:
            if jm not in tables:
                tables.append(jm)

        # UPDATE <table> / INSERT INTO <table>
        upd_match = re.search(r'\bUPDATE\s+([a-zA-Z0-9_]+)', sql, re.IGNORECASE)
        if upd_match:
            tables.append(upd_match.group(1))

        ins_match = re.search(r'\bINSERT\s+INTO\s+([a-zA-Z0-9_]+)', sql, re.IGNORECASE)
        if ins_match:
            tables.append(ins_match.group(1))

        del_match = re.search(r'\bDELETE\s+FROM\s+([a-zA-Z0-9_]+)', sql, re.IGNORECASE)
        if del_match:
            tables.append(del_match.group(1))

        # Deduplicate while preserving order
        unique_tables = []
        for t in tables:
            t_clean = t.replace('`', '').replace('"', '').replace('[', '').replace(']', '')
            if t_clean and t_clean.lower() not in [x.lower() for x in unique_tables]:
                unique_tables.append(t_clean)
        return unique_tables

    def _extract_columns(self, sql: str, stmt: Any, query_type: str) -> List[str]:
        if query_type.upper() == "SELECT":
            match = re.search(r'SELECT\s+(DISTINCT\s+)?(.*?)\s+FROM\b', sql, re.IGNORECASE | re.DOTALL)
            if match:
                raw_cols = match.group(2).strip()
                if raw_cols == "*":
                    return ["*"]
                # Split columns handling function commas
                cols = []
                cur = []
                paren_depth = 0
                for char in raw_cols:
                    if char == '(':
                        paren_depth += 1
                    elif char == ')':
                        paren_depth -= 1
                    if char == ',' and paren_depth == 0:
                        cols.append(''.join(cur).strip())
                        cur = []
                    else:
                        cur.append(char)
                if cur:
                    cols.append(''.join(cur).strip())

                cleaned = []
                for c in cols:
                    # Strip table alias or AS alias
                    as_match = re.search(r'\s+AS\s+([a-zA-Z0-9_]+)$', c, re.IGNORECASE)
                    if as_match:
                        cleaned.append(as_match.group(1))
                    elif '.' in c and not '(' in c:
                        cleaned.append(c.split('.')[-1].strip())
                    else:
                        cleaned.append(c.strip())
                return [c for c in cleaned if c]
            elif "*" in sql:
                return ["*"]
        return ["*"]

    def _extract_joins(self, sql: str) -> List[ParsedJoin]:
        joins = []
        pattern = re.compile(r'\b(INNER|LEFT\s+OUTER|RIGHT\s+OUTER|FULL\s+OUTER|LEFT|RIGHT|FULL|CROSS)?\s*JOIN\s+([a-zA-Z0-9_]+)(?:\s+(?:AS\s+)?[a-zA-Z0-9_]+)?(?:\s+ON\s+([^\n;]+?))?(?=\s+(?:INNER|LEFT|RIGHT|FULL|CROSS|JOIN|WHERE|GROUP|ORDER|LIMIT|$))', re.IGNORECASE)
        for match in pattern.finditer(sql):
            j_type = (match.group(1) or "INNER").upper().strip() + " JOIN"
            tbl = match.group(2).strip()
            on_clause = match.group(3).strip() if match.group(3) else None
            joins.append(ParsedJoin(type=j_type, table=tbl, on=on_clause))
        return joins

    def _extract_where_conditions(self, sql: str, stmt: Any) -> List[str]:
        match = re.search(r'\bWHERE\s+(.*?)(?=\bGROUP\s+BY|\bORDER\s+BY|\bLIMIT|\bHAVING|$)', sql, re.IGNORECASE | re.DOTALL)
        if not match:
            return []
        where_raw = match.group(1).strip()
        # Split on AND / OR
        parts = re.split(r'\b(?:AND|OR)\b', where_raw, flags=re.IGNORECASE)
        conditions = [p.strip() for p in parts if p.strip()]
        return conditions

    def _extract_group_by(self, sql: str) -> List[str]:
        match = re.search(r'\bGROUP\s+BY\s+(.*?)(?=\bHAVING|\bORDER\s+BY|\bLIMIT|$)', sql, re.IGNORECASE | re.DOTALL)
        if not match:
            return []
        raw = match.group(1).strip()
        return [c.strip() for c in raw.split(',') if c.strip()]

    def _extract_order_by(self, sql: str) -> List[str]:
        match = re.search(r'\bORDER\s+BY\s+(.*?)(?=\bLIMIT|$)', sql, re.IGNORECASE | re.DOTALL)
        if not match:
            return []
        raw = match.group(1).strip()
        return [c.strip() for c in raw.split(',') if c.strip()]

    def _extract_limit(self, sql: str) -> (bool, Optional[int]):
        match = re.search(r'\bLIMIT\s+(\d+)', sql, re.IGNORECASE)
        if match:
            return True, int(match.group(1))
        return False, None

    def _count_subqueries(self, sql: str) -> int:
        return len(re.findall(r'\(\s*SELECT\b', sql, re.IGNORECASE))

    def _check_aggregations(self, sql: str) -> bool:
        for func in self.agg_funcs:
            if re.search(rf'\b{func}\s*\(', sql, re.IGNORECASE):
                return True
        return False
