import { Question } from "./interfaces";

export interface DeckListItem {
  questionId: string;
  thai: string;
  english: string;
  note?: string;
  hasAudio: boolean;
  questionAudio?: string;
  answerAudio?: string;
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
    case "database-thai-difficulty":
      return {
        thai: answer[0] ?? "",
        english: answer[1] || meaning,
      };
    case "database-thai-soundbites":
      // Sound bites: "thai\n\nenglish" in the answer.
      return { thai: answer[0] ?? "", english: answer[1] || meaning };
    default:
      if (databaseId.startsWith("database-thai-")) {
        return { thai: answer[0] ?? "", english: answer[1] || meaning };
      }
      // Exam quizzes: question on the front, official answer on the back.
      return {
        thai: (question.questionText ?? "").trim(),
        english: (question.answerText ?? "").trim(),
      };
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
    ...(question.questionAudio ? { questionAudio: question.questionAudio } : {}),
    ...(question.answerAudio ? { answerAudio: question.answerAudio } : {}),
    timesAsked,
    averageScore: question.averageScore ?? null,
    lastScore: question.lastScore ?? null,
    bad: question.bad === true || (score !== null && score < 0),
  };
}

export interface DeckListEdit {
  thai: string;
  english: string;
  note?: string;
}

function cleanText(value: unknown): string {
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}

function replaceParagraph(
  text: string,
  index: number,
  next: string
): string {
  const parts = (text ?? "").split(/\n\s*\n/);
  while (parts.length <= index) {
    parts.push("");
  }
  parts[index] = next;
  return parts
    .map((part) => part.trimEnd())
    .join("\n\n")
    .trim();
}

function phraseQuestionText(existing: string, english: string): string {
  const phonetic = existing.match(/\n\n(\([^)]+\))\s*$/);
  const head = `How to say in Thai "${english}"`;
  return phonetic ? `${head}\n\n${phonetic[1]}` : head;
}

function withNote(question: Question, note: string): void {
  if (note) {
    question.usageNote = note;
  } else {
    delete question.usageNote;
  }
}

function withBreakdownMeaning(question: Question, english: string): void {
  if (!question.wordBreakdown) {
    return;
  }
  question.wordBreakdown = {
    ...question.wordBreakdown,
    meaning: english,
    practice: question.wordBreakdown.practice
      ? { ...question.wordBreakdown.practice, gloss: english }
      : question.wordBreakdown.practice,
  };
}

/** Write list-facing Thai / English / Notes back onto the stored card. */
export function applyDeckListEdit(
  databaseId: string,
  question: Question,
  edit: DeckListEdit
): void {
  const thai = cleanText(edit.thai);
  const english = cleanText(edit.english);
  const note = cleanText(edit.note);
  if (!thai) {
    throw new Error("Thai or question text is required");
  }

  switch (databaseId) {
    case "database-thai-phrases":
      question.questionText = phraseQuestionText(question.questionText, english);
      question.answerText = replaceParagraph(question.answerText, 0, thai);
      break;
    case "database-thai-conversations":
      question.questionText = thai;
      question.questionMeaning = english || undefined;
      break;
    case "database-thai-recorded-soundbites":
      question.answerText = thai;
      break;
    case "database-thai-pronunciation":
    case "database-thai-difficulty":
    case "database-thai-soundbites":
      question.answerText = english ? `${thai}\n\n${english}` : thai;
      break;
    default:
      if (databaseId.startsWith("database-thai-")) {
        question.answerText = english ? `${thai}\n\n${english}` : thai;
      } else {
        question.questionText = thai;
        question.answerText = english;
      }
      break;
  }

  withBreakdownMeaning(question, english);
  withNote(question, note);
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
