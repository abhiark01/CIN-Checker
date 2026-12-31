export interface BatchRequest {
  input: string;
}

export interface CINDetails {
  listing_status: "Listed" | "Unlisted";
  state: string;
  incorporation_year: number;
  company_type: string;
  industry_code: string;
  registration_number: string;
  state_code?: string | null;
  state_note?: string | null;
  company_type_code?: string | null;
  company_type_note?: string | null;
}

export interface LLPDetails {
  listing_status: "Not encoded";
  state: "Not encoded";
  incorporation_year: "Not encoded";
  company_type: "Not encoded";
  industry_code: "Not encoded";
}

export interface IdentifierResult {
  line_number: number;
  original_input: string;
  normalized_input: string;
  identifier_type: "CIN" | "LLPIN" | "Unknown";
  entity_type: "Company" | "LLP" | "Unknown";
  is_valid: boolean;
  errors: string[];
  details: CINDetails | LLPDetails | null;
}

export interface BatchResponse {
  total_processed: number;
  valid_count: number;
  invalid_count: number;
  results: IdentifierResult[];
}
