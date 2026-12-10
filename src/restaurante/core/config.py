"""Configuración centralizada de la aplicación."""

import os

from dotenv import load_dotenv

load_dotenv(interpolate=False)

APP_NAME = "Sistema de Gestión Personalizado"
DEFAULT_ENVIRONMENT = "development"
DEFAULT_LOG_LEVEL = "INFO"


class Settings:
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = int(os.getenv("DB_PORT", "3306"))
    DB_USER = os.getenv("DB_USER")
    DB_PASSWORD = os.getenv("DB_PASSWORD")
    DB_NAME = os.getenv("DB_NAME")


settings = Settings()
