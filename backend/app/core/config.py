from pydantic import PostgresDsn
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", hide_input_in_errors=True)
    database_url: PostgresDsn
    frontend_origins: str = "http://localhost:5173,http://127.0.0.1:5173"


settings = Settings()
