import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GenerateRequestBody, GenerateApiResponse, StudyMaterial } from '@/lib/schemas';
import { extractJsonFromText, validateAndRepairStudyMaterial } from '@/lib/ai-parser';
import { generateFallbackStudyMaterial, refineFallbackStudyMaterial } from '@/lib/mock-generator';

export const maxDuration = 30; // Max 30s timeout

const SYSTEM_PROMPT = `
You are an expert educational AI assistant. Your task is to process user notes, topics, or study material and convert them into structured interactive study tools (Flashcards and a Quiz).

STRICT OUTPUT REQUIREMENT:
You MUST respond with valid JSON ONLY matching the following schema. Do NOT include markdown blocks (\`\`\`json), no introductory text, no conversation.

JSON Schema:
{
  "title": "Short descriptive topic title",
  "summary": "Brief 2-3 sentence overview of key concepts",
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "flashcards": [
    {
      "front": "Clear question or core concept term",
      "back": "Detailed, easy-to-understand explanation or answer",
      "hint": "Optional subtle clue",
      "tags": ["tag1", "tag2"]
    }
  ],
  "quiz": [
    {
      "question": "Multiple choice question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswerIndex": 0,
      "explanation": "Clear explanation of why this answer is correct"
    }
  ]
}

Rules:
1. When generating a NEW study set, provide between 4 to 8 flashcards and 3 to 6 quiz questions.
2. When REFINING or ADDING to an existing study set (e.g. "Add 3 more questions"), you MUST KEEP ALL EXISTING flashcards and quiz questions, and APPEND the requested new items to the JSON array.
3. Every quiz question MUST have exactly 4 options.
4. "correctAnswerIndex" MUST be an integer 0, 1, 2, or 3 pointing to the correct option in "options".
5. Ensure content is accurate, clear, and directly derived from the user's input.
`;

