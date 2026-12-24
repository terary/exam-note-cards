import type {
  DatabaseInfo,
  DeckList,
  DeckListItem,
  DatabasePayload,
  Question,
  QuestionStats,
  RecordedSoundbiteAnalysis,
} from "../types";

const BASE_PATH = "/questions-and-answers";

function redirectToLoginIfUnauthorized(response: Response): void {
  if (response.status === 401 && window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

function readErrorMessage(body: string): string {
  try {
    const parsed = JSON.parse(body) as { message?: unknown };
    if (typeof parsed.message === "string" && parsed.message.trim()) {
      return parsed.message;
    }
    if (Array.isArray(parsed.message)) {
      return parsed.message
        .filter((item): item is string => typeof item === "string")
        .join(" ");
    }
  } catch {
    // Keep the raw body when the server did not return JSON.
  }
  return body;
}

async function handleResponse<T>(response: Response): Promise<T> {
  redirectToLoginIfUnauthorized(response);
  if (!response.ok) {
    const message = await response.text();
    throw new Error(readErrorMessage(message) || response.statusText);
  }
  return response.json() as Promise<T>;
}

export async function fetchDatabases(): Promise<DatabaseInfo[]> {
  const response = await fetch(`${BASE_PATH}/questions/databases`);
  return handleResponse<DatabaseInfo[]>(response);
}

export async function fetchDatabase(
  databaseId: string
): Promise<DatabasePayload> {
  const response = await fetch(
    `${BASE_PATH}/questions/databases/${databaseId}`
  );
  return handleResponse<DatabasePayload>(response);
}

export async function createAnswerSession(
  databaseId: string
): Promise<{ sessionId: string }> {
  const response = await fetch(`${BASE_PATH}/answer-sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ databaseId }),
  });
  return handleResponse<{ sessionId: string }>(response);
}

export async function recordAnswer(params: {
  sessionId: string;
  databaseId: string;
  questionId: string;
  questionText: string;
  actualAnswerText: string;
  userAnswerText: string;
  userCorrectnessPercentage: number;
  answerNotes?: string;
}): Promise<void> {
  const { sessionId, ...rest } = params;
  const response = await fetch(
    `${BASE_PATH}/answer-sessions/${sessionId}/answers`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rest),
    }
  );
  await handleResponse(response);
}

// Write-up APIs
export interface WriteupListItem {
  id: string;
  filename: string;
  lastModified: string;
}

export interface WriteupPayload {
  id: string;
  filename: string;
  content: string;
  lastModified: string;
}

export interface CategorizedWriteups {
  writeups: WriteupListItem[];
  questions: WriteupListItem[];
  vocabulary: WriteupListItem[];
}

export async function fetchWriteups(): Promise<CategorizedWriteups> {
  const response = await fetch(`/write-up-notes`);
  return handleResponse<CategorizedWriteups>(response);
}

export async function fetchWriteupById(id: string): Promise<WriteupPayload> {
  const response = await fetch(`/write-up-notes/${id}`);
  return handleResponse<WriteupPayload>(response);
}

// Read progress APIs
export interface ReadProgressPayload {
  writeUpId: string;
  scrollPercent: number;
  updatedAt: string;
}

export async function fetchReadProgress(
  writeUpId: string
): Promise<ReadProgressPayload | null> {
  const response = await fetch(`/read-progress/${writeUpId}`);
  if (response.status === 404) return null;
  return handleResponse<ReadProgressPayload>(response);
}

export async function saveReadProgress(
  writeUpId: string,
  scrollPercent: number
): Promise<void> {
  const response = await fetch(`/read-progress/${writeUpId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scrollPercent }),
  });
  redirectToLoginIfUnauthorized(response);
}

export async function fetchExternalIp(): Promise<{ ip: string }> {
  const response = await fetch(`${BASE_PATH}/external-ip`);
  return handleResponse<{ ip: string }>(response);
}

// Question Manager APIs
const QUESTION_MANAGER_BASE = "/question-manager";

