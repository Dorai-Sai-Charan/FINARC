from app.database.session import SessionLocal
from app.models.base import User, Category, Account
from app import crud
from uuid import UUID

def seed_missing():
    db = SessionLocal()
    try:
        users = db.query(User).all()
        for user in users:
            # Check categories
            existing_cats = db.query(Category).filter(Category.user_id == user.id).all()
            if not existing_cats:
                print(f"Seeding categories for {user.email}...")
                crud.category.seed_defaults(db, user_id=user.id)
            
            # Check accounts
            existing_accs = db.query(Account).filter(Account.user_id == user.id).all()
            if not existing_accs:
                print(f"Seeding account for {user.email}...")
                crud.account.seed_defaults(db, user_id=user.id)
        
        db.commit()
        print("Seeding complete.")
    finally:
        db.close()

if __name__ == "__main__":
    seed_missing()
