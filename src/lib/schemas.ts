import { z } from 'zod';

export const FlashcardSchema = z.object({
  id: z.string().default(() => Math.random().toString(36).substring(2, 9)),
  front: z.string().min(1, 'Front side content is required'),
  back: z.string().min(1, 'Back side content is required'),
  hint: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
});

export const QuizQuestionSchema = z.object({
  id: z.string().default(() => Math.random().toString(36).substring(2, 9)),
  question: z.string().min(1, 'Question text is required'),
  options: z.array(z.string()).min(2, 'At least two options are required'),
  correctAnswerIndex: z.number().int().nonnegative(),
  explanation: z.string().default('No explanation provided.'),
});

export const StudyMaterialSchema = z.object({
  title: z.string().default('Generated Study Pack'),
  summary: z.string().default('Summary of provided content.'),
  keyTakeaways: z.array(z.string()).default([]),
  flashcards: z.array(FlashcardSchema).default([]),
  quiz: z.array(QuizQuestionSchema).default([]),
});

export type Flashcard = z.infer<typeof FlashcardSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type StudyMaterial = z.infer<typeof StudyMaterialSchema>;

export type GenerationMode = 'new' | 'refine';

export interface GenerateRequestBody {
  prompt: string;
  mode?: GenerationMode;
  existingMaterial?: StudyMaterial;
  refinementInstruction?: string;
}

export interface GenerateResponseSuccess {
  success: true;
  data: StudyMaterial;
  rawText?: string;
  metadata?: {
    model: string;
    latencyMs: number;
  };
}

export interface GenerateResponseError {
  success: false;
  error: string;
  code: 'MALFORMED_OUTPUT' | 'EMPTY_INPUT' | 'API_KEY_MISSING' | 'AI_PROVIDER_ERROR' | 'RATE_LIMIT_EXCEEDED' | 'UNKNOWN';
  rawOutput?: string;
  details?: string;
}

export type GenerateApiResponse = GenerateResponseSuccess | GenerateResponseError;