export async function fetchQuestionManagerDatabases(): Promise<DatabaseInfo[]> {
  const response = await fetch(`${QUESTION_MANAGER_BASE}/databases`);
  return handleResponse<DatabaseInfo[]>(response);
}

export async function fetchQuestionsInDatabase(
  databaseId: string
): Promise<Question[]> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/databases/${databaseId}/questions`
  );
  return handleResponse<Question[]>(response);
}

export async function fetchDeckList(databaseId: string): Promise<DeckList> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/databases/${databaseId}/list`
  );
  return handleResponse<DeckList>(response);
}

export async function updateDeckListItem(
  databaseId: string,
  questionId: string,
  edit: { thai: string; english: string; note?: string }
): Promise<DeckListItem> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/databases/${databaseId}/list/${questionId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit),
    }
  );
  return handleResponse<DeckListItem>(response);
}

export async function replaceDeckListAudio(
  databaseId: string,
  questionId: string,
  audio: Blob,
  side: "prompt" | "reply" = "prompt"
): Promise<DeckListItem> {
  const body = new FormData();
  body.set(
    "audio",
    new File([audio], "take.webm", { type: audio.type || "audio/webm" })
  );
  body.set("side", side);
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/databases/${databaseId}/list/${questionId}/audio`,
    {
      method: "PUT",
      body,
    }
  );
  return handleResponse<DeckListItem>(response);
}

export async function fetchQuestion(questionId: string): Promise<Question> {
  const response = await fetch(`${QUESTION_MANAGER_BASE}/questions/${questionId}`);
  return handleResponse<Question>(response);
}

export interface CreateQuestionDto {
  questionText: string;
  answerText: string;
  tags?: string[];
  domains: string[];
}

export async function createQuestion(
  databaseId: string,
  question: CreateQuestionDto
): Promise<Question> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/databases/${databaseId}/questions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(question),
    }
  );
  return handleResponse<Question>(response);
}

export interface UpdateQuestionDto {
  questionText?: string;
  answerText?: string;
  tags?: string[];
  domains?: string[];
  timesAsked?: number;
  averageScore?: number | null;
  lastScore?: number | null;
}

export async function updateQuestion(
  questionId: string,
  updates: UpdateQuestionDto
): Promise<Question> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/questions/${questionId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }
  );
  return handleResponse<Question>(response);
}

export async function deleteQuestion(questionId: string): Promise<void> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/questions/${questionId}`,
    {
      method: "DELETE",
    }
  );
  await handleResponse(response);
}

export interface QuestionStatsResponse {
  questionId: string;
  score: number;
  stats: QuestionStats;
}

export async function fetchQuestionStats(
  questionId: string
): Promise<QuestionStatsResponse> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/questions/${questionId}/stats`
  );
  return handleResponse<QuestionStatsResponse>(response);
}

export async function fetchPrioritizedQuestions(
  limit?: number
): Promise<Question[]> {
  const url = limit
    ? `${QUESTION_MANAGER_BASE}/prioritized?limit=${limit}`
    : `${QUESTION_MANAGER_BASE}/prioritized`;
  const response = await fetch(url);
  return handleResponse<Question[]>(response);
}

export async function searchQuestions(
  query: string,
  databaseId?: string
): Promise<Question[]> {
  const params = new URLSearchParams({ q: query });
  if (databaseId) {
    params.append("databaseId", databaseId);
  }
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/search?${params.toString()}`
  );
  return handleResponse<Question[]>(response);
}

export interface AnswerHistoryRecord {
  sessionId: string;
  databaseName: string;
  userAnswerText: string;
  actualAnswerText: string;
  userCorrectnessPercentage: number;
  answerNotes?: string;
  recordedAt: string;
}

