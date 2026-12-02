import pytest
from app.core.config import Settings
from app.engines import (
    SQLParserEngine,
    PerformanceAnalysisEngine,
    CostEstimationEngine,
    IndexRecommendationEngine,
    QueryRewriterEngine,
    AIExplanationEngine,
    NormalizationEngine
)
from app.schemas.normalization import NormalizeRequest

def test_sql_parser():
    parser = SQLParserEngine()
    sql = "SELECT id, name, email FROM customers WHERE email = 'john@gmail.com' ORDER BY name LIMIT 10;"
    res = parser.parse(sql)
    assert res.queryType == "SELECT"
    assert "customers" in res.tables
    assert "email" in res.columns or len(res.columns) >= 1
    assert res.hasLimit is True
    assert res.limitValue == 10

def test_performance_analyzer_select_star():
    parser = SQLParserEngine()
    analyzer = PerformanceAnalysisEngine()
    sql = "SELECT * FROM employees;"
    parsed = parser.parse(sql)
    score, category, issues = analyzer.analyze(sql, parsed)
    assert score < 70
    assert any(i.ruleId == "RULE_SELECT_STAR" for i in issues)
    assert any(i.ruleId == "RULE_MISSING_WHERE" for i in issues)

def test_index_recommender():
    parser = SQLParserEngine()
    rec_engine = IndexRecommendationEngine()
    sql = "SELECT id, name FROM customers WHERE email = 'test@example.com';"
    parsed = parser.parse(sql)
    recs = rec_engine.recommend(sql, parsed)
    assert len(recs) >= 1
    assert any("idx_customers_email" in r.sql for r in recs)

def test_query_rewriter():
    parser = SQLParserEngine()
    rewriter = QueryRewriterEngine()
    sql = "SELECT * FROM customers WHERE YEAR(created_at) = 2024;"
    parsed = parser.parse(sql)
    res = rewriter.rewrite(sql, parsed)
    assert "created_at >= '2024-01-01'" in res.optimizedQuery
    assert res.improvementPercentage > 0

def test_normalization_engine():
    normalizer = NormalizationEngine()
    req = NormalizeRequest(
        relation="Student(student_id, course_id, student_name, course_name, grade)",
        functionalDependencies="student_id, course_id -> grade\nstudent_id -> student_name\ncourse_id -> course_name"
    )
    res = normalizer.analyze(req)
    assert res.is2NF is False
    assert len(res.violations) >= 1
    assert len(res.correctedTables) >= 2

@pytest.mark.parametrize("url", [
    "postgres://user:password@localhost/database",
    "postgresql://user:password@localhost/database",
])
def test_postgresql_url_uses_installed_psycopg2_driver(url):
    settings = Settings(DATABASE_URL=url)
    assert settings.sync_database_url == (
        "postgresql+psycopg2://user:password@localhost/database"
    )
