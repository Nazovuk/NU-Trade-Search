from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.models.schemas import ScanResponse, UserSettings
from app.scanner.service import get_or_create_scan, run_phase_one_scan
from app.services.reporting import generate_turkish_report

app = FastAPI(title="NU Trade Search API", version="0.1.0")
settings = get_settings()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "execution_boundary": "research-only-no-trade-execution"}


@app.post("/scan", response_model=ScanResponse)
def scan(settings: UserSettings | None = None) -> ScanResponse:
    return run_phase_one_scan(settings)


@app.get("/dashboard", response_model=ScanResponse)
def dashboard() -> ScanResponse:
    return get_or_create_scan()


@app.get("/opportunities")
def opportunities() -> list:
    return get_or_create_scan().opportunities


@app.get("/report")
def report() -> dict[str, str]:
    scan_result = get_or_create_scan()
    markdown = generate_turkish_report(scan_result.opportunities, scan_result.summary.market_regime)
    return {"language": "tr", "format": "markdown", "markdown": markdown}


@app.get("/settings", response_model=UserSettings)
def settings() -> UserSettings:
    return UserSettings()
