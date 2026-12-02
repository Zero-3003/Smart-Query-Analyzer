from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class QueryHistory(Base):
    __tablename__ = "query_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    query_text = Column(Text, nullable=False)
    query_type = Column(String(50), default="SELECT", nullable=False)
    performance_score = Column(Integer, default=50, nullable=False)
    performance_category = Column(String(50), default="Moderate", nullable=False)
    execution_cost = Column(Float, default=0.0, nullable=False)
    complexity = Column(String(50), default="Medium", nullable=False)
    optimized_query = Column(Text, nullable=True)
    improvement_pct = Column(Float, default=0.0, nullable=False)
    analysis_json = Column(Text, nullable=True)  # JSON-encoded analysis structure
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    user = relationship("User", back_populates="queries")
    recommendations = relationship("Recommendation", back_populates="query_history", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="query_history", cascade="all, delete-orphan")
