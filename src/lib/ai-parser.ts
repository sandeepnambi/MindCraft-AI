import { StudyMaterialSchema, StudyMaterial, GenerateResponseError } from './schemas';

/**
 * Extracts and cleans potential JSON content from LLM text responses.
 * Handles markdown code fences, leading/trailing conversational text, and common JSON syntax quirks.
 */
export function extractJsonFromText(rawText: string): unknown {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response received from AI model');
  }

  let cleaned = rawText.trim();

  // 1. Remove markdown code block wrappers (```json ... ``` or ``` ...)
  const markdownBlockRegex = /```(?:json)?\s*([\s\S]*?)\s*```/i;
  const match = cleaned.match(markdownBlockRegex);
  if (match && match[1]) {
    cleaned = match[1].trim();
  } else {
    // If no explicit code block, try finding the outermost JSON object bounds { ... }
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1).trim();
    }
  }

  // 2. Fix trailing commas before closing braces/brackets (common LLM error)
  cleaned = cleaned
    .replace(/,\s*([\}\]])/g, '$1')
    // Remove control characters except newline and tab
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F]/g, '');

  try {
    return JSON.parse(cleaned);
  } catch (err: unknown) {
    const parseError = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to parse AI output as JSON: ${parseError}. Cleaned text preview: "${cleaned.slice(0, 150)}..."`);
  }
}

/**
 * Validates parsed JSON against the StudyMaterial Zod schema.
 * Auto-repairs partial/missing structures where safe to avoid throwing exceptions.
 */
export function validateAndRepairStudyMaterial(data: unknown): StudyMaterial {
  if (!data || typeof data !== 'object') {
    throw new Error('AI output is not a valid JSON object');
  }

  const rawObj = data as Record<string, any>;

  // Normalize fields if LLM used alternate key names
  const normalized = {
    title: rawObj.title || rawObj.topic || 'Study Pack',
    summary: rawObj.summary || rawObj.overview || 'Summary of study notes.',
    keyTakeaways: Array.isArray(rawObj.keyTakeaways)
      ? rawObj.keyTakeaways
      : Array.isArray(rawObj.takeaways)
      ? rawObj.takeaways
      : [],
    flashcards: Array.isArray(rawObj.flashcards)
      ? rawObj.flashcards.map((fc: any, index: number) => ({
          id: fc.id || `fc-${index + 1}-${Date.now()}`,
          front: fc.front || fc.question || fc.term || `Concept ${index + 1}`,
          back: fc.back || fc.answer || fc.definition || 'Explanation unavailable',
          hint: fc.hint || undefined,
          tags: Array.isArray(fc.tags) ? fc.tags : [],
        }))
      : [],
    quiz: Array.isArray(rawObj.quiz)
      ? rawObj.quiz.map((q: any, index: number) => {
          const rawOptions = Array.isArray(q.options) && q.options.length >= 2
            ? q.options.map(String)
            : ['True', 'False'];

          let correctIdx = typeof q.correctAnswerIndex === 'number'
            ? q.correctAnswerIndex
            : typeof q.correctIndex === 'number'
            ? q.correctIndex
            : 0;

          if (correctIdx < 0 || correctIdx >= rawOptions.length) {
            correctIdx = 0;
          }

          return {
            id: q.id || `quiz-${index + 1}-${Date.now()}`,
            question: q.question || q.prompt || `Question ${index + 1}`,
            options: rawOptions,
            correctAnswerIndex: correctIdx,
            explanation: q.explanation || q.reasoning || 'Review your study notes for context.',
          };
        })
      : [],
  };

  // Perform full Zod parse to guarantee strict shape compliance
  const parsed = StudyMaterialSchema.safeParse(normalized);

  if (!parsed.success) {
    const errorDetails = parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Schema validation failed: ${errorDetails}`);
  }

  // Ensure at least 1 flashcard and 1 quiz question exist if inputs were reasonably detailed
  if (parsed.data.flashcards.length === 0 && parsed.data.quiz.length === 0) {
    throw new Error('AI generated an empty study set (no flashcards or quiz questions).');
  }

  return parsed.data;
}
