import pandas as pd
import io
from typing import List, Dict, Any
from app.schemas.transaction import TransactionCreate
from app.models.base import TransactionType, TransactionStatus

class StatementImportService:
    def parse_statement(self, file_content: bytes, file_type: str) -> List[Dict[str, Any]]:
        """
        Parse CSV or Excel file content into a list of normalized transaction dictionaries.
        Expected columns: date, description, amount, type (optional)
        """
        if file_type == "csv":
            df = pd.read_csv(io.BytesIO(file_content))
        elif file_type in ["xls", "xlsx"]:
            df = pd.read_excel(io.BytesIO(file_content))
        else:
            raise ValueError(f"Unsupported file type: {file_type}")

        # Basic normalization (case-insensitive column mapping)
        df.columns = [col.lower().strip() for col in df.columns]
        
        required_cols = {'date', 'description', 'amount'}
        if not required_cols.issubset(df.columns):
            missing = required_cols - set(df.columns)
            raise ValueError(f"Missing required columns: {missing}")

        transactions = []
        for _, row in df.iterrows():
            # Basic map to our schema
            trans = {
                "description": str(row['description']),
                "amount": float(row['amount']),
                "type": TransactionType.WITHDRAW if float(row['amount']) < 0 else TransactionType.DEPOSIT,
                "status": TransactionStatus.COMPLETED,
                "created_at": pd.to_datetime(row['date']).to_pydatetime() if 'date' in df.columns else None
            }
            # Adjust amount if negative (since we have type)
            if trans["amount"] < 0:
                trans["amount"] = abs(trans["amount"])
                
            transactions.append(trans)
            
        return transactions

statement_import_service = StatementImportService()
