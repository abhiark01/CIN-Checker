from app.schemas.cin import normalize_identifier
from app.schemas.identifiers import (
    BatchResponse, CINDetails, IdentifierResult, IdentifierType, LLPDetails,
)
from app.services.cin_validator import STATES, TYPES, parse_cin
from app.services.identifier_classifier import classify_identifier
from app.services.llpin_validator import validate_llpin


def validate_line(line_number: int, original: str) -> IdentifierResult:
    value = normalize_identifier(original)
    kind = classify_identifier(value)
    details = None
    if kind == IdentifierType.CIN:
        entity = "Company"
        fields, errors = parse_cin(value)
        if fields:
            jurisdiction = STATES[fields.state_code]
            category = TYPES[fields.company_type]
            details = CINDetails(
                listing_status="Listed" if fields.listing_status == "L" else "Unlisted",
                state=jurisdiction.label,
                state_code=fields.state_code,
                state_note=jurisdiction.note,
                incorporation_year=fields.incorporation_year,
                company_type=category.label,
                company_type_code=fields.company_type,
                company_type_note=category.note,
                industry_code=fields.industry_code,
                registration_number=fields.registration_number,
            )
    elif kind == IdentifierType.LLPIN:
        entity = "LLP"
        errors = validate_llpin(value)
        details = LLPDetails()
    else:
        entity = "Unknown"
        errors = ["Unrecognized identifier. Enter a 21-character CIN or an LLPIN like AAA-1234."]

    return IdentifierResult(
        line_number=line_number, original_input=original, normalized_input=value,
        identifier_type=kind, entity_type=entity, is_valid=not errors,
        errors=errors, details=details,
    )


def validate_batch(text: str) -> BatchResponse:
    results = [
        validate_line(number, line)
        for number, line in enumerate(text.splitlines(), start=1)
        if line.strip()
    ]
    valid = sum(item.is_valid for item in results)
    return BatchResponse(total_processed=len(results), valid_count=valid,
                         invalid_count=len(results) - valid, results=results)
