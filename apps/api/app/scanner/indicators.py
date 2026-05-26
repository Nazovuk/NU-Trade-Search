import numpy as np
import pandas as pd


def ema(series: pd.Series, span: int) -> pd.Series:
    return series.ewm(span=span, adjust=False).mean()


def rsi(close: pd.Series, period: int = 14) -> pd.Series:
    delta = close.diff()
    gain = delta.clip(lower=0)
    loss = -delta.clip(upper=0)
    avg_gain = gain.rolling(period).mean()
    avg_loss = loss.rolling(period).mean()
    rs = avg_gain / avg_loss.replace(0, np.nan)
    return 100 - (100 / (1 + rs))


def macd(close: pd.Series) -> tuple[pd.Series, pd.Series, pd.Series]:
    macd_line = ema(close, 12) - ema(close, 26)
    signal = ema(macd_line, 9)
    histogram = macd_line - signal
    return macd_line, signal, histogram


def atr(df: pd.DataFrame, period: int = 14) -> pd.Series:
    high_low = df["High"] - df["Low"]
    high_close = (df["High"] - df["Close"].shift()).abs()
    low_close = (df["Low"] - df["Close"].shift()).abs()
    true_range = pd.concat([high_low, high_close, low_close], axis=1).max(axis=1)
    return true_range.rolling(period).mean()


def add_indicators(df: pd.DataFrame, spy_close: pd.Series | None = None) -> pd.DataFrame:
    out = df.copy()
    close = out["Close"]
    out["SMA20"] = close.rolling(20).mean()
    out["SMA50"] = close.rolling(50).mean()
    out["SMA100"] = close.rolling(100).mean()
    out["SMA200"] = close.rolling(200).mean()
    out["EMA8"] = ema(close, 8)
    out["EMA21"] = ema(close, 21)
    out["RSI14"] = rsi(close)
    out["MACD"], out["MACDSignal"], out["MACDHistogram"] = macd(close)
    out["ATR14"] = atr(out)
    out["Volume20"] = out["Volume"].rolling(20).mean()
    out["VolumeVs20D"] = out["Volume"] / out["Volume20"]
    out["High52W"] = out["High"].rolling(252, min_periods=60).max()
    out["Low52W"] = out["Low"].rolling(252, min_periods=60).min()
    out["Distance52WHigh"] = (out["High52W"] - close) / close
    out["Distance52WLow"] = (close - out["Low52W"]) / close
    out["Support"] = out["Low"].rolling(20).min()
    out["Resistance"] = out["High"].rolling(20).max()
    if spy_close is not None and len(spy_close) > 30:
        aligned_spy = spy_close.reindex(out.index).ffill()
        out["RelativeStrengthSPY"] = close.pct_change(30) - aligned_spy.pct_change(30)
    else:
        out["RelativeStrengthSPY"] = close.pct_change(30)
    return out
