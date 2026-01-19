from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from .analysis import analyze_market_data

app = FastAPI(title="AI Stock Analyst Backend")

# Configure CORS to allow requests from the React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "online", "message": "AI Stock Analyst Engine Ready"}

@app.get("/analyze")
def analyze(ticker: str = "AAPL"):
    """
    Analyzes the market for a given ticker and returns selected indicators.
    """
    return analyze_market_data(ticker)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
