from fastapi import APIRouter, HTTPException
from app.schemas.normalization import NormalizeRequest, NormalizeResponse
from app.engines.normalizer import NormalizationEngine

router = APIRouter(prefix="/normalize", tags=["Normalization Checker"])
normalizer = NormalizationEngine()

@router.post("/check", response_model=NormalizeResponse)
def check_normalization(payload: NormalizeRequest):
    if not payload.relation or not payload.relation.strip():
        raise HTTPException(status_code=400, detail="Relation cannot be empty. Example: Student(student_id, student_name, course_name, faculty_name)")
    return normalizer.analyze(payload)

@router.get("/samples")
def get_normalization_samples():
    return [
        {
            "id": "sample-1nf-viol",
            "title": "1NF Violation (Non-Atomic Composite / Multi-Valued Attributes)",
            "description": "Contains repeating multi-valued phone_numbers and skills collections.",
            "relation": "Employee(emp_id, emp_name, phone_numbers, skills_list)",
            "functionalDependencies": "emp_id -> emp_name"
        },
        {
            "id": "sample-2nf-viol",
            "title": "2NF Violation (Partial Key Dependency on Composite Primary Key)",
            "description": "StudentCourse composite primary key (student_id, course_id) where student_name depends only on student_id.",
            "relation": "StudentCourse(student_id, course_id, student_name, course_name, grade)",
            "functionalDependencies": "student_id, course_id -> grade\nstudent_id -> student_name\ncourse_id -> course_name"
        },
        {
            "id": "sample-3nf-viol",
            "title": "3NF Violation (Transitive Dependency)",
            "description": "Classic textbook 3NF violation: student_id -> course_name -> faculty_name.",
            "relation": "Student(student_id, student_name, course_id, course_name, faculty_name)",
            "functionalDependencies": "student_id -> student_name, course_id\ncourse_id -> course_name, faculty_name"
        },
        {
            "id": "sample-ecommerce",
            "title": "Order Processing System (2NF & 3NF Violations)",
            "description": "E-Commerce order items table with customer and product redundancies.",
            "relation": "OrderDetails(order_id, product_id, customer_name, customer_city, product_name, unit_price, quantity)",
            "functionalDependencies": "order_id, product_id -> quantity\norder_id -> customer_name, customer_city\nproduct_id -> product_name, unit_price"
        }
    ]
