from typing import Any
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from datetime import datetime

from app import crud, models
from app.api import deps
from app.services.analytics import analytics

router = APIRouter()

@router.get("/performance/pdf")
def get_performance_report(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Generate a PDF performance report for the user.
    """
    summary = analytics.get_detailed_summary(db, user_id=current_user.id)
    spending = analytics.get_monthly_spending(db, user_id=current_user.id)
    categories = analytics.get_category_breakdown(db, user_id=current_user.id)

    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    elements = []
    styles = getSampleStyleSheet()

    # Title
    elements.append(Paragraph("FINARC: Intelligence Report", styles['Title']))
    elements.append(Spacer(1, 12))
    
    # User Info
    elements.append(Paragraph(f"Client: {current_user.first_name} {current_user.last_name}", styles['Normal']))
    elements.append(Paragraph(f"Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
    elements.append(Spacer(1, 24))

    # Summary Table
    data = [
        ["Metric", "Value"],
        ["Total Balance", f"${summary.get('total_balance', 0):,.2f}"],
        ["Monthly Income", f"${summary.get('monthly_income', 0):,.2f}"],
        ["Monthly Expense", f"${summary.get('monthly_expense', 0):,.2f}"],
        ["Savings Progress", f"{summary.get('savings_progress', 0)}%"]
    ]
    t = Table(data)
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.indigo),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.whitesmoke),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    elements.append(t)
    elements.append(Spacer(1, 24))

    # Category Breakdown
    elements.append(Paragraph("Sector Concentration", styles['Heading2']))
    cat_data = [["Category", "Amount"]]
    for cat in categories:
        cat_data.append([cat['category'], f"${cat['amount']:,.2f}"])
    
    if len(cat_data) > 1:
        t_cat = Table(cat_data)
        t_cat.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey)
        ]))
        elements.append(t_cat)
    else:
        elements.append(Paragraph("No category data available.", styles['Normal']))

    doc.build(elements)
    
    pdf = buffer.getvalue()
    buffer.close()

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=intelligence_report_{datetime.now().strftime('%Y%m%d')}.pdf"}
    )

@router.get("/transactions/pdf")
def get_transactions_report(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Export transaction history as PDF.
    """
    transactions = crud.transaction.get_multi_by_user(db, user_id=current_user.id, limit=1000)

    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    elements = []
    styles = getSampleStyleSheet()

    elements.append(Paragraph("FINARC: Transaction Ledger", styles['Title']))
    elements.append(Spacer(1, 24))

    data = [["Date", "Description", "Category", "Type", "Amount", "Status"]]
    for t in transactions:
        data.append([
            t.created_at.strftime("%Y-%m-%d"),
            (t.description[:30] + '..') if len(t.description) > 30 else t.description,
            t.category_name if hasattr(t, 'category_name') else "N/A",
            t.type,
            f"${t.amount:,.2f}",
            t.status
        ])

    if len(data) > 1:
        t = Table(data)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.indigo),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('FONTSIZE', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey)
        ]))
        elements.append(t)
    else:
        elements.append(Paragraph("No transactions detected in matrix.", styles['Normal']))

    doc.build(elements)
    pdf = buffer.getvalue()
    buffer.close()

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=transaction_ledger_{datetime.now().strftime('%Y%m%d')}.pdf"}
    )

@router.get("/export/csv")
def get_transactions_csv_report(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Export transaction history as CSV.
    """
    import csv
    from io import StringIO
    from fastapi.responses import StreamingResponse

    transactions = crud.transaction.get_multi_by_user(db, user_id=current_user.id, limit=5000)

    def generate():
        output = StringIO()
        writer = csv.writer(output)
        
        # Header
        writer.writerow(["Date", "Description", "Category", "Type", "Amount", "Status"])
        
        for t in transactions:
            writer.writerow([
                t.created_at.strftime("%Y-%m-%d %H:%M:%S"),
                t.description,
                getattr(t, 'category_name', "N/A"),
                t.type,
                float(t.amount),
                t.status
            ])
            yield output.getvalue()
            output.truncate(0)
            output.seek(0)

    return StreamingResponse(
        generate(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=finarc_export_{datetime.now().strftime('%Y%m%d')}.csv"}
    )
