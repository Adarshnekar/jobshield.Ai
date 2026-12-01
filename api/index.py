from pathlib import Path
import sys

from fastapi import FastAPI

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from src.api import app as core_app  # noqa: E402

app = FastAPI(
    title="JobShield AI API",
    version=core_app.version,
)
app.mount("/api", core_app)
app.mount("/", core_app)
