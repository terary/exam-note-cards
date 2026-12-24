import type { ThaiPhraseBreakdown, ThaiWordBreakdown } from "../types";

function joinParts(parts: string[] | null | undefined): string {
  return (parts ?? []).filter((part) => part.length > 0).join(" | ");
}

function FieldTable({
  word,
  role,
}: {
  word: ThaiWordBreakdown;
  role: "difficult" | "sister";
}) {
  const tltk = joinParts(word.syllables?.tltk) || "—";
  const royin = word.romanize?.royin?.trim() || "—";

  return (
    <table className="difficulty-fields">
      <caption>({role})</caption>
      <tbody>
        <tr>
          <th scope="row">syllables (tltk)</th>
          <td className="difficulty-spelling">{tltk}</td>
        </tr>
        <tr>
          <th scope="row">romanize (royin)</th>
          <td>{royin}</td>
        </tr>
      </tbody>
    </table>
  );
}

function DifficultyMoreInfo({
  breakdown,
  usageNote,
}: {
  breakdown: ThaiPhraseBreakdown;
  usageNote?: string;
}) {
  const words = breakdown.words ?? [];
  if (words.length === 0) {
    return null;
  }

  return (
    <details className="more-info difficulty-more-info">
      <summary>More info</summary>
      <p className="breakdown-note">
        <span className="breakdown-label">meaning:</span>{" "}
        {words[0]?.gloss?.trim() || "—"}
      </p>
      <p className="breakdown-note breakdown-usage">
        <span className="breakdown-label">Notes:</span>{" "}
        {usageNote?.trim() || "[no notes]"}
      </p>
      <div className="difficulty-scroll">
        <table className="difficulty-columns">
          <tbody>
            <tr>
              {words.map((word, index) => (
                <td key={`${word.word}-${index}`}>
                  <FieldTable word={word} role={index === 0 ? "difficult" : "sister"} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default DifficultyMoreInfo;
