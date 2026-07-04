#!/usr/bin/env python3
"""Create an admin user account for development/testing."""
import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app.models.user import User, UserRole
from app.core.security import get_password_hash

ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@lakta.local")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Admin123!")
ADMIN_NAME = os.environ.get("ADMIN_NAME", "Platform Admin")


def create_admin_user():
    db_gen = get_db()
    db = next(db_gen)

    try:
        existing = db.query(User).filter(User.email == ADMIN_EMAIL).first()
        if existing:
            if existing.role != UserRole.ADMIN:
                existing.role = UserRole.ADMIN
                existing.is_active = True
                existing.is_verified = True
                db.commit()
                print(f"Updated existing user to admin: {existing.email}")
            else:
                print(f"Admin user already exists: {existing.email}")
            return

        user = User(
            email=ADMIN_EMAIL,
            name=ADMIN_NAME,
            password_hash=get_password_hash(ADMIN_PASSWORD),
            role=UserRole.ADMIN,
            is_verified=True,
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        print(f"Created admin user: ID={user.id}, Email={user.email}")
        print("Login credentials:")
        print(f"  Email: {user.email}")
        print(f"  Password: {ADMIN_PASSWORD}")
    except Exception as e:
        print(f"Error creating admin user: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    create_admin_user()
