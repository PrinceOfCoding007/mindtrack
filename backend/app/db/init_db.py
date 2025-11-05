"""
Database initialization script
Run this to create all tables
"""
from sqlalchemy.orm import Session
from .models import Base, User
from .session import engine
from ..core.auth import get_password_hash


def init_db(db: Session = None):
    """
    Initialize database:
    - Create all tables
    - Create default admin user if needed
    """
    print("[*] Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("[+] Database tables created successfully!")
    
    # Create default user for testing (optional)
    if db:
        existing_user = db.query(User).filter(User.username == "demo").first()
        if not existing_user:
            demo_user = User(
                username="demo",
                email="demo@mindtrack.local",
                hashed_password=get_password_hash("demo123"),
                full_name="Demo User",
                preferred_language="en"
            )
            db.add(demo_user)
            db.commit()
            print("[+] Demo user created (username: demo, password: demo123)")


if __name__ == "__main__":
    # Run this script directly to initialize database
    init_db()
