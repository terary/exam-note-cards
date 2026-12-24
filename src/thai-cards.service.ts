import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { createHash } from "crypto";
import { existsSync } from "fs";
import { mkdir, readFile, writeFile } from "fs/promises";
import { basename, join } from "path";
import { v4 as uuid } from "uuid";
import { Database, DatabaseDocument } from "./schemas/database.schema";
import { Question, ThaiPhraseBreakdown, ThaiSoundexCodes } from "./interfaces";

export const THAI_PHRASES_ID = "database-thai-phrases";
export const THAI_SOUNDBITES_ID = "database-thai-soundbites";
export const THAI_DIFFICULTY_ID = "database-thai-difficulty";
export const THAI_DIFFICULTY_NAME = "Thai Difficulty";
export const THAI_CONVERSATIONS_ID = "database-thai-conversations";
export const THAI_PRONUNCIATION_ID = "database-thai-pronunciation";
export const THAI_RECORDED_SOUNDBITES_ID = "database-thai-recorded-soundbites";

const DEFAULT_SOUNDEX_URL = "http://127.0.0.1:3000/POC/heard-soundex";
const DEFAULT_PARSER_URL = "http://127.0.0.1:3000/POC/thai-parser/phrase";
const TRANSLATE_URL = "https://translation.googleapis.com/language/translate/v2";
const TRANSLATE_KEY_FILE =
  "/Users/tmac/restored-backup/tmc/projects/gabby-soundex-comparator/PoCs/text-translation/api-key";

const AUDIO_DIR = join(process.cwd(), "media", "thai");
const DIFFICULTY_DIR = join(process.cwd(), "media", "Thai-difficulty");
const AUDIO_NAME = /^[a-f0-9]{64}\.(m4a|webm)$/;
const DIFFICULTY_NAME = /^[a-z]+\.mp3$/;
const BUNDLE_AUDIO = /^[a-z0-9]+(?:-[a-z0-9]+)*\.m4a$/;

interface BundleItem {
  english?: string;
  thai?: string;
  audio?: string;
  prompt?: string;
  promptThai?: string;
  promptAudio?: string;
  reply?: string;
  replyThai?: string;
  replyAudio?: string;
}
const M4A_BRANDS = new Set(["M4A ", "M4B ", "mp42", "mp41", "isom"]);

export interface AudioUpload {
  buffer: Buffer;
  originalname?: string;
  mimetype?: string;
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

@Injectable()
export class ThaiCardsService {
  private readonly logger = new Logger(ThaiCardsService.name);

  constructor(
    @InjectModel(Database.name) private databaseModel: Model<DatabaseDocument>,
    private readonly configService: ConfigService
  ) {}

  async createPhrase(input: {
    english: string;
    thai: string;
    phonetic?: string;
    romanization?: string;
  }): Promise<Question[]> {
    const english = cleanLine(input.english);
    const thai = cleanLine(input.thai);
    const phonetic = cleanLine(input.phonetic);
    const romanization = cleanLine(input.romanization);

    if (!english) {
      throw new BadRequestException("English is required");
    }
    if (!thai) {
      throw new BadRequestException("Thai script is required");
    }

    const questionText = phonetic
      ? `How to say in Thai "${english}"\n\n(${phonetic})`
      : `How to say in Thai "${english}"`;
    const answerLines = [thai];
    if (romanization) answerLines.push(romanization);

    const phrase: Question = {
      questionId: uuid(),
      questionText,
      answerText: answerLines.join("\n\n"),
      tags: ["thai", "en-to-th"],
      domains: ["thai"],
      timesAsked: 0,
      averageScore: null,
      lastScore: null,
      bad: false,
    };

    await this.addQuestions(THAI_PHRASES_ID, "Thai Phrases", [phrase]);
    this.logger.log(
      `Added phrase '${phrase.questionId}' to '${THAI_PHRASES_ID}' for "${english}"`
    );
    return [phrase];
  }

