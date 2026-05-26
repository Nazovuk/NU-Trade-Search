from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd


def load_universe(limit: int) -> list[dict[str, str]]:
    path = Path(__file__).resolve().parents[1] / "data" / "ticker_universe.csv"
    df = pd.read_csv(path)
    return df.head(limit).to_dict("records")


def sample_history(symbol: str, days: int = 260) -> pd.DataFrame:
    seed = sum(ord(char) for char in symbol)
    rng = np.random.default_rng(seed)
    index = pd.bdate_range(end=pd.Timestamp.utcnow().normalize(), periods=days)
    base = 35 + (seed % 180)
    trend = np.linspace(0, 22 + (seed % 16), days)
    noise = rng.normal(0, 1.2, days).cumsum()
    close = np.maximum(base + trend + noise, 6)
    close[-25:] = close[-25:] + np.linspace(0, 8 + (seed % 7), 25)
    high = close + rng.uniform(0.4, 2.2, days)
    low = close - rng.uniform(0.4, 2.2, days)
    open_ = close + rng.normal(0, 0.9, days)
    volume = rng.integers(900_000, 7_000_000, days)
    volume[-5:] = volume[-5:] * rng.integers(1, 3)
    return pd.DataFrame({"Open": open_, "High": high, "Low": low, "Close": close, "Volume": volume}, index=index)


def fetch_history(symbol: str) -> tuple[pd.DataFrame, bool]:
    try:
        import yfinance as yf

        df = yf.download(symbol, period="1y", interval="1d", progress=False, auto_adjust=False, threads=False)
        if isinstance(df.columns, pd.MultiIndex):
            df.columns = df.columns.get_level_values(0)
        df = df.loc[:, ~df.columns.duplicated()]
        required = {"Open", "High", "Low", "Close", "Volume"}
        if len(df) >= 120 and required.issubset(df.columns):
            return df[["Open", "High", "Low", "Close", "Volume"]].dropna(), False
    except Exception:
        pass
    return sample_history(symbol), True
