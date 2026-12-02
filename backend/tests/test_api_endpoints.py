from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "healthy"}

def test_query_analyze_endpoint():
    payload = {
        "query": "SELECT * FROM customers WHERE email LIKE '%@gmail.com';",
        "save_history": True
    }
    res = client.post("/api/query/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "performanceScore" in data
    assert "cost" in data
    assert "indexRecommendations" in data
    assert "rewrite" in data
    assert data["parsed"]["queryType"] == "SELECT"

def test_normalization_check_endpoint():
    payload = {
        "relation": "Student(student_id, course_id, student_name, course_name, grade)",
        "functionalDependencies": "student_id, course_id -> grade\nstudent_id -> student_name\ncourse_id -> course_name"
    }
    res = client.post("/api/normalize/check", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["is2NF"] is False
    assert len(data["correctedTables"]) >= 2
    assert "CREATE TABLE" in data["sqlDdl"]

def test_analytics_summary_endpoint():
    res = client.get("/api/analytics/summary")
    assert res.status_code == 200
    data = res.json()
    assert data["totalQueries"] >= 1
    assert "activityChart" in data
    assert "queryTypeChart" in data

def test_report_generation_endpoint():
    analyze_res = client.post("/api/query/analyze", json={
        "query": "SELECT id, name FROM employees WHERE department = 'IT';",
        "save_history": True
    })
    analyze_data = analyze_res.json()

    report_payload = {
        "title": "Employee Query Audit",
        "analysisData": analyze_data
    }
    res = client.post("/api/report/generate", json=report_payload)
    assert res.status_code == 201
    report_data = res.json()
    assert report_data["id"] is not None
    assert "pdf_url" in report_data