  async createSoundbite(
    file: AudioUpload | undefined,
    input: { thai: string; englishGloss?: string }
  ): Promise<Question> {
    const thai = cleanLine(input.thai);
    const englishGloss = cleanLine(input.englishGloss);
    if (!thai) {
      throw new BadRequestException("Thai script is required");
    }

    const questionAudio = await this.saveAudio(file);
    const question: Question = {
      questionId: uuid(),
      questionText: "What was said?",
      answerText: englishGloss ? `${thai}\n\n${englishGloss}` : thai,
      questionAudio,
      tags: ["thai", "soundbite"],
      domains: ["thai"],
      timesAsked: 0,
      averageScore: null,
      lastScore: null,
      bad: false,
    };

    await this.addQuestions(THAI_SOUNDBITES_ID, "Thai Sound Bites", [question]);
    this.logger.log(
      `Added sound bite '${question.questionId}' at ${questionAudio}`
    );
    return question;
  }

  async heardSoundex(file: AudioUpload | undefined): Promise<{
    transcript: string;
    words: RecordedHeardWord[];
    message?: string;
  }> {
    const buffer = assertWebm(file);
    return postHeardSoundex(buffer, this.soundexUrl());
  }

  async analyzeRecording(
    file: AudioUpload | undefined
  ): Promise<RecordedSoundbiteAnalysis> {
    const buffer = assertWebm(file);
    const heard = await postHeardSoundex(buffer, this.soundexUrl());
    const transcript = heard.transcript.trim();
    if (!transcript) {
      throw new BadRequestException(heard.message || "No speech recognized.");
    }
    const breakdown = await parsePhrase(transcript, this.parserUrl());
    breakdown.meaning = await this.translateToEnglish(transcript);
    return { transcript, words: heard.words, breakdown };
  }

  async createRecordedSoundbite(
    file: AudioUpload | undefined,
    notes?: string
  ): Promise<Question> {
    const usageNote = cleanNote(notes);
    const analysis = await this.analyzeRecording(file);
    const questionAudio = await this.saveWebm(assertWebm(file));
    const question: Question = {
      questionId: uuid(),
      questionText: "What was said?",
      answerText: analysis.transcript,
      questionAudio,
      wordBreakdown: analysis.breakdown,
      ...(usageNote ? { usageNote } : {}),
      tags: ["thai", "recorded-soundbite"],
      domains: ["thai"],
      timesAsked: 0,
      averageScore: null,
      lastScore: null,
      bad: false,
    };
    await this.addQuestions(
      THAI_RECORDED_SOUNDBITES_ID,
      "Recorded Soundbites",
      [question]
    );
    this.logger.log(
      `Added recorded sound bite '${question.questionId}' at ${questionAudio}`
    );
    return question;
  }

  async createConversation(
    promptFile: AudioUpload | undefined,
    replyFile: AudioUpload | undefined,
    input: { prompt: string; reply: string }
  ): Promise<Question> {
    const prompt = cleanLine(input.prompt);
    const reply = cleanLine(input.reply);
    if (!prompt) {
      throw new BadRequestException("Prompt Thai is required");
    }
    if (!reply) {
      throw new BadRequestException("Reply Thai is required");
    }

    const existing = await this.databaseModel
      .findOne({ databaseId: THAI_CONVERSATIONS_ID })
      .exec();
    if (
      conversationAlreadyPresent(existing?.questionsWithAnswers ?? [], prompt, reply)
    ) {
      throw new BadRequestException(
        "That prompt and reply are already in Thai Conversations"
      );
    }

    const questionAudio = await this.saveAudio(promptFile);
    const answerAudio = await this.saveAudio(replyFile);
    const question: Question = {
      questionId: uuid(),
      questionText: prompt,
      answerText: reply,
      questionAudio,
      answerAudio,
      tags: ["thai", "conversation"],
      domains: ["thai"],
      timesAsked: 0,
      averageScore: null,
      lastScore: null,
      bad: false,
    };

    await this.addQuestions(THAI_CONVERSATIONS_ID, "Thai Conversations", [
      question,
    ]);
    this.logger.log(
      `Added conversation '${question.questionId}' with prompt ${questionAudio} and reply ${answerAudio}`
    );
    return question;
  }

