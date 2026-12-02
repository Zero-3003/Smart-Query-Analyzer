from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    query_history_id = Column(Integer, ForeignKey("query_history.id", ondelete="CASCADE"), nullable=False, index=True)
    recommendation_type = Column(String(50), default="INDEX", nullable=False)
    target_table = Column(String(100), nullable=True)
    target_columns = Column(String(255), nullable=True)
    sql_statement = Column(Text, nullable=False)
    reason = Column(Text, nullable=False)
    expected_improvement = Column(String(100), nullable=False)
    impact_score = Column(Float, default=8.0, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    query_history = relationship("QueryHistory", back_populates="recommendations")
