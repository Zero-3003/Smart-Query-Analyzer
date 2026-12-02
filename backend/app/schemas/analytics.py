from typing import List, Dict, Any
from pydantic import BaseModel

class ActivityDataPoint(BaseModel):
    date: str
    count: int
    avgScore: float

class QueryTypePoint(BaseModel):
    name: str
    value: int

class PerformanceTrendPoint(BaseModel):
    date: str
    score: float
    cost: float

class ScoreDistributionPoint(BaseModel):
    range: str
    count: int

class DashboardSummary(BaseModel):
    totalQueries: int
    avgScore: float
    totalRecommendations: int
    optimizedQueriesCount: int
    savedReportsCount: int
    activityChart: List[ActivityDataPoint]
    queryTypeChart: List[QueryTypePoint]
    performanceTrends: List[PerformanceTrendPoint]
    scoreDistribution: List[ScoreDistributionPoint]
