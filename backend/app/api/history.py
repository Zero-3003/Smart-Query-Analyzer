import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.user import User
from app.models.query_history import QueryHistory
from app.models.recommendation import Recommendation
from app.schemas.query import HistoryListItem, QueryAnalyzeResponse
from app.api.deps import get_optional_current_user

router = APIRouter(prefix="/history", tags=["Query History"])

@router.get("", response_model=List[HistoryListItem])
def list_history(
    search: Optional[str] = Query(None, description="Search keyword in query text"),
    category: Optional[str] = Query(None, description="Filter by category: Excellent, Good, Moderate, Poor"),
    query_type: Optional[str] = Query(None, description="Filter by type: SELECT, INSERT, etc."),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    query = db.query(QueryHistory)
    if current_user:
        query = query.filter(QueryHistory.user_id == current_user.id)

    if search:
        query = query.filter(QueryHistory.query_text.ilike(f"%{search.strip()}%"))

    if category and category.lower() != "all":
        query = query.filter(QueryHistory.performance_category.ilike(category.strip()))

    if query_type and query_type.lower() != "all":
        query = query.filter(QueryHistory.query_type.ilike(query_type.strip()))

    results = query.order_by(desc(QueryHistory.created_at)).limit(limit).all()
    return results

@router.get("/{history_id}")
def get_history_detail(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    record = db.query(QueryHistory).filter(QueryHistory.id == history_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Query history record not found.")

    recs = db.query(Recommendation).filter(Recommendation.query_history_id == history_id).all()
    index_recs = []
    for r in recs:
        index_recs.append({
            "indexName": f"idx_{r.target_table}_{r.target_columns.replace(',', '_')}",
            "tableName": r.target_table or "table",
            "columns": r.target_columns.split(",") if r.target_columns else [],
            "sql": r.sql_statement,
            "type": r.recommendation_type,
            "reason": r.reason,
            "expectedImprovement": r.expected_improvement,
            "impactScore": r.impact_score
        })

    analysis_data = {}
    if record.analysis_json:
        try:
            analysis_data = json.loads(record.analysis_json)
        except Exception:
            pass

    return {
        "historyId": record.id,
        "query": record.query_text,
        "parsed": analysis_data.get("parsed", {}),
        "performanceScore": record.performance_score,
        "performanceCategory": record.performance_category,
        "issues": analysis_data.get("issues", []),
        "cost": analysis_data.get("cost", {
            "executionCost": record.execution_cost,
            "complexity": record.complexity,
            "tableScans": 0,
            "joinCost": 0,
            "scanProbability": 50,
            "expectedLatency": "Estimated",
            "ioBufferImpact": "Moderate"
        }),
        "indexRecommendations": index_recs,
        "rewrite": analysis_data.get("rewrite", {
            "originalQuery": record.query_text,
            "optimizedQuery": record.optimized_query,
            "improvementPercentage": record.improvement_pct,
            "changes": []
        }),
        "explanation": analysis_data.get("explanation", {
            "summary": "Historical analysis entry.",
            "executionPlanWalkthrough": "",
            "bottlenecksDeepDive": "",
            "optimizationRationale": "",
            "seniorEngineerTips": []
        }),
        "analyzedAt": record.created_at
    }

@router.delete("/{history_id}", status_code=status.HTTP_200_OK)
def delete_history_record(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    record = db.query(QueryHistory).filter(QueryHistory.id == history_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Query history record not found.")

    if current_user and record.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this record.")

    db.delete(record)
    db.commit()
    return {"message": "Query history record deleted successfully.", "id": history_id}
