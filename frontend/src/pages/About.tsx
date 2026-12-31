import Guide from "../components/cin/Guide";

export default function About() {
  return (
    <>
      <div>
        <h1>About CIN Checker</h1>
        <p>
          A Corporate Identification Number (CIN) is a 21-character identifier
          assigned by the Registrar of Companies in India. A Limited Liability
          Partnership Identification Number (LLPIN) commonly uses three letters,
          a hyphen and four digits. This format does not encode a state, year,
          listing status, company type or industry code.
        </p>
      </div>
      <Guide />
      <section className="panel p-6">
        <h2>What a valid format means</h2>
        <p>
          This tool checks CINs and common-format LLPINs. It reads information
          encoded in the identifier without querying Ministry of Corporate
          Affairs (MCA) records. It does not verify registration, current status,
          incorporation records, National Industrial Classification (NIC) codes
          or Registrar of Companies (ROC) registration details.
        </p>
        <p>
          The checker removes whitespace and converts lowercase letters to
          uppercase before validation. A recognized code can have a historical
          or uncertain description. Notes beside the affected fields explain
          these limits without changing the format result.
        </p>
        <p>
          The public demo processes quick CIN searches and bulk checks without
          saving them to search history, including entries with invalid formats.
        </p>
      </section>
    </>
  );
}
