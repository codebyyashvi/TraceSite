import os
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from db import get_client, init_db
from routes.auth import router as auth_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        init_db()
        print("MongoDB connected and user indexes ensured.")
    except Exception as exc:
        print(f"Warning: MongoDB connection check failed at startup: {exc}")
    yield


app = FastAPI(title="TraceSite API", lifespan=lifespan)

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)


@app.get("/api/health")
def health_check():
    db_status = "connected"
    try:
        get_client().admin.command("ping")
    except Exception:
        db_status = "disconnected"
    return {"status": "ok", "database": db_status}


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "5000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
