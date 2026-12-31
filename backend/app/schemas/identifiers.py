from enum import StrEnum
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

MAX_ITEMS = 1000
MAX_BODY_BYTES = 128 * 1024


class IdentifierType(StrEnum):
    CIN = "CIN"
    LLPIN = "LLPIN"
    UNKNOWN = "Unknown"


class BatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    input: str = Field(
        description="One CIN or LLPIN per line. Blank lines are ignored. Up to 1,000 entries.",
        examples=["U01234MH2001PTC000123\nAAA-1234\nAAA-12X4"],
    )

    @field_validator("input")
    @classmethod
    def check_size(cls, value: str) -> str:
        count = sum(bool(line.strip()) for line in value.splitlines())
        if not count:
            raise ValueError("Enter at least one CIN or LLPIN.")
        if count > MAX_ITEMS:
            raise ValueError(f"Submit at most {MAX_ITEMS} non-empty lines.")
        return value


class CINDetails(BaseModel):
    """Values decoded from the supplied CIN, without a registry lookup."""
    listing_status: Literal["Listed", "Unlisted"]
    state: str
    incorporation_year: int = Field(description="Encoded year within the supported range, not a verified date.")
    company_type: str
    industry_code: str = Field(description="Five digits from the CIN. NIC assignment is unchecked.")
    registration_number: str = Field(description="Six digits from the CIN. No ROC record lookup.")
    state_code: str | None = Field(default=None, description="CIN positions 7–8.")
    state_note: str | None = Field(default=None, description="Jurisdiction history or mapping limitations.")
    company_type_code: str | None = Field(default=None, description="CIN positions 13–15.")
    company_type_note: str | None = Field(default=None, description="Limits of the category description.")


class LLPDetails(BaseModel):
    """The common LLPIN format does not encode these company attributes."""
    listing_status: Literal["Not encoded"] = "Not encoded"
    state: Literal["Not encoded"] = "Not encoded"
    incorporation_year: Literal["Not encoded"] = "Not encoded"
    company_type: Literal["Not encoded"] = "Not encoded"
    industry_code: Literal["Not encoded"] = "Not encoded"


class IdentifierResult(BaseModel):
    line_number: int = Field(ge=1, description="Original line number, counting blank lines.")
    original_input: str
    normalized_input: str
    identifier_type: IdentifierType = Field(description="Candidate format, even for malformed entries.")
    entity_type: Literal["Company", "LLP", "Unknown"]
    is_valid: bool = Field(description="Structural validity only. Never confirms registration or activity.")
    errors: list[str] = Field(description="Individual format errors, empty for valid entries.")
    details: CINDetails | LLPDetails | None = Field(description="Decoded CIN fields, LLP field availability, or null for invalid CINs and unknown inputs.")


class BatchResponse(BaseModel):
    total_processed: int
    valid_count: int
    invalid_count: int
    results: list[IdentifierResult] = Field(description="One result per non-empty line in submission order.")
