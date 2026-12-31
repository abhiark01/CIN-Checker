import axios from "axios";
import type { Search, HistoryPage, Statistics } from "../types/cin";
import type { BatchRequest, BatchResponse } from "../types/identifiers";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
  timeout: 12000,
});
export const check = (cin: string) =>
  api.post<Search>("/cin/validate", { cin });
export const validateBatch = (body: BatchRequest) =>
  api.post<BatchResponse>("/identifiers/validate", body);
export const history = (page: number, page_size = 10) =>
  api.get<HistoryPage>("/cin/history", { params: { page, page_size } });
export const stats = () => api.get<Statistics>("/cin/statistics");
export const health = () => api.get<{ status: string }>("/health");

const sizeMessage = "This request exceeds 128 KiB. Split the list into smaller batches.";
const maxBytes = 128 * 1024;

export function batchLimitError(input: string, count: number) {
  if (count > 1000)
    return "Submit up to 1,000 identifiers at a time. Split this list into smaller batches.";
  // Include JSON escaping and UTF-8 bytes in the API's request limit.
  if (input.length > maxBytes || new TextEncoder().encode(JSON.stringify({ input })).length > maxBytes)
    return sizeMessage;
  return "";
}

export function batchErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const response = error.response;
    if (response?.status === 413) return sizeMessage;
    if (response?.status === 422) {
      const detail = response.data?.detail;
      const message = Array.isArray(detail) ? detail[0]?.msg : detail;
      return typeof message === "string"
        ? message.replace(/^Value error, /, "")
        : "Check the list and submit between 1 and 1,000 non-empty lines.";
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT")
      return "Validation timed out. Your input is still here. Please try again.";
    if (!response || response.status === 503)
      return "The validation service is unavailable. Check your connection and try again.";
  }
  return "The server could not complete validation. Please try again later.";
}

export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 422)
      return "Enter a CIN using English letters and digits (up to 128 characters).";
    if (error.response?.status === 503)
      return "Database unavailable. Try again later.";
  }
  return "Could not reach CIN Checker. Check the API connection and try again.";
}
