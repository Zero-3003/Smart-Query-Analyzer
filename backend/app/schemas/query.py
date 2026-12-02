from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, ConfigDict

class QueryAnalyzeRequest(BaseModel):
    query: str
    save_history: bool = True

class ParsedJoin(BaseModel):
    type: str
    table: str
    on: Optional[str] = None

class ParsedQuery(BaseModel):
    queryType: str
    tables: List[str]
    columns: List[str]
    joins: List[ParsedJoin]
    whereConditions: List[str]
    groupBy: List[str]
    orderBy: List[str]
    hasLimit: bool
    limitValue: Optional[int] = None
    subqueriesCount: int
    hasAggregations: bool

class PerformanceIssue(BaseModel):
    ruleId: str
    issue: str
    severity: str  # Critical, High, Medium, Low
    penalty: int
    details: str
    recommendation: str

class CostEstimate(BaseModel):
    executionCost: float
    complexity: str  # Low, Medium, High, Critical
    tableScans: int
    joinCost: float
    scanProbability: int  # 0-100%
    expectedLatency: str
    ioBufferImpact: str

class IndexRecommendationItem(BaseModel):
    indexName: str
    tableName: str
    columns: List[str]
    sql: str
    type: str  # B-Tree Single, B-Tree Composite, Trigram GIN, Covering
    reason: str
    expectedImprovement: str
    impactScore: float

class QueryRewriteResult(BaseModel):
    originalQuery: str
    optimizedQuery: str
    improvementPercentage: float
    changes: List[str]

class AIExplanation(BaseModel):
    summary: str
    executionPlanWalkthrough: str
    bottlenecksDeepDive: str
    optimizationRationale: str
    seniorEngineerTips: List[str]

class QueryAnalyzeResponse(BaseModel):
    historyId: Optional[int] = None
    query: str
    parsed: ParsedQuery
    performanceScore: int
    performanceCategory: str
    issues: List[PerformanceIssue]
    cost: CostEstimate
    indexRecommendations: List[IndexRecommendationItem]
    rewrite: QueryRewriteResult
    explanation: AIExplanation
    analyzedAt: datetime

class HistoryListItem(BaseModel):
    id: int
    query_text: str
    query_type: str
    performance_score: int
    performance_category: str
    execution_cost: float
    complexity: str
    improvement_pct: float
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
