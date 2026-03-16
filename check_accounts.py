from app.database.session import SessionLocal
from app.models.base import User, Account
db = SessionLocal()
try:
    user = db.query(User).filter(User.email == "doraisaicharan09@gmail.com").first()
    if user:
        accounts = db.query(Account).filter(Account.user_id == user.id).all()
        print(f"User: {user.email}, Accounts: {[a.name for a in accounts]}")
finally:
    db.close()