  async importBundle(bundleDir: string): Promise<{
    inserted: number;
    skipped: number;
    deck: string;
  }> {
    const parsed = await this.readBundleManifest(bundleDir);
    if (parsed.kind === "conversation") {
      const counts = await this.importConversationBundle(bundleDir, parsed.items);
      return { ...counts, deck: "Thai Conversations" };
    }
    if (parsed.kind && parsed.kind !== "phrases") {
      throw new BadRequestException(`Unknown bundle kind: ${parsed.kind}`);
    }
    const counts = await this.importSoundbiteBundle(bundleDir, parsed.items);
    return { ...counts, deck: "Thai Sound Bites" };
  }

  async importSoundbiteBundle(
    bundleDir: string,
    items?: BundleItem[]
  ): Promise<{
    inserted: number;
    skipped: number;
  }> {
    const parsedItems = items ?? (await this.readBundleManifest(bundleDir)).items;
    if (!Array.isArray(parsedItems)) {
      throw new BadRequestException("Bundle manifest must be version 1 with an items list");
    }

    const counts = { inserted: 0, skipped: 0 };
    for (const item of parsedItems) {
      const english = cleanLine(item.english);
      const thai = cleanLine(item.thai);
      const audioName = typeof item.audio === "string" ? item.audio : "";
      if (!english || !thai || !BUNDLE_AUDIO.test(audioName)) {
        throw new BadRequestException(
          "Each bundle item needs english, thai, and an .m4a file name"
        );
      }
      const audioPath = join(bundleDir, "audio", audioName);
      const result = await this.insertBundledSoundbite({
        english,
        thai,
        audioPath,
        audioName,
      });
      counts[result] += 1;
      this.logger.log(`Batch sound bite ${result}: ${english}`);
    }
    return counts;
  }

  private async importConversationBundle(
    bundleDir: string,
    items: BundleItem[]
  ): Promise<{ inserted: number; skipped: number }> {
    const counts = { inserted: 0, skipped: 0 };
    for (const item of items) {
      const prompt = cleanLine(item.promptThai);
      const reply = cleanLine(item.replyThai);
      const promptAudio = typeof item.promptAudio === "string" ? item.promptAudio : "";
      const replyAudio = typeof item.replyAudio === "string" ? item.replyAudio : "";
      if (
        !prompt ||
        !reply ||
        !BUNDLE_AUDIO.test(promptAudio) ||
        !BUNDLE_AUDIO.test(replyAudio)
      ) {
        throw new BadRequestException(
          "Each conversation needs prompt Thai, reply Thai, and two .m4a file names"
        );
      }
      const result = await this.insertBundledConversation({
        prompt,
        reply,
        questionMeaning: sideEnglish(item.prompt, prompt),
        answerMeaning: sideEnglish(item.reply, reply),
        promptPath: join(bundleDir, "audio", promptAudio),
        promptName: promptAudio,
        replyPath: join(bundleDir, "audio", replyAudio),
        replyName: replyAudio,
      });
      counts[result] += 1;
      this.logger.log(`Batch conversation ${result}: ${prompt}`);
    }
    return counts;
  }

  private async readBundleManifest(bundleDir: string): Promise<{
    kind: string;
    items: BundleItem[];
  }> {
    const manifestPath = join(bundleDir, "manifest.json");
    if (!existsSync(manifestPath)) {
      throw new BadRequestException(`Bundle manifest not found: ${manifestPath}`);
    }
    const parsed = JSON.parse(await readFile(manifestPath, "utf8")) as {
      version?: number;
      kind?: string;
      items?: BundleItem[];
    };
    if (parsed.version !== 1 || !Array.isArray(parsed.items)) {
      throw new BadRequestException("Bundle manifest must be version 1 with an items list");
    }
    return { kind: parsed.kind ?? "phrases", items: parsed.items };
  }

