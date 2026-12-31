from datetime import datetime
from enum import StrEnum
from string import ascii_lowercase, ascii_uppercase
from pydantic import BaseModel, ConfigDict, Field, field_validator

ASCII_UPPER = str.maketrans(ascii_lowercase, ascii_uppercase)


class Status(StrEnum):
    INVALID_FORMAT = "INVALID_FORMAT"
    FORMAT_VALID_UNVERIFIED = "FORMAT_VALID_UNVERIFIED"
    VERIFIED = "VERIFIED"  # Reserved for authoritative verification.


def normalize_identifier(raw: str) -> str:
    """Normalize one identifier, leaving non-ASCII characters visible for errors."""
    return "".join(raw.split()).translate(ASCII_UPPER)


class CheckRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    cin: str = Field(max_length=128)

    @field_validator("cin")
    @classmethod
    def normalize(cls, raw: str) -> str:
        value = normalize_identifier(raw)
        if not value or not value.isascii() or not value.isprintable():
            raise ValueError("Enter a CIN using printable English letters and digits.")
        return value


class Components(BaseModel):
    listing_status: str
    industry_code: str
    state_code: str
    incorporation_year: int
    company_type: str
    registration_number: str


class Validation(BaseModel):
    cin: str
    validation_status: Status
    validation_message: str
    extracted_components: Components | None = None


class Search(Validation):
    model_config = ConfigDict(from_attributes=True)
    id: int | None = Field(description="Null for a validation without a saved record.")
    searched_at: datetime


class History(BaseModel):
    items: list[Search]
    page: int
    page_size: int
    total: int


class Statistics(BaseModel):
    total: int
    valid: int
    invalid: int
