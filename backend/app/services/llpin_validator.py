"""Common AAA-1234 format only. Historical variants may differ."""
import re


def validate_llpin(value: str) -> list[str]:
    """Return format errors for one normalized LLPIN candidate."""
    errors = []
    if len(value) != 8:
        errors.append(f"Expected 8 characters in AAA-1234 format. Received {len(value)}.")

    if "-" in value:
        prefix, suffix = value.split("-", 1)
        if len(prefix) != 3 or "-" in suffix:
            errors.append("Use exactly one ASCII hyphen (-) at position 4.")
    else:
        errors.append("Missing ASCII hyphen (-) at position 4.")
        # Check the digits independently if the separator was omitted or replaced.
        prefix = value[:3]
        suffix = value[4:] if len(value) == 8 and not value[3].isdigit() else value[3:]

    if not re.fullmatch("[A-Z]{3}", prefix):
        errors.append("The LLPIN prefix must contain three letters A–Z.")
    if not re.fullmatch("[0-9]{4}", suffix):
        if len(suffix) != 4:
            errors.append(f"Expected four digits after the hyphen. Received {len(suffix)} characters.")
        else:
            start = len(value) - 3
            for position, char in enumerate(suffix, start=start):
                if char not in "0123456789":
                    errors.append(f"Expected a digit at position {position}, received {char!r}.")
    return errors
