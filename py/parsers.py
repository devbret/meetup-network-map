import math
import re
from datetime import datetime, timezone
from typing import Optional

_BRACKET_ZONE = re.compile(r"\[[^\]]*\]\s*$")


def to_float(x: Optional[str]) -> Optional[float]:
    try:
        if x is None:
            return None
        x = str(x).strip()
        if x == "" or x.lower() in {"nan", "none", "null"}:
            return None
        return float(x)
    except Exception:
        return None


def to_int(x: Optional[str]) -> Optional[int]:
    try:
        if x is None:
            return None
        x = str(x).strip()
        if x == "" or x.lower() in {"nan", "none", "null"}:
            return None
        return int(float(x))
    except Exception:
        return None


def parse_timestamp(x: Optional[str]) -> Optional[datetime]:
    if x is None:
        return None
    s = str(x).strip()
    if s == "" or s.lower() in {"nan", "none", "null"}:
        return None

    epoch = to_float(s)
    if epoch is not None:
        if epoch >= 1e12:
            epoch /= 1000.0
        try:
            return datetime.fromtimestamp(epoch, tz=timezone.utc)
        except (OverflowError, OSError, ValueError):
            return None

    s = _BRACKET_ZONE.sub("", s)
    if s.endswith("Z"):
        s = s[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(s)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt


def is_valid_lat_lon(lat: float, lon: float) -> bool:
    return (
        lat is not None
        and lon is not None
        and not math.isnan(lat)
        and not math.isnan(lon)
        and -90.0 <= lat <= 90.0
        and -180.0 <= lon <= 180.0
    )


def iso_utc(seconds: Optional[int]) -> Optional[str]:
    if seconds is None:
        return None
    return datetime.fromtimestamp(seconds, tz=timezone.utc).isoformat()
