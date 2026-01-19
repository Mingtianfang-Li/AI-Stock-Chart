import pandas as pd
import numpy as np
from .market_data import generate_market_data
from .indicators import (
    calculate_sma, calculate_ema, calculate_rsi, 
    calculate_macd, calculate_bollinger_bands, calculate_stochastic
)

def analyze_market_data(ticker: str = "AAPL"):
    # 1. Get Data
    df = generate_market_data()
    close_prices = df['close']
    
    # 2. Calculate Indicators
    indicators = []

    # --- SMA (Trend) ---
    sma_20 = calculate_sma(close_prices, 20)
    current_price = close_prices.iloc[-1]
    last_sma = sma_20.iloc[-1]
    # Simple logic: Price > SMA = Bullish
    sma_score = 50 + (10 if current_price > last_sma else -10)
    indicators.append({
        "id": "sma_20",
        "name": "SMA (20)",
        "type": "overlay",
        "score": sma_score,
        "signal": "Bullish" if current_price > last_sma else "Bearish",
        "rationale": f"Price is {'above' if current_price > last_sma else 'below'} the 20-day Simple Moving Average.",
        "data": sma_20.fillna(0).tolist()
    })

    # --- RSI (Momentum) ---
    rsi = calculate_rsi(close_prices, 14)
    last_rsi = rsi.iloc[-1]
    rsi_score = 40
    rsi_signal = "Neutral"
    if last_rsi < 30:
        rsi_score = 90
        rsi_signal = "Oversold (Buy)"
        rationale = f"RSI is at {last_rsi:.1f}, indicating oversold conditions."
    elif last_rsi > 70:
        rsi_score = 90
        rsi_signal = "Overbought (Sell)"
        rationale = f"RSI is at {last_rsi:.1f}, indicating overbought conditions."
    else:
        rationale = f"RSI is neutral at {last_rsi:.1f}."
    
    indicators.append({
        "id": "rsi_14",
        "name": "RSI (14)",
        "type": "pane",
        "score": rsi_score,
        "signal": rsi_signal,
        "rationale": rationale,
        "data": rsi.fillna(50).tolist()
    })

    # --- Bollinger Bands (Volatility) ---
    upper, lower = calculate_bollinger_bands(close_prices)
    last_upper = upper.iloc[-1]
    last_lower = lower.iloc[-1]
    bb_score = 30
    bb_signal = "Neutral"
    
    if current_price <= last_lower * 1.01:
        bb_score = 85
        bb_signal = "Buy"
        rationale = "Price touched the lower Bollinger Band."
    elif current_price >= last_upper * 0.99:
        bb_score = 85
        bb_signal = "Sell"
        rationale = "Price touched the upper Bollinger Band."
    else:
        rationale = "Price is within the Bollinger Bands."

    indicators.append({
        "id": "bb_20",
        "name": "Bollinger Bands",
        "type": "overlay_band",
        "score": bb_score,
        "signal": bb_signal,
        "rationale": rationale,
        "data": { "upper": upper.fillna(0).tolist(), "lower": lower.fillna(0).tolist() }
    })

    # --- MACD (Trend Reversal) ---
    macd, signal, hist = calculate_macd(close_prices)
    last_hist = hist.iloc[-1]
    prev_hist = hist.iloc[-2]
    macd_score = 40
    
    # Crossover detection
    if (prev_hist < 0 and last_hist > 0):
        macd_score = 95
        macd_signal = "Bullish Crossover"
        rationale = "MACD Histogram just flipped positive (Bullish Signal)."
    elif (prev_hist > 0 and last_hist < 0):
        macd_score = 95
        macd_signal = "Bearish Crossover"
        rationale = "MACD Histogram just flipped negative (Bearish Signal)."
    else:
        macd_signal = "Neutral"
        rationale = "No immediate MACD crossover detected."

    indicators.append({
        "id": "macd",
        "name": "MACD",
        "type": "pane_complex",
        "score": macd_score,
        "signal": macd_signal,
        "rationale": rationale,
        "data": { 
            "macd": macd.fillna(0).tolist(), 
            "signal": signal.fillna(0).tolist(), 
            "hist": hist.fillna(0).tolist() 
        }
    })

    # 3. Sort and Select Top 3
    indicators.sort(key=lambda x: x["score"], reverse=True)
    selected = indicators[:3]

    # 4. Format Output
    return {
        "ticker": ticker,
        "current_price": current_price,
        "candles": df.to_dict(orient="records"),
        "analysis_result": selected
    }
