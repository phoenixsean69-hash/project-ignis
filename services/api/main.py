from fastapi import FastAPI
from .status import status

app = FastAPI(title="Ignis Nexus Research API", version="0.1.0")

@app.get("/health")
def health():
    return status()
