import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { getModelToken } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AppModule } from "../src/app.module";
import { ThaiPhraseBreakdown } from "../src/interfaces";
import {
  THAI_CONVERSATIONS_ID,
  THAI_PHRASES_ID,
  THAI_PRONUNCIATION_ID,
  THAI_RECORDED_SOUNDBITES_ID,
  THAI_SOUNDBITES_ID,
} from "../src/thai-cards.service";
import { Database, DatabaseDocument } from "../src/schemas/database.schema";

const PARSER_URL = "http://localhost:3000/POC/thai-parser/phrase";

function thaiLine(answerText: string): string {
  const line = answerText
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .find((part) => part.length > 0);
  return line ?? "";
}

async function parsePhrase(text: string): Promise<ThaiPhraseBreakdown> {
  const response = await fetch(PARSER_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`parser ${response.status}: ${body.slice(0, 300)}`);
  }
  const payload = JSON.parse(body) as ThaiPhraseBreakdown;
  if (!payload || !Array.isArray(payload.words)) {
    throw new Error("parser response has no words");
  }
  return payload;
}

async function main(): Promise<void> {
  const logger = new Logger("FillWordBreakdowns");
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ["error", "warn", "log"],
  });
  try {
    const databases = app.get<Model<DatabaseDocument>>(
      getModelToken(Database.name)
    );
    const decks = [
      { id: THAI_SOUNDBITES_ID, kind: "answer" as const },
      { id: THAI_RECORDED_SOUNDBITES_ID, kind: "answer" as const },
      { id: THAI_PRONUNCIATION_ID, kind: "answer" as const },
      { id: THAI_PHRASES_ID, kind: "phrase" as const },
      { id: THAI_CONVERSATIONS_ID, kind: "conversation" as const },
    ];
    const requested = process.argv.slice(2).filter((arg) => arg.startsWith("database-"));
    const selected = requested.length
      ? decks.filter((deck) => requested.includes(deck.id))
      : decks;
    let updated = 0;
    let skipped = 0;
    const failures: string[] = [];
    for (const deckInfo of selected) {
      const databaseId = deckInfo.id;
      const deck = await databases.findOne({ databaseId }).exec();
      if (!deck) {
        failures.push(`${databaseId} was not found`);
        continue;
      }
      for (const question of deck.questionsWithAnswers ?? []) {
        if (deckInfo.kind === "answer" && !question.questionAudio) {
          skipped += 1;
          continue;
        }
        try {
          if (deckInfo.kind === "conversation") {
            const prompt = thaiLine(question.questionText || "");
            const reply = thaiLine(question.answerText || "");
            if (!prompt || !reply) {
              failures.push(`${question.questionId}: conversation needs two Thai lines`);
              continue;
            }
            const wordBreakdown = await parsePhrase(prompt);
            const answerBreakdown = await parsePhrase(reply);
            wordBreakdown.meaning =
              question.questionMeaning || question.wordBreakdown?.meaning;
            answerBreakdown.meaning =
              question.answerMeaning || question.answerBreakdown?.meaning;
            await databases.updateOne(
              { databaseId },
              {
                $set: {
                  "questionsWithAnswers.$[q].wordBreakdown": wordBreakdown,
                  "questionsWithAnswers.$[q].answerBreakdown": answerBreakdown,
                },
              },
              { arrayFilters: [{ "q.questionId": question.questionId }] }
            );
            updated += 1;
            logger.log(
              `${databaseId} ${question.questionId}: prompt ${wordBreakdown.words.length} word(s), reply ${answerBreakdown.words.length} word(s)`
            );
            continue;
          }

          const text = thaiLine(question.answerText || "");
          if (!text) {
            failures.push(`${question.questionId}: no Thai line`);
            continue;
          }
          const wordBreakdown = await parsePhrase(text);
          const practice = question.wordBreakdown?.practice;
          if (practice) {
            wordBreakdown.practice = practice;
          }
          await databases.updateOne(
            { databaseId },
            { $set: { "questionsWithAnswers.$[q].wordBreakdown": wordBreakdown } },
            { arrayFilters: [{ "q.questionId": question.questionId }] }
          );
          const syllables = wordBreakdown.words.reduce(
            (count, word) => count + (word.soundexSyllables?.length ?? 0),
            0
          );
          updated += 1;
          logger.log(
            `${databaseId} ${question.questionId}: ${wordBreakdown.words.length} word(s), ${syllables} syllable(s)`
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          failures.push(`${question.questionId}: ${message}`);
        }
      }
    }

    logger.log(`Updated ${updated}. Skipped ${skipped} without audio.`);
    if (failures.length > 0) {
      for (const failure of failures) {
        logger.error(failure);
      }
      process.exitCode = 1;
    }
  } finally {
    await app.close();
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
});