  async listSoundbites(): Promise<Question[]> {
    const database = await this.databaseModel
      .findOne({ databaseId: THAI_SOUNDBITES_ID })
      .exec();
    if (!database?.questionsWithAnswers) {
      return [];
    }
    return [...database.questionsWithAnswers].reverse().map((q) => toQuestion(q));
  }

  async replaceDeckAudio(
    databaseId: string,
    questionId: string,
    file: AudioUpload | undefined,
    side = "prompt"
  ): Promise<Question> {
    if (side !== "prompt" && side !== "reply") {
      throw new BadRequestException("Choose prompt or reply audio");
    }
    const database = await this.databaseModel.findOne({ databaseId }).exec();
    const question = database?.questionsWithAnswers?.find(
      (item) => item.questionId === questionId
    );
    if (!database || !question) {
      throw new NotFoundException("Card not found");
    }

    const buffer = assertWebm(file);
    const analysis =
      databaseId === THAI_RECORDED_SOUNDBITES_ID && side === "prompt"
        ? await this.analyzeRecording(file)
        : null;
    const questionAudio = await this.saveWebm(buffer);
    if (analysis) {
      question.questionAudio = questionAudio;
      question.answerText = analysis.transcript;
      question.wordBreakdown = analysis.breakdown;
    } else if (side === "reply") {
      if (databaseId !== THAI_CONVERSATIONS_ID) {
        throw new BadRequestException("Only conversations have reply audio");
      }
      question.answerAudio = questionAudio;
    } else {
      question.questionAudio = questionAudio;
    }

    database.markModified("questionsWithAnswers");
    await database.save();
    this.logger.log(
      `Replaced ${side} audio for '${questionId}' in '${databaseId}' with ${questionAudio}`
    );
    return toQuestion(question);
  }

  async replaceSoundbiteAudio(
    questionId: string,
    file: AudioUpload | undefined
  ): Promise<Question> {
    const database = await this.databaseModel
      .findOne({ databaseId: THAI_SOUNDBITES_ID })
      .exec();
    const question = database?.questionsWithAnswers?.find(
      (q) => q.questionId === questionId
    );
    if (!database || !question) {
      throw new NotFoundException("Sound bite not found");
    }

    const questionAudio = await this.saveAudio(file);
    question.questionAudio = questionAudio;
    await database.save();

    this.logger.log(
      `Replaced audio for sound bite '${questionId}' with ${questionAudio}`
    );
    return toQuestion(question);
  }

  async listConversations(): Promise<Question[]> {
    const database = await this.databaseModel
      .findOne({ databaseId: THAI_CONVERSATIONS_ID })
      .exec();
    if (!database?.questionsWithAnswers) {
      return [];
    }
    return [...database.questionsWithAnswers].reverse().map((q) => toQuestion(q));
  }

  async replaceConversationAudio(
    questionId: string,
    side: string,
    file: AudioUpload | undefined
  ): Promise<Question> {
    if (side !== "prompt" && side !== "reply") {
      throw new BadRequestException("Choose prompt or reply audio");
    }
    const database = await this.databaseModel
      .findOne({ databaseId: THAI_CONVERSATIONS_ID })
      .exec();
    const question = database?.questionsWithAnswers?.find(
      (q) => q.questionId === questionId
    );
    if (!database || !question) {
      throw new NotFoundException("Conversation not found");
    }

    const saved = await this.saveAudio(file);
    if (side === "prompt") {
      question.questionAudio = saved;
    } else {
      question.answerAudio = saved;
    }
    await database.save();

    this.logger.log(
      `Replaced ${side} audio for conversation '${questionId}' with ${saved}`
    );
    return toQuestion(question);
  }

