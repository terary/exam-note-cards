import { Logger, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { ServeStaticModule } from "@nestjs/serve-static";
import { lookup } from "dns/promises";
import { join } from "path";

const LOCAL_MONGO_URI = "mongodb://localhost:37017/exam_note_cards";
const mongoUriLogger = new Logger("MongoUri");

/** `mongodb` is the Compose service name and only resolves inside that network. */
async function resolveMongoUri(uri: string | undefined): Promise<string> {
  const configured = uri?.trim() || LOCAL_MONGO_URI;
  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    return configured;
  }
  if (parsed.hostname !== "mongodb") {
    return configured;
  }
  try {
    await lookup(parsed.hostname);
    return configured;
  } catch {
    parsed.hostname = "127.0.0.1";
    parsed.port = "37017";
    const localUri = parsed.toString();
    mongoUriLogger.warn(
      `Host "mongodb" is not reachable from this machine; using ${localUri}`,
    );
    return localUri;
  }
}

const envPath = join(process.cwd(), ".env");
import { QuestionsAndAnswersController } from "./questions-and-answers.controller";
import { AnswersController } from "./answers.controller";
import { QuestionsService } from "./questions.service";
import { AnswerSessionsService } from "./answer-sessions.service";
import { WriteupsController } from "./writeups.controller";
import { QuestionStatsService } from "./question-stats.service";
import { QuestionManagerService } from "./question-manager.service";
import { QuestionManagerController } from "./question-manager.controller";
import { ReadProgressController } from "./read-progress.controller";
import { ThaiCardsController } from "./thai-cards.controller";
import { ThaiCardsService } from "./thai-cards.service";
import { AuthModule } from "./auth/auth.module";
import {
  Database,
  DatabaseSchema,
} from "./schemas/database.schema";
import {
  AnswerSession,
  AnswerSessionSchema,
} from "./schemas/answer-session.schema";
import {
  ReadProgress,
  ReadProgressSchema,
} from "./schemas/read-progress.schema";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envPath,
    }),
    AuthModule,
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: await resolveMongoUri(configService.get<string>("MONGODB_URI")),
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: Database.name, schema: DatabaseSchema },
      { name: AnswerSession.name, schema: AnswerSessionSchema },
      { name: ReadProgress.name, schema: ReadProgressSchema },
    ]),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, "..", "client", "dist"),
    }),
  ],
  controllers: [
    QuestionsAndAnswersController,
    AnswersController,
    WriteupsController,
    QuestionManagerController,
    ReadProgressController,
    ThaiCardsController,
  ],
  providers: [
    QuestionsService,
    QuestionStatsService,
    AnswerSessionsService,
    QuestionManagerService,
    ThaiCardsService,
  ],
})
export class AppModule {}
