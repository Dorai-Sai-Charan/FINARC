from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.base import RecurringTransaction, Transaction, TransactionType, TransactionStatus, RecurrenceFrequency
from app import crud
from app.services.event_dispatcher import event_dispatcher, EventType

class RecurringTransactionsWorker:
    async def process_recurring(self, db: Session):
        now = datetime.now()
        pending = (
            db.query(RecurringTransaction)
            .filter(RecurringTransaction.is_active == True)
            .filter(RecurringTransaction.next_run_date <= now)
            .all()
        )
        
        processed_count = 0
        for rt in pending:
            # 1. Create Transaction
            new_transaction = Transaction(
                user_id=rt.user_id,
                sender_account_id=rt.account_id if rt.type == TransactionType.WITHDRAW else None,
                receiver_account_id=rt.account_id if rt.type == TransactionType.DEPOSIT else None,
                amount=rt.amount,
                type=rt.type,
                category_id=rt.category_id,
                description=f"[Recurring] {rt.description or ''}",
                status=TransactionStatus.COMPLETED
            )
            db.add(new_transaction)
            
            # 2. Update Account Balance (simplified, ideally uses a shared service)
            account = rt.owner.accounts[0] # Very simplified choice of account
            # In a real app, rt.account_id is used
            # Update the specific account
            from app.models.base import Account
            account = db.query(Account).get(rt.account_id)
            if account:
                if rt.type == TransactionType.WITHDRAW:
                    account.balance -= rt.amount
                else:
                    account.balance += rt.amount
                db.add(account)

            # 3. Update Next Run Date
            if rt.frequency == RecurrenceFrequency.DAILY:
                rt.next_run_date += timedelta(days=1)
            elif rt.frequency == RecurrenceFrequency.WEEKLY:
                rt.next_run_date += timedelta(weeks=1)
            elif rt.frequency == RecurrenceFrequency.MONTHLY:
                # Add one month (simplified)
                rt.next_run_date += timedelta(days=30)
            elif rt.frequency == RecurrenceFrequency.YEARLY:
                rt.next_run_date += timedelta(days=365)
            
            db.add(rt)
            processed_count += 1
            
            # 4. Dispatch Event
            await event_dispatcher.dispatch(EventType.TRANSACTION_CREATED, transaction=new_transaction)
            
        db.commit()
        return processed_count

recurring_worker = RecurringTransactionsWorker()