  resolveAudioFile(filename: string): string | null {
    if (!AUDIO_NAME.test(filename)) {
      return null;
    }
    const fullPath = join(AUDIO_DIR, filename);
    return existsSync(fullPath) ? fullPath : null;
  }

  resolveDifficultyAudio(filename: string): string | null {
    if (!DIFFICULTY_NAME.test(filename) || filename !== basename(filename)) {
      return null;
    }
    const fullPath = join(DIFFICULTY_DIR, filename);
    return existsSync(fullPath) ? fullPath : null;
  }

  private async insertBundledSoundbite(input: {
    english: string;
    thai: string;
    audioPath: string;
    audioName: string;
  }): Promise<"inserted" | "skipped"> {
    const database = await this.databaseModel
      .findOne({ databaseId: THAI_SOUNDBITES_ID })
      .exec();
    const questions = database?.questionsWithAnswers ?? [];
    if (soundbiteAlreadyPresent(questions, input.english, input.thai)) {
      return "skipped";
    }
    if (!existsSync(input.audioPath)) {
      throw new BadRequestException(`Audio file not found: ${input.audioName}`);
    }

    const buffer = await readFile(input.audioPath);
    const questionAudio = await this.saveAudio({
      buffer,
      originalname: input.audioName,
      mimetype: "audio/mp4",
    });
    await this.addQuestions(THAI_SOUNDBITES_ID, "Thai Sound Bites", [
      {
        questionId: uuid(),
        questionText: "What was said?",
        answerText: `${input.thai}\n\n${input.english}`,
        questionAudio,
        tags: ["thai", "soundbite", `bundle-en:${input.english}`],
        domains: ["thai"],
        timesAsked: 0,
        averageScore: null,
        lastScore: null,
        bad: false,
      },
    ]);
    return "inserted";
  }

  private async insertBundledConversation(input: {
    prompt: string;
    reply: string;
    questionMeaning: string;
    answerMeaning: string;
    promptPath: string;
    promptName: string;
    replyPath: string;
    replyName: string;
  }): Promise<"inserted" | "skipped"> {
    const database = await this.databaseModel
      .findOne({ databaseId: THAI_CONVERSATIONS_ID })
      .exec();
    const questions = database?.questionsWithAnswers ?? [];
    if (conversationAlreadyPresent(questions, input.prompt, input.reply)) {
      return "skipped";
    }
    if (!existsSync(input.promptPath)) {
      throw new BadRequestException(`Audio file not found: ${input.promptName}`);
    }
    if (!existsSync(input.replyPath)) {
      throw new BadRequestException(`Audio file not found: ${input.replyName}`);
    }

    const promptBuffer = await readFile(input.promptPath);
    const replyBuffer = await readFile(input.replyPath);
    const questionAudio = await this.saveAudio({
      buffer: promptBuffer,
      originalname: input.promptName,
      mimetype: "audio/mp4",
    });
    const answerAudio = await this.saveAudio({
      buffer: replyBuffer,
      originalname: input.replyName,
      mimetype: "audio/mp4",
    });
    await this.addQuestions(THAI_CONVERSATIONS_ID, "Thai Conversations", [
      {
        questionId: uuid(),
        questionText: input.prompt,
        answerText: input.reply,
        questionMeaning: input.questionMeaning || undefined,
        answerMeaning: input.answerMeaning || undefined,
        questionAudio,
        answerAudio,
        tags: ["thai", "conversation"],
        domains: ["thai"],
        timesAsked: 0,
        averageScore: null,
        lastScore: null,
        bad: false,
      },
    ]);
    return "inserted";
  }

  private async saveAudio(file: AudioUpload | undefined): Promise<string> {
    if (!file?.buffer?.length) {
      throw new BadRequestException("Choose an M4A file");
    }
    const buffer = assertM4a(file);
    const hash = createHash("sha256").update(buffer).digest("hex");
    const filename = `${hash}.m4a`;
    await mkdir(AUDIO_DIR, { recursive: true });
    await writeFile(join(AUDIO_DIR, filename), buffer);
    return `/thai-audio/${filename}`;
  }

