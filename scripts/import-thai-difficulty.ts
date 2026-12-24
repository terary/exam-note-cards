import { existsSync } from "fs";
import { join } from "path";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { getModelToken } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { v4 as uuid } from "uuid";
import { AppModule } from "../src/app.module";
import { ThaiPhraseBreakdown, ThaiWordBreakdown } from "../src/interfaces";
import {
  THAI_DIFFICULTY_ID,
  THAI_DIFFICULTY_NAME,
} from "../src/thai-cards.service";
import { Database, DatabaseDocument } from "../src/schemas/database.schema";
import { Question } from "../src/schemas/question.schema";

const AUDIO_DIR = join(process.cwd(), "media", "Thai-difficulty");
const PARSER_URL = "http://127.0.0.1:3000/POC/thai-parser/phrase";

type Column = { thai: string; meaning: string };

const CARDS: Array<{
  file: string;
  meaning: string;
  note: string;
  words: Column[];
}> = [
  {
    file: "kap.mp3",
    meaning: "with",
    note: "kap · low · difficult กับ · sister ขับ",
    words: [
      { thai: "กับ", meaning: "with" },
      { thai: "ขับ", meaning: "drive" },
    ],
  },
  {
    file: "duem.mp3",
    meaning: "drink",
    note: "duem · low · difficult ดื่ม · sister มือ, มื้อ",
    words: [
      { thai: "ดื่ม", meaning: "drink" },
      { thai: "มือ", meaning: "hand" },
      { thai: "มื้อ", meaning: "a meal" },
    ],
  },
  {
    file: "chut.mp3",
    meaning: "point, dot",
    note: "chut · low · difficult จุด · sister ฉุด",
    words: [
      { thai: "จุด", meaning: "point, dot" },
      { thai: "ฉุด", meaning: "yank" },
    ],
  },
  {
    file: "lae.mp3",
    meaning: "and",
    note: "lae · high · difficult และ · sister แม่, แม้",
    words: [
      { thai: "และ", meaning: "and" },
      { thai: "แม่", meaning: "mother" },
      { thai: "แม้", meaning: "even though" },
    ],
  },
  {
    file: "tae.mp3",
    meaning: "but",
    note: "tae · low · difficult แต่ · sister แม่, แม้",
    words: [
      { thai: "แต่", meaning: "but" },
      { thai: "แม่", meaning: "mother" },
      { thai: "แม้", meaning: "even though" },
    ],
  },
  {
    file: "khon.mp3",
    meaning: "person",
    note: "khon · mid · difficult คน · sister โคน, ขน",
    words: [
      { thai: "คน", meaning: "person" },
      { thai: "โคน", meaning: "base, stalk" },
      { thai: "ขน", meaning: "hair" },
    ],
  },
  {
    file: "to.mp3",
    meaning: "big",
    note: "to · mid · difficult โต · sister โท",
    words: [
      { thai: "โต", meaning: "big" },
      { thai: "โท", meaning: "the name of the second tone mark" },
    ],
  },
  {
    file: "muea.mp3",
    meaning: "when",
    note: "muea · falling · difficult เมื่อ · sister เสือ, เสื้อ",
    words: [
      { thai: "เมื่อ", meaning: "when" },
      { thai: "เสือ", meaning: "tiger" },
      { thai: "เสื้อ", meaning: "shirt" },
    ],
  },
];

async function parseWord(thai: string): Promise<{ segmenter: string; word: ThaiWordBreakdown }> {
  const response = await fetch(PARSER_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: thai }),
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`parser ${response.status} for ${thai}: ${body.slice(0, 300)}`);
  }
  const payload = JSON.parse(body) as ThaiPhraseBreakdown;
  const match =
    payload.words?.find((word) => word.word === thai) ?? payload.words?.[0];
  if (!match?.word) {
    throw new Error(`parser returned no word for ${thai}`);
  }
  return { segmenter: payload.segmenter || "newmm", word: match };
}

async function main(): Promise<void> {
  const logger = new Logger("ThaiDifficulty");
  for (const card of CARDS) {
    const audioPath = join(AUDIO_DIR, card.file);
    if (!existsSync(audioPath)) {
      throw new Error(`Missing clip: ${audioPath}`);
    }
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ["error", "warn", "log"],
  });
  try {
    const databases = app.get<Model<DatabaseDocument>>(
      getModelToken(Database.name)
    );
    let deck = await databases.findOne({ databaseId: THAI_DIFFICULTY_ID }).exec();
    const existingByAudio = new Map(
      (deck?.questionsWithAnswers ?? []).map((question) => [
        question.questionAudio,
        question,
      ])
    );
    const questions: Question[] = [];
    for (const card of CARDS) {
      const questionAudio = `/thai-difficulty/${card.file}`;
      const previous = existingByAudio.get(questionAudio);
      const parsed: Array<{ segmenter: string; word: ThaiWordBreakdown }> = [];
      for (const column of card.words) {
        parsed.push(await parseWord(column.thai));
      }
      const pair = card.words.map((column) => column.thai).join(", ");
      questions.push({
        questionId: previous?.questionId ?? uuid(),
        questionText: "What was said?",
        answerText: `${pair}\n\n${card.meaning}`,
        questionAudio,
        usageNote: card.note,
        wordBreakdown: {
          text: pair,
          segmenter: parsed[0]?.segmenter ?? "newmm",
          words: parsed.map((entry, index) => ({
            ...entry.word,
            gloss: card.words[index].meaning,
          })),
        },
        tags: ["thai", "soundbite", "difficulty"],
        domains: ["thai"],
        timesAsked: previous?.timesAsked ?? 0,
        averageScore: previous?.averageScore ?? null,
        lastScore: previous?.lastScore ?? null,
        bad: previous?.bad ?? false,
      });
    }

    if (!deck) {
      deck = await databases.create({
        databaseId: THAI_DIFFICULTY_ID,
        databaseName: THAI_DIFFICULTY_NAME,
        questionsWithAnswers: questions,
      });
    } else {
      deck.databaseName = THAI_DIFFICULTY_NAME;
      deck.questionsWithAnswers = questions as never[];
      deck.markModified("questionsWithAnswers");
      await deck.save();
    }
    logger.log(
      `${THAI_DIFFICULTY_NAME} has ${deck.questionsWithAnswers.length} cards.`
    );
  } finally {
    await app.close();
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
});
