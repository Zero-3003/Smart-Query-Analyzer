import os
from datetime import datetime, timezone
from typing import Dict, Any
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Preformatted, HRFlowable

class ReportGeneratorEngine:
    def __init__(self, output_dir: str = "reports_storage"):
        self.output_dir = output_dir
        os.makedirs(self.output_dir, exist_ok=True)

    def generate_pdf(self, report_id: int, data: Dict[str, Any]) -> str:
        filename = f"report_query_{report_id}_{int(datetime.now().timestamp())}.pdf"
        file_path = os.path.join(self.output_dir, filename)

        doc = SimpleDocTemplate(
            file_path,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )

        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'ReportTitle',
            parent=styles['Heading1'],
            fontSize=22,
            leading=26,
            textColor=colors.HexColor('#0f172a'),
            spaceAfter=6
        )
        subtitle_style = ParagraphStyle(
            'ReportSubtitle',
            parent=styles['Normal'],
            fontSize=10,
            leading=14,
            textColor=colors.HexColor('#64748b'),
            spaceAfter=15
        )
        section_style = ParagraphStyle(
            'SectionHeader',
            parent=styles['Heading2'],
            fontSize=13,
            leading=17,
            textColor=colors.HexColor('#1e293b'),
            spaceBefore=12,
            spaceAfter=6
        )
        body_style = ParagraphStyle(
            'Body',
            parent=styles['Normal'],
            fontSize=9,
            leading=13,
            textColor=colors.HexColor('#334155')
        )
        code_style = ParagraphStyle(
            'CodeStyle',
            fontName='Courier',
            fontSize=8,
            leading=11,
            textColor=colors.HexColor('#0f172a')
        )

        story = []

        # Header Title
        story.append(Paragraph("Smart Query Optimizer - Audit Report", title_style))
        story.append(Paragraph(f"Generated at: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')} | Report Reference: SQO-REF-{report_id:04d}", subtitle_style))
        story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#3b82f6'), spaceAfter=14))

        # Performance Summary Table
        score = data.get("performanceScore", 0)
        category = data.get("performanceCategory", "N/A")
        cost_val = data.get("cost", {}).get("executionCost", "N/A")
        complexity = data.get("cost", {}).get("complexity", "N/A")

        score_color = colors.HexColor('#10b981') if score >= 90 else (
            colors.HexColor('#3b82f6') if score >= 70 else (
                colors.HexColor('#f59e0b') if score >= 50 else colors.HexColor('#ef4444')
            )
        )

        summary_data = [
            ["Metric", "Assessment Value", "Diagnostic Notes"],
            ["Performance Score", f"{score} / 100", f"Classified as {category}"],
            ["Estimated Execution Cost", f"{cost_val} cost units", f"Complexity tier: {complexity}"],
            ["Sequential Scans", f"{data.get('cost', {}).get('tableScans', 0)} scans", f"Scan probability: {data.get('cost', {}).get('scanProbability', 0)}%"],
            ["Expected Latency", f"{data.get('cost', {}).get('expectedLatency', 'N/A')}", "Simulated buffer pool behavior"]
        ]

        t_summary = Table(summary_data, colWidths=[140, 150, 250])
        t_summary.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e293b')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('TEXTCOLOR', (1, 1), (1, 1), score_color),
        ]))
        story.append(t_summary)
        story.append(Spacer(1, 14))

        # Original Query
        story.append(Paragraph("1. Original SQL Query", section_style))
        orig_query = data.get("query", "--")
        story.append(Preformatted(orig_query, code_style))
        story.append(Spacer(1, 10))

        # Problems / Bottlenecks Detected
        story.append(Paragraph("2. Performance Bottlenecks Detected", section_style))
        issues = data.get("issues", [])
        if issues:
            issues_data = [["Rule ID", "Severity", "Penalty", "Issue Description"]]
            for iss in issues:
                issues_data.append([
                    iss.get("ruleId", ""),
                    iss.get("severity", ""),
                    f"-{iss.get('penalty', 0)}",
                    iss.get("issue", "")
                ])
            t_issues = Table(issues_data, colWidths=[120, 60, 50, 310])
            t_issues.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#334155')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 8),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
                ('TOPPADDING', (0, 0), (-1, -1), 4),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ]))
            story.append(t_issues)
        else:
            story.append(Paragraph("No critical performance anti-patterns were found in this query.", body_style))
        story.append(Spacer(1, 12))

        # Index Recommendations
        story.append(Paragraph("3. Recommended Index Architecture", section_style))
        recs = data.get("indexRecommendations", [])
        if recs:
            for r in recs:
                story.append(Paragraph(f"• <b>{r.get('type')}</b> on <i>{r.get('tableName')}</i> (Impact Score: {r.get('impactScore')}/10)", body_style))
                story.append(Preformatted(r.get('sql', ''), code_style))
                story.append(Paragraph(f"<b>Expected Improvement:</b> {r.get('expectedImprovement')}", subtitle_style))
                story.append(Spacer(1, 4))
        else:
            story.append(Paragraph("No auxiliary indexes required for this query structure.", body_style))
        story.append(Spacer(1, 10))

        # Optimized Query Rewrite
        story.append(Paragraph("4. Optimized Query Rewrite", section_style))
        rewritten = data.get("rewrite", {}).get("optimizedQuery", "")
        improvement_pct = data.get("rewrite", {}).get("improvementPercentage", 0.0)
        story.append(Paragraph(f"Estimated Execution Gain: <b>+{improvement_pct}% efficiency</b>", body_style))
        story.append(Spacer(1, 4))
        story.append(Preformatted(rewritten or "-- No rewrite required", code_style))

        doc.build(story)
        return file_path
