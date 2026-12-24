import {
  Body,
  Controller,
  Get,
  Logger,
  Param,
  Post,
  Put,
  Res,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FileFieldsInterceptor, FileInterceptor } from "@nestjs/platform-express";
import { Response } from "express";
import { Question } from "./interfaces";
import {
  AudioUpload,
  RecordedSoundbiteAnalysis,
  ThaiCardsService,
} from "./thai-cards.service";

const audioUpload = FileInterceptor("audio", {
  limits: { fileSize: 25 * 1024 * 1024 },
});

const conversationUpload = FileFieldsInterceptor(
  [
    { name: "promptAudio", maxCount: 1 },
    { name: "replyAudio", maxCount: 1 },
  ],
  { limits: { fileSize: 25 * 1024 * 1024 } }
);

@Controller()
export class ThaiCardsController {
  private readonly logger = new Logger(ThaiCardsController.name);

  constructor(private readonly thaiCardsService: ThaiCardsService) {}

  @Post("thai/phrases")
  createPhrase(
    @Body()
    body: {
      english?: string;
      thai?: string;
      phonetic?: string;
      romanization?: string;
    }
  ): Promise<Question[]> {
    this.logger.log("POST /thai/phrases - Creating a phrase pair");
    return this.thaiCardsService.createPhrase({
      english: body?.english ?? "",
      thai: body?.thai ?? "",
      phonetic: body?.phonetic,
      romanization: body?.romanization,
    });
  }

  @Get("thai/soundbites")
  listSoundbites(): Promise<Question[]> {
    return this.thaiCardsService.listSoundbites();
  }

  @Post("thai/soundbites")
  @UseInterceptors(audioUpload)
  createSoundbite(
    @UploadedFile() file: AudioUpload,
    @Body() body: { thai?: string; englishGloss?: string }
  ): Promise<Question> {
    this.logger.log("POST /thai/soundbites - Creating a sound bite");
    return this.thaiCardsService.createSoundbite(file, {
      thai: body?.thai ?? "",
      englishGloss: body?.englishGloss,
    });
  }

  @Put("thai/soundbites/:questionId/audio")
  @UseInterceptors(audioUpload)
  replaceSoundbiteAudio(
    @Param("questionId") questionId: string,
    @UploadedFile() file: AudioUpload
  ): Promise<Question> {
    this.logger.log(
      `PUT /thai/soundbites/${questionId}/audio - Replacing sound bite audio`
    );
    return this.thaiCardsService.replaceSoundbiteAudio(questionId, file);
  }

  @Post("thai/heard-soundex")
  @UseInterceptors(audioUpload)
  heardSoundex(@UploadedFile() file: AudioUpload): Promise<{
    transcript: string;
    words: { word: string; syllables?: { text?: string }[] }[];
    message?: string;
  }> {
    this.logger.log("POST /thai/heard-soundex - Reading a recording");
    return this.thaiCardsService.heardSoundex(file);
  }

  @Post("thai/recorded-soundbites/analyze")
  @UseInterceptors(audioUpload)
  analyzeRecordedSoundbite(
    @UploadedFile() file: AudioUpload
  ): Promise<RecordedSoundbiteAnalysis> {
    this.logger.log(
      "POST /thai/recorded-soundbites/analyze - Reading a recording"
    );
    return this.thaiCardsService.analyzeRecording(file);
  }

  @Post("thai/recorded-soundbites")
  @UseInterceptors(audioUpload)
  createRecordedSoundbite(
    @UploadedFile() file: AudioUpload,
    @Body() body: { notes?: string }
  ): Promise<Question> {
    this.logger.log(
      "POST /thai/recorded-soundbites - Saving a recorded sound bite"
    );
    return this.thaiCardsService.createRecordedSoundbite(file, body?.notes);
  }

  @Get("thai/conversations")
  listConversations(): Promise<Question[]> {
    return this.thaiCardsService.listConversations();
  }

  @Post("thai/conversations")
  @UseInterceptors(conversationUpload)
  createConversation(
    @UploadedFiles()
    files: { promptAudio?: AudioUpload[]; replyAudio?: AudioUpload[] },
    @Body() body: { prompt?: string; reply?: string }
  ): Promise<Question> {
    this.logger.log("POST /thai/conversations - Creating a conversation pair");
    return this.thaiCardsService.createConversation(
      files?.promptAudio?.[0],
      files?.replyAudio?.[0],
      {
        prompt: body?.prompt ?? "",
        reply: body?.reply ?? "",
      }
    );
  }

  @Put("thai/conversations/:questionId/audio")
  @UseInterceptors(audioUpload)
  replaceConversationAudio(
    @Param("questionId") questionId: string,
    @UploadedFile() file: AudioUpload,
    @Body() body: { side?: string }
  ): Promise<Question> {
    this.logger.log(
      `PUT /thai/conversations/${questionId}/audio - Replacing conversation audio`
    );
    return this.thaiCardsService.replaceConversationAudio(
      questionId,
      body?.side ?? "",
      file
    );
  }

  @Get("thai-difficulty/:filename")
  serveDifficultyAudio(
    @Param("filename") filename: string,
    @Res() res: Response
  ): void {
    const fullPath = this.thaiCardsService.resolveDifficultyAudio(filename);
    if (!fullPath) {
      res.status(404).type("text/plain").send("Audio file not found");
      return;
    }
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("Content-Type", "audio/mpeg");
    res.sendFile(fullPath, (error) => {
      if (error && !res.headersSent) {
        res.status(404).type("text/plain").send("Audio file not found");
      }
    });
  }

  @Get("thai-audio/:filename")
  serveAudio(@Param("filename") filename: string, @Res() res: Response): void {
    const fullPath = this.thaiCardsService.resolveAudioFile(filename);
    if (!fullPath) {
      res.status(404).type("text/plain").send("Audio file not found");
      return;
    }
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    const contentType = filename.endsWith(".webm") ? "audio/webm" : "audio/mp4";
    res.setHeader("Content-Type", contentType);
    res.sendFile(fullPath, (error) => {
      if (error && !res.headersSent) {
        res.status(404).type("text/plain").send("Audio file not found");
      }
    });
  }
}
