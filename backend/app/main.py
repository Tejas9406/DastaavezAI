from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.db.init_db import init_database
from backend.app.api.routes_cases import router as cases_router
from backend.app.api.routes_documents import router as documents_router
from backend.app.api.routes_rules import router as rules_router
from backend.app.api.routes_dispositions import router as dispositions_router
from backend.app.api.routes_audit import router as audit_router
from backend.app.api.routes_reports import router as reports_router

# Initialize SQLite database and seed initial data
init_database()

app = FastAPI(
    title="Dastaavez AI — Regulatory Document Scrutiny API",
    description="Evidence-backed regulatory scrutiny engine with deterministic AST rule evaluation and canonicalized SHA-256 audit chain.",
    version="3.1.0",
)

# CORS configuration for local frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers under /api/v1 prefix
app.include_router(cases_router, prefix="/api/v1")
app.include_router(documents_router, prefix="/api/v1")
app.include_router(rules_router, prefix="/api/v1")
app.include_router(dispositions_router, prefix="/api/v1")
app.include_router(audit_router, prefix="/api/v1")
app.include_router(reports_router, prefix="/api/v1")


@app.get("/api/v1/health")
def health_check():
    return {
        "status": "HEALTHY",
        "service": "Dastaavez AI Backend",
        "version": "3.1.0",
        "mode": "local_first",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)

