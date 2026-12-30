from datetime import datetime, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


def resolve_local(local: datetime, timezone_name: str, fold: int | None = None) -> datetime:
    if local.tzinfo is not None:
        raise ValueError("local_datetime must have no UTC offset; provide an IANA timezone")
    try:
        zone = ZoneInfo(timezone_name)
    except ZoneInfoNotFoundError as exc:
        raise ValueError("Unknown IANA timezone") from exc
    candidates = []
    for candidate_fold in (0, 1):
        aware = local.replace(tzinfo=zone, fold=candidate_fold)
        utc = aware.astimezone(timezone.utc)
        if utc.astimezone(zone).replace(tzinfo=None) == local:
            candidates.append((candidate_fold, utc))
    if not candidates:
        raise ValueError("This local time does not exist due to a timezone transition")
    if len({utc for _, utc in candidates}) > 1 and fold is None:
        raise ValueError("Ambiguous local time: specify fold 0 (earlier) or 1 (later)")
    return next((utc for f, utc in candidates if f == (fold or 0)), candidates[0][1])
