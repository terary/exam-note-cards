export interface DatabaseInfo {
  databaseId: string;
  databaseName: string;
  questionCount: number;
  unansweredCount: number;
  badCount: number;
}

export interface ThaiSoundexCodes {
  udom83?: string | null;
  lk82?: string | null;
  metasound?: string | null;
}

export interface ThaiSoundexSyllable {
  text: string;
  soundex?: ThaiSoundexCodes;
}

export interface ThaiWordBreakdown {
  word: string;
  /** English gloss for a difficulty-deck column. Parser output does not set this. */
  gloss?: string;
  error?: string;
  syllables?: { ssg?: string[]; tltk?: string[] };
  soundexSyllables?: ThaiSoundexSyllable[];
  ipa?: string | null;
  ipaSyllables?: string[] | null;
  ipaSkipped?: string;
  pronunciate?: string[] | null;
  pronunciateSkipped?: string;
  romanize?: {
    royin?: string | null;
    ssg?: string[] | null;
    w2p?: string[] | null;
  };
  romanizeSkipped?: string;
  romanizeW2pSkipped?: string;
  soundexSource?: string;
  soundex?: ThaiSoundexCodes;
}

export interface ThaiPracticeNote {
  kind: "word" | "particle";
  gloss: string;
  examples: string[];
}

export interface ThaiPhraseBreakdown {
  text: string;
  segmenter: string;
  words: ThaiWordBreakdown[];
  meaning?: string;
  practice?: ThaiPracticeNote;
}

export interface RecordedHeardSyllable {
  text?: string;
  romanization?: string;
  soundex?: ThaiSoundexCodes;
}

export interface RecordedHeardWord {
  word: string;
  syllables?: RecordedHeardSyllable[];
}

export interface RecordedSoundbiteAnalysis {
  transcript: string;
  words: RecordedHeardWord[];
  breakdown: ThaiPhraseBreakdown;
}

export interface Question {
  questionId: string;
  questionText: string;
  answerText: string;
  questionAudio?: string;
  answerAudio?: string;
  questionMeaning?: string;
  answerMeaning?: string;
  wordBreakdown?: ThaiPhraseBreakdown;
  answerBreakdown?: ThaiPhraseBreakdown;
  usageNote?: string;
  groupId?: string;
  tags?: string[];
  domains: string[];
  timesAsked?: number;
  averageScore?: number | null;
  lastScore?: number | null;
  bad?: boolean;
}

export interface QuestionStats {
  timesAsked: number;
  averageScore: number | null;
  lastScore: number | null;
}

export interface DatabasePayload {
  databaseName: string;
  questionsWithAnswers: Question[];
}

export interface QuizMetrics {
  questionsAsked: number;
  questionsAnswered: number;
  averageCorrectPercentage: number;
}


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