  private soundexUrl(): string {
    return this.configService.get<string>("SOUNDEX_URL")?.trim() || DEFAULT_SOUNDEX_URL;
  }

  private parserUrl(): string {
    return this.configService.get<string>("PARSER_URL")?.trim() || DEFAULT_PARSER_URL;
  }

  private async translateToEnglish(thai: string): Promise<string> {
    const key = await this.readTranslateKey();
    if (!key) {
      return "";
    }
    try {
      const response = await fetch(TRANSLATE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": key,
        },
        body: JSON.stringify({
          q: thai,
          source: "th",
          target: "en",
          format: "text",
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        data?: { translations?: Array<{ translatedText?: string }> };
      };
      if (!response.ok) {
        this.logger.warn("Google translation failed");
        return "";
      }
      const text = body.data?.translations?.[0]?.translatedText?.trim() ?? "";
      return decodeEntities(text);
    } catch {
      this.logger.warn("Google translation failed");
      return "";
    }
  }

  private async readTranslateKey(): Promise<string> {
    const configured = this.configService.get<string>("GOOGLE_TRANSLATE_KEY_FILE");
    const path = configured?.trim() || TRANSLATE_KEY_FILE;
    try {
      const key = (await readFile(path, "utf8")).trim();
      if (!key || key.startsWith("{")) {
        this.logger.warn("Translation key file is empty");
        return "";
      }
      return key;
    } catch {
      this.logger.warn("Translation key file was not found");
      return "";
    }
  }

  private async saveWebm(buffer: Buffer): Promise<string> {
    const hash = createHash("sha256").update(buffer).digest("hex");
    const filename = `${hash}.webm`;
    await mkdir(AUDIO_DIR, { recursive: true });
    await writeFile(join(AUDIO_DIR, filename), buffer);
    return `/thai-audio/${filename}`;
  }

  private async addQuestions(
    databaseId: string,
    databaseName: string,
    questions: Question[]
  ): Promise<void> {
    const existing = await this.databaseModel.findOne({ databaseId }).exec();
    if (existing) {
      if (!existing.questionsWithAnswers) {
        existing.questionsWithAnswers = [];
      }
      existing.questionsWithAnswers.push(...(questions as never[]));
      await existing.save();
      return;
    }

    try {
      await this.databaseModel.create({
        databaseId,
        databaseName,
        questionsWithAnswers: questions,
      });
    } catch (error) {
      if (!isDuplicateKey(error)) {
        throw error;
      }
      const raced = await this.databaseModel.findOne({ databaseId }).exec();
      if (!raced) {
        throw error;
      }
      raced.questionsWithAnswers.push(...(questions as never[]));
      await raced.save();
    }
  }
}

function sideEnglish(source: string | undefined, thai: string): string {
  const text = cleanLine(source);
  if (!text || text === thai) {
    return "";
  }
  const english = text.includes("|") ? cleanLine(text.split("|")[0]) : text;
  if (!english || /[\u0e00-\u0e7f]/.test(english)) {
    return "";
  }
  return english;
}

function conversationAlreadyPresent(
  questions: Question[],
  prompt: string,
  reply: string
): boolean {
  return questions.some(
    (question) =>
      cleanLine(question.questionText) === prompt &&
      cleanLine(question.answerText) === reply
  );
}

function soundbiteAlreadyPresent(
  questions: Question[],
  english: string,
  thai: string
): boolean {
  const tag = `bundle-en:${english}`;
  return questions.some((question) => {
    if (question.tags?.includes(tag)) {
      return true;
    }
    const lines = (question.answerText || "")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    return lines.includes(thai) || lines.includes(english);
  });
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function cleanLine(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }
  return value.replace(/\s+/g, " ").trim();
}

function cleanNote(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }
  const text = value.replace(/\r\n/g, "\n").trim();
  if (text.length > 4000) {
    throw new BadRequestException("Notes must be 4000 characters or fewer");
  }
  return text;
}

function assertWebm(file: AudioUpload | undefined): Buffer {
  const buffer = file?.buffer;
  const name = (file?.originalname || "").toLowerCase();
  const type = (file?.mimetype || "").toLowerCase();
  const named = name.endsWith(".webm");
  const typed = type.startsWith("audio/webm");
  const ebml =
    !!buffer &&
    buffer.length >= 4 &&
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3;
  if ((!named && !typed) || !ebml) {
    throw new BadRequestException("File must be a WebM recording");
  }
  return buffer;
}

async function postHeardSoundex(
  buffer: Buffer,
  url: string
): Promise<{
  transcript: string;
  words: RecordedHeardWord[];
  message?: string;
}> {
  let response: Response;
  try {
    const form = new FormData();
    form.append(
      "audio",
      new Blob([new Uint8Array(buffer)], { type: "audio/webm" }),
      "take.webm"
    );
    response = await fetch(url, { method: "POST", body: form });
  } catch {
    throw new ServiceUnavailableException("The soundex service is not running.");
  }
  const body = (await response.json().catch(() => ({}))) as {
    message?: string | string[];
    transcript?: string;
    words?: RecordedHeardWord[];
  };
  if (!response.ok) {
    const message = Array.isArray(body.message)
      ? body.message.join(" ")
      : body.message;
    throw new ServiceUnavailableException(
      message || "Could not read the recording."
    );
  }
  return {
    transcript: body.transcript ?? "",
    words: Array.isArray(body.words) ? body.words : [],
    message: typeof body.message === "string" ? body.message : undefined,
  };
}

async function parsePhrase(
  text: string,
  url: string
): Promise<ThaiPhraseBreakdown> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
  } catch {
    throw new ServiceUnavailableException("The phrase parser is not running.");
  }
  const body = await response.text();
  if (!response.ok) {
    throw new ServiceUnavailableException(
      `Could not break down the phrase. ${body.slice(0, 200)}`
    );
  }
  let payload: ThaiPhraseBreakdown;
  try {
    payload = JSON.parse(body) as ThaiPhraseBreakdown;
  } catch {
    throw new ServiceUnavailableException("Could not break down the phrase.");
  }
  if (!payload || !Array.isArray(payload.words)) {
    throw new ServiceUnavailableException("Could not break down the phrase.");
  }
  return payload;
}

