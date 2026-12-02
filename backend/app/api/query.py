import json
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.models.query_history import QueryHistory
from app.models.recommendation import Recommendation
from app.schemas.query import QueryAnalyzeRequest, QueryAnalyzeResponse, ParsedQuery
from app.engines import (
    SQLParserEngine,
    PerformanceAnalysisEngine,
    CostEstimationEngine,
    IndexRecommendationEngine,
    QueryRewriterEngine,
    AIExplanationEngine,
)
from app.api.deps import get_optional_current_user

router = APIRouter(prefix="/query", tags=["Query Analyzer"])

parser_engine = SQLParserEngine()
analysis_engine = PerformanceAnalysisEngine()
cost_engine = CostEstimationEngine()
index_engine = IndexRecommendationEngine()
rewriter_engine = QueryRewriterEngine()
explainer_engine = AIExplanationEngine()

@router.post("/analyze", response_model=QueryAnalyzeResponse)
def analyze_query(
    payload: QueryAnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    query_str = payload.query.strip()
    if not query_str:
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    # 1. Parse
    parsed: ParsedQuery = parser_engine.parse(query_str)

    # 2. Performance Analysis
    score, category, issues = analysis_engine.analyze(query_str, parsed)

    # 3. Cost Estimation
    cost = cost_engine.estimate(parsed, issues)

    # 4. Index Recommendations
    index_recs = index_engine.recommend(query_str, parsed)

    # 5. Query Rewrite
    rewrite_result = rewriter_engine.rewrite(query_str, parsed)

    # 6. AI Explanation
    explanation = explainer_engine.explain(query_str, parsed, score, category, issues, cost)

    now = datetime.now(timezone.utc)
    history_id = None

    # 7. Persist to DB if requested and user is present (or demo user fallback)
    if payload.save_history:
        target_user = current_user
        if not target_user:
            # Get or create demo guest user
            target_user = db.query(User).filter(User.email == "demo@smartquery.io").first()
            if not target_user:
                target_user = User(
                    name="Demo Engineer",
                    email="demo@smartquery.io",
                    password_hash="demo_hashed_placeholder"
                )
                db.add(target_user)
                db.commit()
                db.refresh(target_user)

        history_record = QueryHistory(
            user_id=target_user.id,
            query_text=query_str,
            query_type=parsed.queryType,
            performance_score=score,
            performance_category=category,
            execution_cost=cost.executionCost,
            complexity=cost.complexity,
            optimized_query=rewrite_result.optimizedQuery,
            improvement_pct=rewrite_result.improvementPercentage,
            analysis_json=json.dumps({
                "parsed": parsed.model_dump(),
                "issues": [i.model_dump() for i in issues],
                "cost": cost.model_dump(),
                "rewrite": rewrite_result.model_dump(),
                "explanation": explanation.model_dump()
            }),
            created_at=now
        )
        db.add(history_record)
        db.commit()
        db.refresh(history_record)
        history_id = history_record.id

        # Save recommendations
        for rec in index_recs:
            rec_db = Recommendation(
                query_history_id=history_record.id,
                recommendation_type=rec.type,
                target_table=rec.tableName,
                target_columns=",".join(rec.columns),
                sql_statement=rec.sql,
                reason=rec.reason,
                expected_improvement=rec.expectedImprovement,
                impact_score=rec.impactScore,
                created_at=now
            )
            db.add(rec_db)
        db.commit()

    return QueryAnalyzeResponse(
        historyId=history_id,
        query=query_str,
        parsed=parsed,
        performanceScore=score,
        performanceCategory=category,
        issues=issues,
        cost=cost,
        indexRecommendations=index_recs,
        rewrite=rewrite_result,
        explanation=explanation,
        analyzedAt=now
    )

@router.get("/samples")
def get_sample_queries():
    return [
        {
            "id": "sample-1",
            "title": "Unindexed Wildcard and SELECT *",
            "description": "Exhibits SELECT * and unindexed leading wildcard search forcing full table scan.",
            "query": "SELECT *\nFROM customers\nWHERE email LIKE '%gmail.com';"
        },
        {
            "id": "sample-2",
            "title": "Non-Sargable Function on Date Column",
            "description": "Wraps timestamp in YEAR() function preventing B-Tree index traversal.",
            "query": "SELECT *\nFROM orders\nWHERE YEAR(created_at) = 2024\n  AND status = 'pending';"
        },
        {
            "id": "sample-3",
            "title": "Missing WHERE Filter on Large Entity",
            "description": "Retrieves entire employee table with no bound or index predicate.",
            "query": "SELECT id, name, salary, department\nFROM employees;"
        },
        {
            "id": "sample-4",
            "title": "Excessive Multi-Table JOIN with OR Predicate",
            "description": "Joins 5 tables with OR conditions that invalidate single index seeks.",
            "query": "SELECT customers.name, orders.total_amount, products.title, shipping.carrier\nFROM customers\nJOIN orders ON customers.id = orders.customer_id\nJOIN order_items ON orders.id = order_items.order_id\nJOIN products ON order_items.product_id = products.id\nJOIN shipping ON orders.id = shipping.order_id\nWHERE orders.status = 'shipped' OR customers.country = 'USA';"
        },
        {
            "id": "sample-5",
            "title": "Correlated Nested Subquery",
            "description": "Executes nested subquery for every outer row causing quadratic complexity.",
            "query": "SELECT *\nFROM customers\nWHERE id IN (\n    SELECT customer_id\n    FROM orders\n    WHERE total_amount > 500\n);"
        }
    ]
