from typing import Optional
from sqlalchemy.orm import Session
from app.models.base import Category

# A simple keyword-to-category mapping for demonstration
KEYWORD_MAPPING = {
    "starbucks": "Dining",
    "coffee": "Dining",
    "uber": "Transport",
    "lyft": "Transport",
    "rent": "Housing",
    "apartment": "Housing",
    "netflix": "Subscriptions",
    "spotify": "Subscriptions",
    "amazon": "Shopping",
    "walmart": "Shopping",
}

def suggest_category(description: str, db: Session, user_id: str) -> Optional[Category]:
    desc_lower = description.lower()
    for keyword, cat_name in KEYWORD_MAPPING.items():
        if keyword in desc_lower:
            # Look up the category in the DB for this user
            cat = db.query(Category).filter(
                Category.name.ilike(cat_name),
                Category.user_id == user_id
            ).first()
            return cat
    return None