function assertM4a(file: AudioUpload): Buffer {
  const name = (file.originalname || "").toLowerCase();
  const type = (file.mimetype || "").toLowerCase();
  const namedM4a = name.endsWith(".m4a");
  const typedM4a =
    type === "audio/mp4" ||
    type === "audio/x-m4a" ||
    type === "audio/m4a" ||
    type === "audio/aac";
  const buffer = file.buffer;
  const brand =
    buffer && buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp"
      ? buffer.toString("ascii", 8, 12)
      : "";

  if ((!namedM4a && !typedM4a) || !buffer?.length || !M4A_BRANDS.has(brand)) {
    throw new BadRequestException("File must be an M4A");
  }
  return buffer;
}

function toQuestion(q: Question): Question {
  return {
    questionId: q.questionId,
    questionText: q.questionText,
    answerText: q.answerText,
    questionAudio: q.questionAudio,
    answerAudio: q.answerAudio,
    questionMeaning: q.questionMeaning,
    answerMeaning: q.answerMeaning,
    wordBreakdown: q.wordBreakdown,
    answerBreakdown: q.answerBreakdown,
    groupId: q.groupId,
    tags: q.tags,
    domains: q.domains,
    timesAsked: q.timesAsked,
    averageScore: q.averageScore,
    lastScore: q.lastScore,
    bad: q.bad,
  };
}

function isDuplicateKey(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}
