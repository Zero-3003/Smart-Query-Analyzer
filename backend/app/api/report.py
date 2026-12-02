import os
import json
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.user import User
from app.models.report import Report
from app.models.query_history import QueryHistory
from app.schemas.report import ReportCreate, ReportResponse
from app.engines.report_generator import ReportGeneratorEngine
from app.api.deps import get_optional_current_user

router = APIRouter(prefix="/report", tags=["Reports"])

report_engine = ReportGeneratorEngine()

@router.post("/generate", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
def generate_report(
    payload: ReportCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    target_user = current_user
    if not target_user:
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

    data = payload.analysisData
    summary = f"Performance Score: {data.get('performanceScore', 0)}/100 ({data.get('performanceCategory', 'N/A')}). Issues detected: {len(data.get('issues', []))}."

    # Create Report DB row
    report_db = Report(
        user_id=target_user.id,
        query_history_id=payload.queryHistoryId,
        report_title=payload.title,
        summary=summary,
        report_data=json.dumps(data),
        created_at=datetime.now(timezone.utc)
    )
    db.add(report_db)
    db.commit()
    db.refresh(report_db)

    # Generate PDF file
    try:
        pdf_path = report_engine.generate_pdf(report_db.id, data)
        report_db.pdf_path = pdf_path
        db.commit()
    except Exception as e:
        print(f"Warning: PDF generation failed: {e}")

    pdf_url = f"/api/report/{report_db.id}/download" if report_db.pdf_path else None

    return ReportResponse(
        id=report_db.id,
        user_id=report_db.user_id,
        query_history_id=report_db.query_history_id,
        report_title=report_db.report_title,
        summary=report_db.summary,
        report_data=data,
        pdf_url=pdf_url,
        created_at=report_db.created_at
    )

@router.get("", response_model=List[ReportResponse])
def list_reports(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    query = db.query(Report)
    if current_user:
        query = query.filter(Report.user_id == current_user.id)
    reports = query.order_by(desc(Report.created_at)).limit(50).all()

    resp = []
    for r in reports:
        try:
            r_data = json.loads(r.report_data)
        except Exception:
            r_data = {}
        resp.append(ReportResponse(
            id=r.id,
            user_id=r.user_id,
            query_history_id=r.query_history_id,
            report_title=r.report_title,
            summary=r.summary,
            report_data=r_data,
            pdf_url=f"/api/report/{r.id}/download" if r.pdf_path else None,
            created_at=r.created_at
        ))
    return resp

@router.get("/{report_id}", response_model=ReportResponse)
def get_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    try:
        data = json.loads(report.report_data)
    except Exception:
        data = {}

    return ReportResponse(
        id=report.id,
        user_id=report.user_id,
        query_history_id=report.query_history_id,
        report_title=report.report_title,
        summary=report.summary,
        report_data=data,
        pdf_url=f"/api/report/{report.id}/download" if report.pdf_path else None,
        created_at=report.created_at
    )

@router.get("/{report_id}/download")
def download_report_pdf(report_id: int, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report or not report.pdf_path or not os.path.exists(report.pdf_path):
        # Regenerate if file missing
        if report and report.report_data:
            try:
                data = json.loads(report.report_data)
                pdf_path = report_engine.generate_pdf(report.id, data)
                report.pdf_path = pdf_path
                db.commit()
            except Exception:
                raise HTTPException(status_code=404, detail="PDF report could not be generated.")
        else:
            raise HTTPException(status_code=404, detail="Report file not found.")

    return FileResponse(
        path=report.pdf_path,
        media_type="application/pdf",
        filename=f"SmartQuery_Report_{report.id}.pdf"
    )
