import type { Search } from "../../types/cin";
import { CircleCheck, CircleX } from "lucide-react";

export function CINScope() {
  return (
    <p className="hint">
      The year, five-digit industry code and six-digit registration number come
      from the CIN. This check does not confirm the incorporation date, NIC
      classification or Registrar of Companies (ROC) record.
    </p>
  );
}

export function Badge({ item }: { item: Search | { is_valid: boolean } }) {
  const invalid = "is_valid" in item
    ? !item.is_valid
    : item.validation_status === "INVALID_FORMAT";
  const Icon = invalid ? CircleX : CircleCheck;
  return (
    <span className={invalid ? "badge bad" : "badge"}>
      <Icon size={15} />
      {invalid
        ? "Invalid format"
        : "validation_status" in item && item.validation_status === "VERIFIED"
          ? "Verified"
          : "Valid format"}
    </span>
  );
}

export default function Result({ item }: { item: Search }) {
  const fields = item.extracted_components;
  return (
    <div className="result">
      <div className="flex flex-wrap gap-3 items-center">
        <strong className="break-all">{item.cin}</strong>
        <Badge item={item} />
      </div>
      <p>{item.validation_message}</p>
      {fields && (
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5">
          {Object.entries(fields).map(([key, value]) => (
            <div key={key}>
              <dt>{key.replaceAll("_", " ")}</dt>
              <dd>
                {value}
                {key === "listing_status" &&
                  (value === "L" ? " · Listed" : " · Unlisted")}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {fields && <CINScope />}
    </div>
  );
}
