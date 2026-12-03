import { Question } from "./interfaces";

export interface DeckListItem {
  questionId: string;
  thai: string;
  english: string;
  note?: string;
  hasAudio: boolean;
  timesAsked: number;
  averageScore: number | null;
  lastScore: number | null;
  bad: boolean;
}

export interface DeckListSummary {
  total: number;
  practiced: number;
  neverPracticed: number;
  bad: number;
  totalAttempts: number;
  averageScore: number | null;
}

export interface DeckList {
  databaseId: string;
  databaseName: string;
  summary: DeckListSummary;
  items: DeckListItem[];
}

/** Paragraphs of a card's answer text, split on blank lines. */
function paragraphs(text: string | undefined): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function phraseEnglish(questionText: string): string {
  const match = questionText.match(/How to say in Thai "([^"]*)"/);
  return match?.[1]?.trim() ?? "";
}

function describe(
  databaseId: string,
  question: Question
): { thai: string; english: string } {
  const answer = paragraphs(question.answerText);
  const meaning = question.wordBreakdown?.meaning?.trim() ?? "";

  switch (databaseId) {
    case "database-thai-phrases":
      return {
        thai: answer[0] ?? "",
        english: phraseEnglish(question.questionText) || meaning,
      };
    case "database-thai-conversations":
      return {
        thai: paragraphs(question.questionText)[0] ?? "",
        english: question.questionMeaning?.trim() || meaning,
      };
    case "database-thai-recorded-soundbites":
      return { thai: answer[0] ?? "", english: meaning || answer[1] || "" };
    case "database-thai-pronunciation":
      return {
        thai: answer[0] ?? "",
        english:
          answer[1] || question.wordBreakdown?.practice?.gloss?.trim() || meaning,
      };
    default:
      // Sound bites and anything else: "thai\n\nenglish" in the answer.
      return { thai: answer[0] ?? "", english: answer[1] || meaning };
  }
}

export function toDeckListItem(
  databaseId: string,
  question: Question
): DeckListItem {
  const { thai, english } = describe(databaseId, question);
  const timesAsked = question.timesAsked ?? 0;
  const score = question.lastScore ?? question.averageScore ?? null;
  const note = question.usageNote?.trim();
  return {
    questionId: question.questionId,
    thai,
    english,
    ...(note ? { note } : {}),
    hasAudio: Boolean(question.questionAudio),
    timesAsked,
    averageScore: question.averageScore ?? null,
    lastScore: question.lastScore ?? null,
    bad: question.bad === true || (score !== null && score < 0),
  };
}

export function summarizeDeckList(items: DeckListItem[]): DeckListSummary {
  const practiced = items.filter((item) => item.timesAsked > 0);
  const scored = practiced.filter(
    (item) => item.averageScore !== null && !item.bad
  );
  const averageScore = scored.length
    ? Math.round(
        (scored.reduce((sum, item) => sum + (item.averageScore ?? 0), 0) /
          scored.length) *
          10
      ) / 10
    : null;
  return {
    total: items.length,
    practiced: practiced.length,
    neverPracticed: items.length - practiced.length,
    bad: items.filter((item) => item.bad).length,
    totalAttempts: items.reduce((sum, item) => sum + item.timesAsked, 0),
    averageScore,
  };
}
