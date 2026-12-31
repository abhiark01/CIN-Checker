export interface Search {
  id: number | null;
  cin: string;
  validation_status: "INVALID_FORMAT" | "FORMAT_VALID_UNVERIFIED" | "VERIFIED";
  validation_message: string;
  searched_at: string;
  extracted_components: {
    listing_status: string;
    industry_code: string;
    state_code: string;
    incorporation_year: number;
    company_type: string;
    registration_number: string;
  } | null;
}
