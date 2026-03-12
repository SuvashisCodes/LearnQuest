from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import evaluate, hints

app = FastAPI(
    title="CodeQuest Learning Engine",
    description="AI-powered code evaluation and hint generation engine",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(evaluate.router, prefix="/evaluate", tags=["Evaluate"])
app.include_router(hints.router, tags=["Hints"])


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "learning-engine"}
