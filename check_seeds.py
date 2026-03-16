from app.database.session import SessionLocal
from app.models.base import User, Category
from app import crud

db = SessionLocal()
try:
    users = db.query(User).all()
    for user in users:
        categories = db.query(Category).filter(Category.user_id == user.id).all()
        print(f"User: {user.email}, Categories: {[c.name for c in categories]}")
finally:
    db.close()
