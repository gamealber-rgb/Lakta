import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional
from datetime import timedelta


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")

    # Application
    APP_NAME: str = "لقطة"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    ENVIRONMENT: str = "development"
    API_PREFIX: str = "/api"

    # Production security (set ENFORCE_HTTPS=true behind TLS terminator)
    ENFORCE_HTTPS: bool = False
    ENABLE_SECURITY_HEADERS: bool = True

    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/lakta"

    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    PASSWORD_RESET_TOKEN_EXPIRE_MINUTES: int = 10  # 10 minutes for security

    # WhatsApp
    WHATSAPP_API_URL: Optional[str] = None
    WHATSAPP_BASE_URL: str = "https://wa.me"

    # CORS — exact origins only (no wildcards). Admin panel: 5174, storefront: 5173
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:5174",
    ]

    # File Upload
    MAX_UPLOAD_SIZE: int = 5 * 1024 * 1024  # 5MB
    UPLOAD_DIR: str = "uploads"

    # Frontend URLs
    VITE_API_URL: str = "http://localhost:8000"

    # Email Configuration
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USERNAME: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    EMAIL_FROM: str = "noreply@lakta.com"
    EMAIL_FROM_NAME: str = "لقطة"

    # OTP Settings
    OTP_EXPIRE_MINUTES: int = 10
    OTP_RESEND_COOLDOWN_SECONDS: int = 60
    CHANGE_PASSWORD_OTP_EXPIRE_MINUTES: int = 5
    CHANGE_PASSWORD_VERIFICATION_TOKEN_EXPIRE_MINUTES: int = 10

    # Public URLs (payments callbacks / redirects)
    API_PUBLIC_URL: str = "http://localhost:8000"
    FRONTEND_URL: str = "http://localhost:5173"

    # Sham Cash payment gateway
    SHAM_CASH_API_BASE_URL: str = "https://api.shamcash.merchant.example/v1"
    SHAM_CASH_API_KEY: str = ""
    SHAM_CASH_MERCHANT_ID: str = ""
    SHAM_CASH_SECRET_KEY: str = ""
    SHAM_CASH_CURRENCY: str = "SYP"
    SHAM_CASH_MOCK: bool = True
    SHAM_CASH_QR_IMAGE_PATH: str = "/assets/images/payment/sham-cash-qr.png"


settings = Settings()
