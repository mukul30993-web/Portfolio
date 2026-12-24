import os
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    """Application configuration loaded from environment variables with safe defaults."""

    SECRET_KEY = os.getenv("SECRET_KEY", "mukul-portfolio-dev-secret-key")
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
    DB_NAME = os.getenv("DB_NAME", "portfolio_db")

    ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "mukul30993")
    ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Piyush4520")

    SITE_OWNER = os.getenv("SITE_OWNER", "MUKUL")
    SITE_TITLE = os.getenv("SITE_TITLE", "Mukul | Python & Web Developer")
    SITE_ROLE = os.getenv("SITE_ROLE", "Python & Full-Stack Web Developer")
    SITE_LOCATION = os.getenv("SITE_LOCATION", "Chandigarh, India")
    SITE_EMAIL = os.getenv("SITE_EMAIL", "mukul30993@gmail.com")
    SITE_PHONE = os.getenv("SITE_PHONE", "+91 7743042221")
    GITHUB_URL = os.getenv("GITHUB_URL", "https://github.com/mukul30993-web")
    LINKEDIN_URL = os.getenv(
        "LINKEDIN_URL", "https://www.linkedin.com/in/mukul-1947192b2/"
    )
    INSTAGRAM_URL = os.getenv("INSTAGRAM_URL", "https://www.instagram.com/")
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "images")
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5 MB max upload
