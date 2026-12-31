export interface Search {
  id: number;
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
export interface HistoryPage {
  items: Search[];
  page: number;
  page_size: number;
  total: number;
}
export interface Statistics {
  total: number;
  valid: number;
  invalid: number;
}
