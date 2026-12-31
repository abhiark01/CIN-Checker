const fields = [
  ["1", "Listing status", "L for listed or U for unlisted"],
  ["2–6", "Industry code", "Five digits from the CIN. NIC classification is unchecked."],
  ["7–8", "Registration jurisdiction", "Two letters for a state, union territory or registration jurisdiction"],
  ["9–12", "Incorporation year", "Four digits checked for a plausible year. The actual date is unverified."],
  ["13–15", "Company type / ownership", "Three letters, such as PTC for private limited"],
  ["16–21", "Registration number", "Six digits, including leading zeros. No ROC record lookup."],
];
export default function Guide() {
  return (
    <section className="panel guide">
      <div className="title">
        <h2>Understanding the 21 characters</h2>
      </div>
      {fields.map(([pos, name, description]) => (
        <div className="field" key={pos}>
          <span>{pos}</span>
          <strong>{name}</strong>
          <p>{description}</p>
        </div>
      ))}
    </section>
  );
}