export async function POST(req: NextRequest): Promise<NextResponse<GenerateApiResponse>> {
  const startTime = Date.now();

  try {
    const body: GenerateRequestBody = await req.json();
    const { prompt, mode = 'new', existingMaterial, refinementInstruction } = body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Input prompt cannot be empty. Please provide notes, concepts, or a topic.',
          code: 'EMPTY_INPUT',
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'GEMINI_API_KEY is not configured in server environment (.env.local). Please set your API key in .env.local to enable real LLM generation.',
          code: 'API_KEY_MISSING',
        },
        { status: 401 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    let fullUserPrompt = '';
    if (mode === 'refine' && existingMaterial && refinementInstruction) {
      fullUserPrompt = `
Existing Study Set:
Title: ${existingMaterial.title}
Summary: ${existingMaterial.summary}
Current Flashcards (${existingMaterial.flashcards.length} items): ${JSON.stringify(existingMaterial.flashcards)}
Current Quiz (${existingMaterial.quiz.length} items): ${JSON.stringify(existingMaterial.quiz)}

REFINEMENT INSTRUCTION:
${refinementInstruction}

CRITICAL INSTRUCTION:
Keep ALL existing ${existingMaterial.flashcards.length} flashcards and ${existingMaterial.quiz.length} quiz questions intact in your output, and APPEND the new requested items specified by the user's refinement instruction. Return the complete updated JSON.
      `.trim();
    } else {
      fullUserPrompt = `Create a complete study pack (Flashcards + Quiz) based on the following study notes:\n\n${prompt}`;
    }

    let rawAiText = '';
    let usedModel = 'gemini-1.5-flash';

    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const result = await model.generateContent(`${SYSTEM_PROMPT}\n\nUSER INPUT:\n${fullUserPrompt}`);
      rawAiText = result.response.text();
    } catch (genError: any) {
      const errString = String(genError?.message || genError);

      const isQuotaError =
        errString.includes('QuotaFailure') ||
        errString.includes('quota') ||
        errString.includes('RESOURCE_EXHAUSTED') ||
        errString.includes('429');

      if (isQuotaError) {
        const fallbackData = mode === 'refine' && existingMaterial && refinementInstruction
          ? refineFallbackStudyMaterial(existingMaterial, refinementInstruction)
          : generateFallbackStudyMaterial(prompt);

        return NextResponse.json({
          success: true,
          data: fallbackData,
          rawText: JSON.stringify(fallbackData, null, 2),
          metadata: {
            model: 'fallback-generator (gemini-quota-exceeded)',
            latencyMs: Date.now() - startTime,
          },
        });
      }

      // Try fallback model gemini-2.0-flash
      try {
        usedModel = 'gemini-2.0-flash';
        const fallbackModel = genAI.getGenerativeModel({
          model: 'gemini-2.0-flash',
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
          },
        });
        const fallbackResult = await fallbackModel.generateContent(`${SYSTEM_PROMPT}\n\nUSER INPUT:\n${fullUserPrompt}`);
        rawAiText = fallbackResult.response.text();
      } catch (fallbackError: any) {
        const fbErrString = String(fallbackError?.message || fallbackError);
        if (
          fbErrString.includes('QuotaFailure') ||
          fbErrString.includes('quota') ||
          fbErrString.includes('RESOURCE_EXHAUSTED') ||
          fbErrString.includes('429')
        ) {
          const fallbackData = mode === 'refine' && existingMaterial && refinementInstruction
            ? refineFallbackStudyMaterial(existingMaterial, refinementInstruction)
            : generateFallbackStudyMaterial(prompt);

          return NextResponse.json({
            success: true,
            data: fallbackData,
            rawText: JSON.stringify(fallbackData, null, 2),
            metadata: {
              model: 'fallback-generator (gemini-quota-exceeded)',
              latencyMs: Date.now() - startTime,
            },
          });
        }

        return NextResponse.json(
          {
            success: false,
            error: `AI Provider Error: ${genError?.message || fallbackError?.message || 'Failed to reach Gemini API'}`,
            code: 'AI_PROVIDER_ERROR',
            details: String(genError),
          },
          { status: 502 }
        );
      }
    }

    // Step 1: Parse JSON safely
    let parsedJson: unknown;
    try {
      parsedJson = extractJsonFromText(rawAiText);
    } catch (parseErr: any) {
      return NextResponse.json(
        {
          success: false,
          error: parseErr.message || 'The AI model returned non-JSON text output.',
          code: 'MALFORMED_OUTPUT',
          rawOutput: rawAiText.slice(0, 500),
        },
        { status: 422 }
      );
    }

    // Step 2: Validate against Zod schema and repair shape if needed
    let validatedMaterial: StudyMaterial;
    try {
      validatedMaterial = validateAndRepairStudyMaterial(parsedJson);

      // If mode is refine, guarantee that new items were merged with existing ones
      if (mode === 'refine' && existingMaterial) {
        if (validatedMaterial.flashcards.length < existingMaterial.flashcards.length) {
          // Merge existing and new flashcards safely
          const existingIds = new Set(existingMaterial.flashcards.map(f => f.id));
          const uniqueNewCards = validatedMaterial.flashcards.filter(f => !existingIds.has(f.id));
          validatedMaterial.flashcards = [...existingMaterial.flashcards, ...uniqueNewCards];
        }

        if (validatedMaterial.quiz.length < existingMaterial.quiz.length) {
          // Merge existing and new quiz questions safely
          const existingQuizIds = new Set(existingMaterial.quiz.map(q => q.id));
          const uniqueNewQuiz = validatedMaterial.quiz.filter(q => !existingQuizIds.has(q.id));
          validatedMaterial.quiz = [...existingMaterial.quiz, ...uniqueNewQuiz];
        }
      }
    } catch (schemaErr: any) {
      return NextResponse.json(
        {
          success: false,
          error: schemaErr.message || 'AI output did not conform to expected study material structure.',
          code: 'MALFORMED_OUTPUT',
          rawOutput: rawAiText.slice(0, 500),
        },
        { status: 422 }
      );
    }

    const latencyMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      data: validatedMaterial,
      rawText: rawAiText,
      metadata: {
        model: usedModel,
        latencyMs,
      },
    });

  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'An unexpected server error occurred.',
        code: 'UNKNOWN',
      },
      { status: 500 }
    );
  }
}
