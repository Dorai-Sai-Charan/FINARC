from typing import List, Optional
from sqlalchemy.orm import Session
from uuid import UUID
from datetime import datetime
from app.models.base import Transaction, Account, TransactionType
from app.schemas.transaction import TransactionCreate, TransactionUpdate

class CRUDTransaction():
    def get(self, db: Session, id: UUID) -> Optional[Transaction]:
        return db.query(Transaction).filter(Transaction.id == id).first()

    def get_multi_by_user(
        self, db: Session, *, user_id: UUID, skip: int = 0, limit: int = 100,
        search: Optional[str] = None,
        status: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        category_id: Optional[UUID] = None,
        account_id: Optional[UUID] = None,
        type: Optional[str] = None,
        tags: Optional[str] = None
    ) -> List[Transaction]:
        query = db.query(Transaction).filter(Transaction.user_id == user_id)
        
        if search:
            query = query.filter(Transaction.description.ilike(f"%{search}%"))
        if status:
            query = query.filter(Transaction.status == status)
        if type:
            query = query.filter(Transaction.type == type)
        if start_date:
            query = query.filter(Transaction.created_at >= start_date)
        if end_date:
            query = query.filter(Transaction.created_at <= end_date)
        if category_id:
            query = query.filter(Transaction.category_id == category_id)
            query = query.filter(
                (Transaction.sender_account_id == account_id) | 
                (Transaction.receiver_account_id == account_id)
            )
        if tags:
            # Simple keyword search in tags string
            query = query.filter(Transaction.tags.ilike(f"%{tags}%"))
            
        return (
            query.order_by(Transaction.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create(
        self, db: Session, *, obj_in: TransactionCreate, user_id: UUID
    ) -> Transaction:
        db_obj = Transaction(
            **obj_in.model_dump(exclude={"user_id"}),
            user_id=user_id
        )
        
        # 1. Update account balances
        if db_obj.type == TransactionType.WITHDRAW:
            account = db.query(Account).get(db_obj.sender_account_id)
            if account:
                account.balance -= db_obj.amount
        elif db_obj.type == TransactionType.DEPOSIT:
            account = db.query(Account).get(db_obj.receiver_account_id)
            if account:
                account.balance += db_obj.amount
        elif db_obj.type == TransactionType.TRANSFER:
            sender = db.query(Account).get(db_obj.sender_account_id)
            receiver = db.query(Account).get(db_obj.receiver_account_id)
            if sender:
                sender.balance -= db_obj.amount
            if receiver:
                receiver.balance += db_obj.amount

        # 2. Update Budgets if it's an expense
        if db_obj.type == TransactionType.WITHDRAW and db_obj.category_id:
            from app.models.base import Budget
            now = datetime.now()
            budget = db.query(Budget).filter(
                Budget.user_id == user_id,
                Budget.category_id == db_obj.category_id,
                Budget.month == now.month,
                Budget.year == now.year
            ).first()
            if budget:
                budget.current_spent += db_obj.amount
                
                # Check for alert threshold
                if budget.current_spent >= budget.amount * budget.alert_threshold:
                    from app.models.base import Insight, InsightType
                    # Check if alert already sent this month for this category
                    existing_alert = db.query(Insight).filter(
                        Insight.user_id == user_id,
                        Insight.type == InsightType.ALERT,
                        Insight.title.ilike(f"%Budget Alert: {budget.category.name}%"),
                        Insight.created_at >= datetime(now.year, now.month, 1)
                    ).first()
                    
                    if not existing_alert:
                        db.add(Insight(
                            user_id=user_id,
                            title=f"Budget Alert: {budget.category.name}",
                            description=f"You've exceeded {int(budget.alert_threshold * 100)}% of your budget for {budget.category.name}. Current spend: ${budget.current_spent}",
                            type=InsightType.ALERT
                        ))

        # 3. Update Goals if linked
        if db_obj.goal_id:
            from app.models.base import Goal
            goal = db.query(Goal).get(db_obj.goal_id)
            if goal:
                # If it's a deposit to a goal, increase current_amount
                # (Assuming DEPOSIT type for goal contributions for simplicity)
                if db_obj.type == TransactionType.DEPOSIT:
                    goal.current_amount += db_obj.amount
                elif db_obj.type == TransactionType.WITHDRAW:
                    goal.current_amount -= db_obj.amount

        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def remove(self, db: Session, *, id: UUID) -> Transaction:
        obj = db.query(Transaction).get(id)
        if not obj:
            return None
            
        # Revert changes
        if obj.type == TransactionType.WITHDRAW:
            account = db.query(Account).get(obj.sender_account_id)
            if account:
                account.balance += obj.amount
            # Revert budget
            from app.models.base import Budget
            budget = db.query(Budget).filter(
                Budget.user_id == obj.user_id,
                Budget.category_id == obj.category_id,
                Budget.month == obj.created_at.month,
                Budget.year == obj.created_at.year
            ).first()
            if budget:
                budget.current_spent -= obj.amount
        elif obj.type == TransactionType.DEPOSIT:
            account = db.query(Account).get(obj.receiver_account_id)
            if account:
                account.balance -= obj.amount
            # Revert goal
            if obj.goal_id:
                from app.models.base import Goal
                goal = db.query(Goal).get(obj.goal_id)
                if goal:
                    goal.current_amount -= obj.amount
        elif obj.type == TransactionType.TRANSFER:
            sender = db.query(Account).get(obj.sender_account_id)
            receiver = db.query(Account).get(obj.receiver_account_id)
            if sender:
                sender.balance += obj.amount
            if receiver:
                receiver.balance -= obj.amount

        db.delete(obj)
        db.commit()
        return obj

    def update(
        self, db: Session, *, db_obj: Transaction, obj_in: TransactionUpdate
    ) -> Transaction:
        # 1. Revert old amount/type effects
        if db_obj.type == TransactionType.WITHDRAW:
            account = db.query(Account).get(db_obj.sender_account_id)
            if account:
                account.balance += db_obj.amount
            from app.models.base import Budget
            budget = db.query(Budget).filter(
                Budget.user_id == db_obj.user_id,
                Budget.category_id == db_obj.category_id,
                Budget.month == db_obj.created_at.month,
                Budget.year == db_obj.created_at.year
            ).first()
            if budget:
                budget.current_spent -= db_obj.amount
        elif db_obj.type == TransactionType.DEPOSIT:
            account = db.query(Account).get(db_obj.receiver_account_id)
            if account:
                account.balance -= db_obj.amount
            if db_obj.goal_id:
                from app.models.base import Goal
                goal = db.query(Goal).get(db_obj.goal_id)
                if goal:
                    goal.current_amount -= db_obj.amount
        elif db_obj.type == TransactionType.TRANSFER:
            sender = db.query(Account).get(db_obj.sender_account_id)
            receiver = db.query(Account).get(db_obj.receiver_account_id)
            if sender:
                sender.balance += db_obj.amount
            if receiver:
                receiver.balance -= db_obj.amount

        # 2. Update the transaction object
        update_data = obj_in.model_dump(exclude_unset=True)
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        
        # 3. Apply new effects
        if db_obj.type == TransactionType.WITHDRAW:
            account = db.query(Account).get(db_obj.sender_account_id)
            if account:
                account.balance -= db_obj.amount
            from app.models.base import Budget
            budget = db.query(Budget).filter(
                Budget.user_id == db_obj.user_id,
                Budget.category_id == db_obj.category_id,
                Budget.month == db_obj.created_at.month,
                Budget.year == db_obj.created_at.year
            ).first()
            if budget:
                budget.current_spent += db_obj.amount
        elif db_obj.type == TransactionType.DEPOSIT:
            account = db.query(Account).get(db_obj.receiver_account_id)
            if account:
                account.balance += db_obj.amount
            if db_obj.goal_id:
                from app.models.base import Goal
                goal = db.query(Goal).get(db_obj.goal_id)
                if goal:
                    goal.current_amount += db_obj.amount
        elif db_obj.type == TransactionType.TRANSFER:
            sender = db.query(Account).get(db_obj.sender_account_id)
            receiver = db.query(Account).get(db_obj.receiver_account_id)
            if sender:
                sender.balance -= db_obj.amount
            if receiver:
                receiver.balance += db_obj.amount

        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

transaction = CRUDTransaction()
