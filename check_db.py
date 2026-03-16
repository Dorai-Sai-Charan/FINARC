from app.database.session import engine
from sqlalchemy import inspect

def check_tables():
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print(f"Tables in DB: {tables}")
    if "users" in tables:
        print("SUCCESS: 'users' table found!")
    else:
        print("ERROR: 'users' table NOT found!")

if __name__ == "__main__":
    check_tables()
