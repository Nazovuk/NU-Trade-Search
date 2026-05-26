from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "NU Trade Search"
    min_price: float = 5
    min_avg_volume: int = 750_000
    min_market_cap: int = 500_000_000
    min_technical_score: float = 8
    min_opportunity_score: float = 70
    max_scan_tickers: int = 120
    cache_ttl_seconds: int = 21_600
    finnhub_api_key: str | None = None
    alpha_vantage_api_key: str | None = None
    sec_user_agent: str = "NU Trade Search contact@example.com"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()