export async function fetchQuestionAnswerHistory(
  questionId: string
): Promise<AnswerHistoryRecord[]> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/questions/${questionId}/answer-history`
  );
  return handleResponse<AnswerHistoryRecord[]>(response);
}

async function handleThaiResponse<T>(response: Response): Promise<T> {
  redirectToLoginIfUnauthorized(response);
  if (!response.ok) {
    const message = await response.text();
    let readable = message || response.statusText;
    try {
      const parsed = JSON.parse(message) as { message?: unknown };
      if (typeof parsed.message === "string") {
        readable = parsed.message;
      } else if (Array.isArray(parsed.message)) {
        readable = parsed.message.join(", ");
      }
    } catch {
      // Response body is already plain text.
    }
    throw new Error(readable);
  }
  return response.json() as Promise<T>;
}

export async function createThaiPhrase(input: {
  english: string;
  thai: string;
  phonetic?: string;
  romanization?: string;
}): Promise<Question[]> {
  const response = await fetch("/thai/phrases", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleThaiResponse<Question[]>(response);
}

export async function fetchThaiSoundbites(): Promise<Question[]> {
  const response = await fetch("/thai/soundbites");
  return handleThaiResponse<Question[]>(response);
}

export async function createThaiSoundbite(input: {
  thai: string;
  englishGloss?: string;
  audio: File;
}): Promise<Question> {
  const body = new FormData();
  body.set("thai", input.thai);
  if (input.englishGloss) {
    body.set("englishGloss", input.englishGloss);
  }
  body.set("audio", input.audio);
  const response = await fetch("/thai/soundbites", {
    method: "POST",
    body,
  });
  return handleThaiResponse<Question>(response);
}

function recordingFile(audio: Blob): File {
  return new File([audio], "take.webm", {
    type: audio.type || "audio/webm",
  });
}

export async function analyzeRecordedSoundbite(
  audio: Blob
): Promise<RecordedSoundbiteAnalysis> {
  const body = new FormData();
  body.set("audio", recordingFile(audio));
  const response = await fetch("/thai/recorded-soundbites/analyze", {
    method: "POST",
    body,
  });
  return handleThaiResponse<RecordedSoundbiteAnalysis>(response);
}

export async function saveRecordedSoundbite(
  audio: Blob,
  notes?: string
): Promise<Question> {
  const body = new FormData();
  body.set("audio", recordingFile(audio));
  const trimmed = notes?.trim();
  if (trimmed) {
    body.set("notes", trimmed);
  }
  const response = await fetch("/thai/recorded-soundbites", {
    method: "POST",
    body,
  });
  return handleThaiResponse<Question>(response);
}

export async function fetchThaiConversations(): Promise<Question[]> {
  const response = await fetch("/thai/conversations");
  return handleThaiResponse<Question[]>(response);
}

export async function createThaiConversation(input: {
  prompt: string;
  reply: string;
  promptAudio: File;
  replyAudio: File;
}): Promise<Question> {
  const body = new FormData();
  body.set("prompt", input.prompt);
  body.set("reply", input.reply);
  body.set("promptAudio", input.promptAudio);
  body.set("replyAudio", input.replyAudio);
  const response = await fetch("/thai/conversations", {
    method: "POST",
    body,
  });
  return handleThaiResponse<Question>(response);
}

export async function replaceThaiConversationAudio(
  questionId: string,
  side: "prompt" | "reply",
  audio: File
): Promise<Question> {
  const body = new FormData();
  body.set("side", side);
  body.set("audio", audio);
  const response = await fetch(`/thai/conversations/${questionId}/audio`, {
    method: "PUT",
    body,
  });
  return handleThaiResponse<Question>(response);
}

export async function replaceThaiSoundbiteAudio(
  questionId: string,
  audio: File
): Promise<Question> {
  const body = new FormData();
  body.set("audio", audio);
  const response = await fetch(`/thai/soundbites/${questionId}/audio`, {
    method: "PUT",
    body,
  });
  return handleThaiResponse<Question>(response);
}

export async function deleteAnswerHistoryRecord(
  questionId: string,
  sessionId: string,
  recordedAt: string
): Promise<void> {
  const response = await fetch(
    `${QUESTION_MANAGER_BASE}/questions/${questionId}/answer-history`,
    {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, recordedAt }),
    }
  );
  await handleResponse(response);
}
