from typing import List, Optional
from pydantic import BaseModel

class NormalizeRequest(BaseModel):
    relation: str  # e.g., "Student(student_id, student_name, course_id, course_name, faculty_id, faculty_name)"
    functionalDependencies: Optional[str] = None  # e.g., "student_id -> student_name\ncourse_id -> course_name, faculty_id\nfaculty_id -> faculty_name"

class NormalizeViolation(BaseModel):
    normalForm: str  # 1NF, 2NF, 3NF, BCNF
    attribute: str
    cause: str
    ruleExplanation: str

class DecomposedTable(BaseModel):
    tableName: str
    primaryKey: List[str]
    foreignKeys: List[str]
    attributes: List[str]

class NormalizeResponse(BaseModel):
    originalRelation: str
    tableName: str
    attributes: List[str]
    currentNormalForm: str
    is1NF: bool
    is2NF: bool
    is3NF: bool
    candidateKeys: List[str]
    functionalDependencies: List[str]
    violations: List[NormalizeViolation]
    explanation: str
    correctedTables: List[DecomposedTable]
    sqlDdl: str
