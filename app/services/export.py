import csv
import io
from typing import List
from app.models.base import Transaction

class ExportService:
    def export_transactions_csv(self, transactions: List[Transaction]) -> io.StringIO:
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Header
        writer.writerow(["ID", "Date", "Amount", "Type", "Description", "Category"])
        
        for t in transactions:
            writer.writerow([
                t.id,
                t.created_at,
                t.amount,
                t.type.value,
                t.description,
                t.category.name if t.category else "Uncategorized"
            ])
            
        output.seek(0)
        return output

    def export_transactions_pdf(self, transactions: List[Transaction]) -> bytes:
        # For a full implementation, you would use a library like FPDF or ReportLab.
        # This is a stub showing the architectural placement.
        return b"PDF Content placeholder"

export_service = ExportService()
