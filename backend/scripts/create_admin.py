import argparse

from sqlalchemy import func, select

from app.core.security import hash_password
from app.database.session import SessionLocal
from app.models import User


def main():
    parser = argparse.ArgumentParser(description="Create or promote an admin user.")
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", required=True)
    parser.add_argument("--password", required=True)
    args = parser.parse_args()

    email = args.email.lower().strip()
    with SessionLocal() as db:
        user = db.scalar(select(User).where(func.lower(User.email) == email))
        if user is None:
            user = User(
                email=email,
                full_name=args.name.strip(),
                password_hash=hash_password(args.password),
                role="admin",
                is_active=True,
            )
        else:
            user.full_name = args.name.strip()
            user.password_hash = hash_password(args.password)
            user.role = "admin"
            user.is_active = True
        db.add(user)
        db.commit()
        print(f"Admin ready: {email}")


if __name__ == "__main__":
    main()
