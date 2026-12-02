import re
from typing import List, Dict, Set, Tuple
from app.schemas.normalization import NormalizeRequest, NormalizeResponse, NormalizeViolation, DecomposedTable

class NormalizationEngine:
    def analyze(self, request: NormalizeRequest) -> NormalizeResponse:
        table_name, attributes = self._parse_relation(request.relation)
        fds = self._parse_fds(request.functionalDependencies, attributes)

        # Infer candidate keys from attributes and FDs
        candidate_keys = self._find_candidate_keys(attributes, fds)
        prime_attributes: Set[str] = set()
        for ck in candidate_keys:
            prime_attributes.update(ck)
        non_prime_attributes = [a for a in attributes if a not in prime_attributes]

        violations: List[NormalizeViolation] = []
        is_1nf = True
        is_2nf = True
        is_3nf = True

        # 1NF Check: Check for multi-valued or non-atomic attribute names (e.g., courses, phone_numbers, items_list)
        for attr in attributes:
            if re.search(r'(list|array|tags|phones|courses|skills|items|data_set)s?$', attr, re.IGNORECASE):
                is_1nf = False
                violations.append(NormalizeViolation(
                    normalForm="1NF",
                    attribute=attr,
                    cause=f"Attribute '{attr}' suggests a multi-valued or composite collection instead of an atomic scalar domain.",
                    ruleExplanation="1NF requires each table column to contain single, atomic (indivisible) values with no repeating groups."
                ))

        # If not 1NF, subsequent normal forms automatically fail
        if not is_1nf:
            is_2nf = False
            is_3nf = False

        # 2NF Check: Check for Partial Dependency (X -> Y where X is a PROPER SUBSET of a composite candidate key, and Y is non-prime)
        composite_keys = [ck for ck in candidate_keys if len(ck) > 1]
        if composite_keys and is_1nf:
            for ck in composite_keys:
                ck_set = set(ck)
                for lhs, rhs_list in fds.items():
                    lhs_set = set(lhs)
                    # Check if lhs is a proper subset of candidate key ck
                    if lhs_set.issubset(ck_set) and lhs_set != ck_set and len(lhs_set) > 0:
                        for rhs in rhs_list:
                            if rhs in non_prime_attributes:
                                is_2nf = False
                                violations.append(NormalizeViolation(
                                    normalForm="2NF",
                                    attribute=f"{', '.join(lhs)} -> {rhs}",
                                    cause=f"Partial Key Dependency: Non-prime attribute '{rhs}' depends on only a subset ({', '.join(lhs)}) of composite primary key ({', '.join(ck)}).",
                                    ruleExplanation="2NF requires that every non-prime attribute must be fully functionally dependent on the ENTIRE candidate key, not just a part of it."
                                ))

        if not is_2nf:
            is_3nf = False

        # 3NF Check: Check for Transitive Dependency (X -> Y where X is NOT a superkey, and Y is non-prime and not in X)
        if is_2nf:
            for lhs, rhs_list in fds.items():
                lhs_set = set(lhs)
                is_superkey = any(set(ck).issubset(lhs_set) for ck in candidate_keys)
                if not is_superkey:
                    for rhs in rhs_list:
                        if rhs in non_prime_attributes and rhs not in lhs_set:
                            is_3nf = False
                            violations.append(NormalizeViolation(
                                normalForm="3NF",
                                attribute=f"{', '.join(lhs)} -> {rhs}",
                                cause=f"Transitive Dependency: Non-prime attribute '{rhs}' is determined by '{', '.join(lhs)}', which is not a candidate key.",
                                ruleExplanation="3NF mandates that no non-prime attribute may transitively depend on the primary key (X -> Y -> Z). Every determinant must be a candidate key."
                            ))

        # Determine current normal form label
        if is_3nf and is_2nf and is_1nf:
            current_nf = "3NF (Normalized)"
        elif is_2nf and is_1nf:
            current_nf = "2NF"
        elif is_1nf:
            current_nf = "1NF"
        else:
            current_nf = "Unnormalized (Violates 1NF)"

        # Generate corrected decomposition into 3NF
        decomposed_tables, sql_ddl = self._decompose_to_3nf(table_name, attributes, candidate_keys, fds, violations)

        explanation = self._build_explanation(table_name, current_nf, violations, candidate_keys, decomposed_tables)

        formatted_fds = [f"{', '.join(lhs)} -> {', '.join(rhs)}" for lhs, rhs in fds.items()]
        formatted_cks = [f"({', '.join(ck)})" for ck in candidate_keys]

        return NormalizeResponse(
            originalRelation=request.relation.strip(),
            tableName=table_name,
            attributes=attributes,
            currentNormalForm=current_nf,
            is1NF=is_1nf,
            is2NF=is_2nf,
            is3NF=is_3nf,
            candidateKeys=formatted_cks,
            functionalDependencies=formatted_fds,
            violations=violations,
            explanation=explanation,
            correctedTables=decomposed_tables,
            sqlDdl=sql_ddl
        )

    def _parse_relation(self, rel_str: str) -> Tuple[str, List[str]]:
        # Match "Student(student_id, student_name, ...)"
        match = re.match(r'^\s*([a-zA-Z0-9_]+)\s*\((.*?)\)', rel_str.strip(), re.DOTALL)
        if match:
            tbl_name = match.group(1).strip()
            attrs_raw = match.group(2)
            attrs = [a.strip().strip("'\"") for a in attrs_raw.split(',') if a.strip()]
            return tbl_name, attrs
        # Fallback if just attributes separated by commas
        parts = [p.strip() for p in rel_str.split(',') if p.strip()]
        return "Entity", parts

    def _parse_fds(self, fd_str: str, attributes: List[str]) -> Dict[Tuple[str, ...], List[str]]:
        fds: Dict[Tuple[str, ...], List[str]] = {}
        if fd_str and fd_str.strip():
            lines = fd_str.strip().split('\n')
            for line in lines:
                line = line.strip()
                if "->" in line:
                    lhs_part, rhs_part = line.split("->", 1)
                    lhs = tuple(sorted([x.strip() for x in lhs_part.split(',') if x.strip()]))
                    rhs = [x.strip() for x in rhs_part.split(',') if x.strip()]
                    if lhs in fds:
                        fds[lhs].extend(rhs)
                    else:
                        fds[lhs] = rhs
            return fds

        # If user didn't specify FDs, infer common intelligent heuristics based on naming
        # e.g. student_id -> student_name; course_name -> faculty_name
        id_attrs = [a for a in attributes if a.lower().endswith("_id") or a.lower() == "id"]
        if not id_attrs and attributes:
            id_attrs = [attributes[0]]

        if len(id_attrs) >= 2:
            # Composite scenario
            composite_key = tuple(sorted(id_attrs))
            fds[composite_key] = [a for a in attributes if a not in id_attrs]
            # Partial dependency simulation if specific prefixed columns exist
            for key in id_attrs:
                prefix = key.replace("_id", "")
                partial_cols = [a for a in attributes if a.startswith(prefix) and a != key]
                if partial_cols:
                    fds[(key,)] = partial_cols
        elif len(id_attrs) == 1:
            key = id_attrs[0]
            # Check if there are transitive groups (e.g. department_name -> department_head or course_name -> faculty_name)
            transitive_cand = [a for a in attributes if ("course" in a.lower() or "dept" in a.lower() or "faculty" in a.lower()) and a != key]
            if len(transitive_cand) >= 2:
                det = transitive_cand[0]
                dep = transitive_cand[1:]
                fds[(key,)] = [a for a in attributes if a != key]
                fds[(det,)] = dep
            else:
                fds[(key,)] = [a for a in attributes if a != key]
        else:
            first = attributes[0] if attributes else "id"
            fds[(first,)] = attributes[1:]

        return fds

    def _find_candidate_keys(self, attributes: List[str], fds: Dict[Tuple[str, ...], List[str]]) -> List[List[str]]:
        # Quick heuristic algorithm to find candidate keys
        all_attrs = set(attributes)
        candidate_keys = []

        # Check single attributes
        for attr in attributes:
            closure = self._compute_closure({attr}, fds)
            if closure == all_attrs:
                candidate_keys.append([attr])

        if candidate_keys:
            return candidate_keys

        # Check pairs
        for i in range(len(attributes)):
            for j in range(i + 1, len(attributes)):
                pair = {attributes[i], attributes[j]}
                closure = self._compute_closure(pair, fds)
                if closure == all_attrs:
                    candidate_keys.append(sorted(list(pair)))

        if candidate_keys:
            return candidate_keys

        # If no key determined, assume all ID attributes or all attributes form candidate key
        id_attrs = [a for a in attributes if a.lower().endswith("_id") or a.lower() == "id"]
        if id_attrs:
            return [id_attrs]
        return [[attributes[0]]] if attributes else [["id"]]

    def _compute_closure(self, attr_set: Set[str], fds: Dict[Tuple[str, ...], List[str]]) -> Set[str]:
        closure = set(attr_set)
        changed = True
        while changed:
            changed = False
            for lhs, rhs_list in fds.items():
                if set(lhs).issubset(closure):
                    for rhs in rhs_list:
                        if rhs not in closure:
                            closure.add(rhs)
                            changed = True
        return closure

    def _decompose_to_3nf(
        self,
        tbl_name: str,
        attributes: List[str],
        candidate_keys: List[List[str]],
        fds: Dict[Tuple[str, ...], List[str]],
        violations: List[NormalizeViolation]
    ) -> Tuple[List[DecomposedTable], str]:

        if not violations:
            # Table is already normalized to 3NF!
            pk = candidate_keys[0] if candidate_keys else [attributes[0]]
            t = DecomposedTable(
                tableName=tbl_name,
                primaryKey=pk,
                foreignKeys=[],
                attributes=attributes
            )
            ddl = self._generate_sql([t])
            return [t], ddl

        # 3NF Synthesis Decomposition
        tables: List[DecomposedTable] = []
        covered_attributes: Set[str] = set()

        for lhs, rhs_list in fds.items():
            lhs_list = list(lhs)
            # Table name based on determinants
            name_base = "_".join(lhs_list).replace("_id", "")
            if not name_base:
                name_base = "sub_entity"
            table_name_gen = f"{name_base.capitalize()}Table" if not name_base.lower().endswith("s") else f"{name_base.capitalize()}"

            tbl_attrs = sorted(list(set(lhs_list + rhs_list)))
            tables.append(DecomposedTable(
                tableName=table_name_gen,
                primaryKey=lhs_list,
                foreignKeys=[],
                attributes=tbl_attrs
            ))
            covered_attributes.update(tbl_attrs)

        # Check if any candidate key is preserved in the relations
        has_cand_key = False
        primary_ck = candidate_keys[0] if candidate_keys else [attributes[0]]
        for t in tables:
            if set(primary_ck).issubset(set(t.attributes)):
                has_cand_key = True
                break

        if not has_cand_key:
            tables.append(DecomposedTable(
                tableName=f"{tbl_name}Main",
                primaryKey=primary_ck,
                foreignKeys=[k for k in primary_ck if any(k in t.primaryKey for t in tables)],
                attributes=primary_ck
            ))

        # Re-resolve foreign keys
        for t in tables:
            fks = []
            for other in tables:
                if other.tableName != t.tableName:
                    for pk_col in other.primaryKey:
                        if pk_col in t.attributes and pk_col not in t.primaryKey:
                            fks.append(f"{pk_col} REFERENCES {other.tableName}({pk_col})")
            t.foreignKeys = list(set(fks))

        ddl = self._generate_sql(tables)
        return tables, ddl

    def _generate_sql(self, tables: List[DecomposedTable]) -> str:
        statements = []
        for t in tables:
            lines = [f"CREATE TABLE {t.tableName} ("]
            for attr in t.attributes:
                col_type = "SERIAL" if attr == "id" else ("INTEGER" if attr.endswith("_id") else "VARCHAR(255)")
                if attr in t.primaryKey and len(t.primaryKey) == 1:
                    lines.append(f"    {attr} {col_type} PRIMARY KEY,")
                else:
                    lines.append(f"    {attr} {col_type} NOT NULL,")

            if len(t.primaryKey) > 1:
                lines.append(f"    PRIMARY KEY ({', '.join(t.primaryKey)}),")

            for fk in t.foreignKeys:
                lines.append(f"    FOREIGN KEY ({fk.split(' ')[0]}) {fk[fk.find('REFERENCES'):]},")

            # Remove trailing comma on last column definition
            if lines[-1].endswith(','):
                lines[-1] = lines[-1][:-1]
            lines.append(");")
            statements.append("\n".join(lines))

        return "\n\n".join(statements)

    def _build_explanation(
        self,
        table_name: str,
        current_nf: str,
        violations: List[NormalizeViolation],
        candidate_keys: List[List[str]],
        decomposed: List[DecomposedTable]
    ) -> str:
        if not violations:
            return (
                f"Relation '{table_name}' is fully normalized up to 3NF! "
                f"All non-key attributes depend exclusively and directly on the whole candidate key ({', '.join(['(' + ', '.join(k) + ')' for k in candidate_keys])}). "
                f"There are no partial key dependencies or transitive dependencies, guaranteeing absence of update anomalies."
            )

        explanation_lines = [
            f"### Normalization Diagnostic for `{table_name}`",
            f"**Current Status:** {current_nf}",
            f"**Identified Candidate Keys:** {', '.join(['(' + ', '.join(k) + ')' for k in candidate_keys])}",
            "",
            "#### Detected Anomalies & Violations:",
        ]
        for v in violations:
            explanation_lines.append(f"- **[{v.normalForm} Violation]**: {v.cause}")
            explanation_lines.append(f"  *Theoretical Rule*: {v.ruleExplanation}")

        explanation_lines.extend([
            "",
            "#### Lossless 3NF Decomposition Strategy:",
            f"To resolve insertion, deletion, and update anomalies without losing functional dependencies, the relation is decomposed into **{len(decomposed)} normalized relations** with primary and foreign key constraints specified below."
        ])
        return "\n".join(explanation_lines)
