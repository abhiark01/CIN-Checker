"""Detect candidate formats without requiring a successful validation."""
import re

from app.schemas.identifiers import IdentifierType


def classify_identifier(value: str) -> IdentifierType:
    # Use independent anchors so one malformed component does not hide the rest.
    if (re.match(r"^[LU][0-9]{4,5}", value)
            or re.match(r"^.[0-9]{5}[A-Z]{2}[0-9]{4}", value)
            or (len(value) == 21 and re.search(r"[A-Z]{3}[0-9]{6}$", value))):
        return IdentifierType.CIN

    if (re.match(r"^[A-Z]{3}-", value)
            or re.fullmatch(r"[A-Z]{3}.[0-9]{4}", value)
            or re.fullmatch(r"[A-Z]{3}[0-9]{3,}", value)
            or re.fullmatch(r".{0,5}-[0-9]{4}", value)
            or (len(value) == 8 and value[3] == "-" and any(c.isdigit() for c in value))):
        return IdentifierType.LLPIN
    return IdentifierType.UNKNOWN
