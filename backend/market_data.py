import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

def generate_market_data(days: int = 200, start_price: float = 150.0) -> pd.DataFrame:
    """
    Generates synthetic OHLCV data with realistic properties (trends, noise).
    """
    dates = [datetime.now() - timedelta(days=i) for i in range(days)]
    dates.reverse()

    data = []
    price = start_price
    trend = 0.0  # Initial trend
    
    for date in dates:
        # Random change properties
        volatility = price * 0.02
        change = np.random.normal(0, volatility)
        
        # Slowly changing trend
        if random.random() > 0.95:
             trend = np.random.normal(0, 0.5)
        
        price = price + change + trend
        price = max(1.0, price) # Ensure positive price

        # Generate Candle
        open_p = price
        close_p = price + np.random.normal(0, volatility / 2)
        high_p = max(open_p, close_p) + np.random.uniform(0, volatility / 4)
        low_p = min(open_p, close_p) - np.random.uniform(0, volatility / 4)
        volume = int(np.random.normal(1000000, 200000))

        data.append({
            "time": date.strftime("%Y-%m-%d"),
            "open": round(open_p, 2),
            "high": round(high_p, 2),
            "low": round(low_p, 2),
            "close": round(close_p, 2),
            "volume": max(1000, volume)
        })

    return pd.DataFrame(data)
