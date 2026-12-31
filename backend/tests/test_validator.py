import unittest
from pydantic import ValidationError
from app.schemas.cin import CheckRequest, Status
from app.services.cin_validator import validate_cin


class ValidationTests(unittest.TestCase):
    def test_parse(self):
        value = CheckRequest(cin=" u01234 mh 2001ptc000123 ").cin
        result = validate_cin(value)
        self.assertEqual(result.validation_status, Status.FORMAT_VALID_UNVERIFIED)
        self.assertEqual(result.extracted_components.model_dump(), dict(
            listing_status="U", industry_code="01234", state_code="MH",
            incorporation_year=2001, company_type="PTC", registration_number="000123"))

    def test_fields(self):
        base = "L12345KA2000PLC123456"
        for start, replacement in [(0, "A"), (2, "-"), (3, "X"), (6, "ZZ"), (8, "9999"),
                                   (8, "0000"), (12, "XYZ"), (20, "X"), (21, "1")]:
            with self.subTest(replacement=replacement):
                result = validate_cin(base[:start] + replacement + base[start + len(replacement):])
                self.assertEqual(result.validation_status, Status.INVALID_FORMAT)
                self.assertIsNone(result.extracted_components)
                self.assertTrue(result.validation_message)

    def test_input(self):
        for value in [" ", "a" * 129, "ß", "a\x00"]:
            with self.assertRaises(ValidationError):
                CheckRequest(cin=value)
