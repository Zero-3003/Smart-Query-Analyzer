from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import BaseModel, ConfigDict

class ReportCreate(BaseModel):
    queryHistoryId: Optional[int] = None
    title: str = "SQL Query Performance Report"
    analysisData: Dict[str, Any]

class ReportResponse(BaseModel):
    id: int
    user_id: int
    query_history_id: Optional[int]
    report_title: str
    summary: Optional[str]
    report_data: Dict[str, Any]
    pdf_url: Optional[str]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
