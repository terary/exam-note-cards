import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Schema as MongooseSchema } from "mongoose";
import { ThaiPhraseBreakdown } from "../interfaces";

export type QuestionDocument = Question & Document;

@Schema({ _id: false })
export class Question {
  @Prop({ required: true })
  questionId: string;

  @Prop({ required: true })
  questionText: string;

  @Prop({ required: false, default: "" })
  answerText: string;

  @Prop({ required: false })
  questionAudio?: string;

  @Prop({ required: false })
  answerAudio?: string;

  @Prop({ required: false })
  questionMeaning?: string;

  @Prop({ required: false })
  answerMeaning?: string;

  @Prop({ type: MongooseSchema.Types.Mixed, required: false })
  wordBreakdown?: ThaiPhraseBreakdown;

  @Prop({ type: MongooseSchema.Types.Mixed, required: false })
  answerBreakdown?: ThaiPhraseBreakdown;

  @Prop({ required: false })
  usageNote?: string;

  @Prop({ required: false })
  groupId?: string;

  @Prop({ type: [String], default: [] })
  tags?: string[];

  @Prop({ type: [String], required: true })
  domains: string[];

  @Prop({ type: Number, default: 0 })
  timesAsked?: number;

  @Prop({ type: Number, default: null })
  averageScore?: number | null;

  @Prop({ type: Number, default: null })
  lastScore?: number | null;

  @Prop({ type: Boolean, default: false })
  bad?: boolean;
}

export const QuestionSchema = SchemaFactory.createForClass(Question);


