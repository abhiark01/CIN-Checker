"""Structural checks only. Maintain code sets independently of MCA lookup."""
import re
from datetime import datetime, timedelta, timezone
from typing import NamedTuple

from app.schemas.cin import Components, Status, Validation


class Reference(NamedTuple):
    """Membership determines recognition. A note qualifies only the display label."""
    label: str
    note: str | None = None


ALIAS_NOTE = "Accepted for compatibility. Use of this abbreviation in CINs is unconfirmed."
MERGER_NOTE = "Former territory, now part of Dadra and Nagar Haveli and Daman and Diu."

# Positions 7–8 include registration jurisdictions. PN occurs in MCA's Pune
# STK-5 notice (24 July 2018), LH in Ladakh SIDCO's published CIN.
STATES = {
    "AN": Reference("Andaman and Nicobar Islands"),
    "AP": Reference("Andhra Pradesh"),
    "AR": Reference("Arunachal Pradesh"),
    "AS": Reference("Assam"),
    "BR": Reference("Bihar"),
    "CH": Reference("Chandigarh"),
    "CT": Reference("Chhattisgarh"),
    "CG": Reference("Chhattisgarh", ALIAS_NOTE),
    "DN": Reference("Dadra and Nagar Haveli", MERGER_NOTE),
    "DD": Reference("Daman and Diu", MERGER_NOTE),
    "DL": Reference("Delhi"),
    "GA": Reference("Goa"),
    "GJ": Reference("Gujarat"),
    "HR": Reference("Haryana"),
    "HP": Reference("Himachal Pradesh"),
    "JK": Reference("Jammu and Kashmir", "Formerly a state, now a union territory."),
    "JH": Reference("Jharkhand"),
    "KA": Reference("Karnataka"),
    "KL": Reference("Kerala", "Historical name. The state was renamed Keralam in 2026."),
    "LA": Reference("Ladakh", ALIAS_NOTE),
    "LH": Reference("Ladakh"),
    "LD": Reference("Lakshadweep"),
    "MP": Reference("Madhya Pradesh"),
    "MH": Reference("Maharashtra"),
    "PN": Reference("Maharashtra — RoC Pune"),
    "MN": Reference("Manipur"),
    "ML": Reference("Meghalaya"),
    "MZ": Reference("Mizoram"),
    "NL": Reference("Nagaland"),
    "OR": Reference("Odisha", "Historical abbreviation for Orissa."),
    "OD": Reference("Odisha", ALIAS_NOTE),
    "PY": Reference("Puducherry", "Formerly Pondicherry."),
    "PB": Reference("Punjab"),
    "RJ": Reference("Rajasthan"),
    "SK": Reference("Sikkim", "CIN usage has limited supporting evidence."),
    "TN": Reference("Tamil Nadu"),
    "TG": Reference("Telangana"),
    "TS": Reference("Telangana", ALIAS_NOTE),
    "TR": Reference("Tripura"),
    "UP": Reference("Uttar Pradesh"),
    "UR": Reference("Uttarakhand", "Formerly Uttaranchal."),
    "UK": Reference("Uttarakhand", ALIAS_NOTE),
    "UT": Reference("Uttarakhand", ALIAS_NOTE),
    "WB": Reference("West Bengal"),
}

# ASI 2024–25 §3.3.3.1 and FIU-IND FINGate v1.4 pp. 70–71 differ on
# several descriptions. Keep the supported category separate from legal status.
ASSOCIATION_NOTE = "References differ on the wording. The code alone does not establish a guarantee."
TYPES = {
    "PTC": Reference("Private Limited"),
    "PLC": Reference("Public Limited"),
    "OPC": Reference("One Person Company"),
    "NPL": Reference("Not-for-profit Company"),
    "GAP": Reference("Public association category", ASSOCIATION_NOTE),
    "GAT": Reference("Private association category", ASSOCIATION_NOTE),
    "GOI": Reference("Government of India Company"),
    "SGC": Reference("State Government Company"),
    "ULL": Reference("Public Company with Unlimited Liability"),
    "ULT": Reference("Private Company with Unlimited Liability"),
    "FTC": Reference("Private company — foreign ownership category",
                     "References differ on the relationship. Current ownership is unverified."),
    "FLC": Reference("Recognized code — description unconfirmed",
                     "Government references give conflicting descriptions."),
    "CTC": Reference("Unconfirmed company-type code",
                     "Accepted for compatibility. Official use and meaning are unconfirmed."),
}
# Application plausibility threshold, not an MCA issuance rule.
MIN_YEAR = 1850
IST = timezone(timedelta(hours=5, minutes=30))


def parse_cin(cin: str) -> tuple[Components | None, list[str]]:
    """Parse one normalized CIN, preserving each component error separately."""
    if len(cin) != 21:
        return None, [f"Expected 21 characters after removing spaces. Received {len(cin)}."]
    if not re.fullmatch("[A-Z0-9]+", cin):
        return None, ["Use only letters A–Z and digits 0–9."]
    listing, industry, state = cin[0], cin[1:6], cin[6:8]
    year, category, number = cin[8:12], cin[12:15], cin[15:]
    current = datetime.now(IST).year
    errors = []
    if listing not in ("L", "U"):
        errors.append("Start with L (listed) or U (unlisted).")
    if not industry.isdigit():
        errors.append("Industry code must contain five digits.")
    if not state.isalpha():
        errors.append("The state or registration code must contain two letters at positions 7–8.")
    elif state not in STATES:
        errors.append(f"This checker does not recognize state code '{state}' at positions 7–8.")
    if not year.isdigit():
        errors.append("The incorporation year must contain four digits at positions 9–12.")
    elif int(year) < MIN_YEAR:
        errors.append(f"Year {year} is outside this checker's supported range starting at {MIN_YEAR}.")
    elif int(year) > current:
        errors.append(f"Year {year} is in the future. The current year in India is {current}.")
    if not category.isalpha():
        errors.append("The company code must contain three letters at positions 13–15.")
    elif category not in TYPES:
        errors.append(f"This checker does not recognize company code '{category}' at positions 13–15.")
    if not number.isdigit():
        errors.append("Registration number must contain six digits.")
    if errors:
        return None, errors
    return Components(
        listing_status=listing, industry_code=industry, state_code=state,
        incorporation_year=int(year), company_type=category, registration_number=number,
    ), []


def validate_cin(cin: str) -> Validation:
    """Keep the single-CIN response and stored history format unchanged."""
    components, errors = parse_cin(cin)
    if components is None:
        return Validation(cin=cin, validation_status=Status.INVALID_FORMAT,
                          validation_message=" ".join(errors))
    message = "The CIN matches the expected structure. Company registration has not been verified."
    # Single checks store raw component codes. Qualify them in the existing message.
    for code, reference in (
        (components.state_code, STATES[components.state_code]),
        (components.company_type, TYPES[components.company_type]),
    ):
        if reference.note:
            message += f" {code} ({reference.label}). {reference.note}"
    return Validation(
        cin=cin, validation_status=Status.FORMAT_VALID_UNVERIFIED,
        validation_message=message,
        extracted_components=components,
    )
