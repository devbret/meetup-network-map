import math
from typing import Dict, Optional

from parsers import to_float


def weight_from_events(row: Dict[str, str]) -> float:
    events = to_float(row.get("events_attended", ""))
    if events is None:
        return 1.0
    return min(10.0, 1.0 + math.log1p(max(0.0, events)))


def normalize_recency(
    access_time: Optional[int],
    min_seconds: Optional[int],
    max_seconds: Optional[int],
) -> float:
    if access_time is None or min_seconds is None or max_seconds is None:
        return 0.0
    span = max_seconds - min_seconds
    if span <= 0:
        return 1.0
    return max(0.0, min(1.0, (access_time - min_seconds) / float(span)))
