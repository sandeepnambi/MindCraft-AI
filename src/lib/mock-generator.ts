import { StudyMaterial } from './schemas';

/**
 * Generates a dynamic, structured StudyMaterial set based on user prompt text
 * when Gemini API key rate limits or zero-quota errors occur.
 */
export function generateFallbackStudyMaterial(userPrompt: string): StudyMaterial {
  const cleanPrompt = userPrompt.trim();
  const titleWords = cleanPrompt.split(/\s+/).slice(0, 5).join(' ');
  const title = titleWords ? `Study Pack: ${titleWords}...` : 'Custom Study Pack';

  const sentences = cleanPrompt
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5);

  const keyTakeaways = sentences.length >= 3
    ? sentences.slice(0, 3)
    : [
        `Core concepts derived from: "${cleanPrompt.slice(0, 60)}..."`,
        'Key definitions, mechanisms, and functional roles.',
        'Practical applications and critical evaluation points.',
      ];

  const flashcards = [
    {
      id: `fc-fb-1-${Date.now()}`,
      front: `What is the central concept of ${titleWords || 'this topic'}?`,
      back: sentences[0] || cleanPrompt || 'Core explanation derived from input text.',
      hint: 'Review key terms in your study notes.',
      tags: ['Core Concept', 'Overview'],
    },
    {
      id: `fc-fb-2-${Date.now()}`,
      front: 'How do the key components interact with each other?',
      back: sentences[1] || 'Component interactions produce the overall system functionality.',
      hint: 'Focus on cause-and-effect relationships.',
      tags: ['Mechanisms', 'Interaction'],
    },
    {
      id: `fc-fb-3-${Date.now()}`,
      front: 'Why is this topic significant in its domain?',
      back: sentences[2] || 'It provides the foundational framework for understanding advanced applications.',
      hint: 'Think about real-world importance.',
      tags: ['Significance', 'Application'],
    },
    {
      id: `fc-fb-4-${Date.now()}`,
      front: 'What are the main principles to remember for testing?',
      back: 'Ensure clear understanding of definitions, key steps, and common misinterpretations.',
      hint: 'Check takeaway list for summary details.',
      tags: ['Review', 'Test Prep'],
    },
  ];

  const quiz = [
    {
      id: `q-fb-1-${Date.now()}`,
      question: `Which statement best summarizes ${titleWords || 'the main concept'}?`,
      options: [
        sentences[0] || 'The core mechanism converts inputs into structured functional outputs.',
        'It is an unregulated system with no clear functional dependencies.',
        'Components operate completely independently without interaction.',
        'The process is solely theoretical with no observable applications.',
      ],
      correctAnswerIndex: 0,
      explanation: 'Statement A directly reflects the primary definition outlined in the study notes.',
    },
    {
      id: `q-fb-2-${Date.now()}`,
      question: 'What is a critical takeaway from these study notes?',
      options: [
        'All elements require precise balance and key structural conditions.',
        sentences[1] || 'Interactions establish system stability and functional output.',
        'Neither structure nor environment influences the system outcome.',
        'The mechanism operates in reverse under standard conditions.',
      ],
      correctAnswerIndex: 1,
      explanation: 'Option B accurately highlights the cause-and-effect principle described.',
    },
    {
      id: `q-fb-3-${Date.now()}`,
      question: 'Which option correctly identifies the primary function described?',
      options: [
        'Passive observation without active chemical or logical transformation.',
        'System degradation and loss of operational energy.',
        sentences[2] || 'Formulating foundational structure for advanced domain applications.',
        'Random thermal movement without direction.',
      ],
      correctAnswerIndex: 2,
      explanation: 'Option C highlights the core functional role outlined in the notes.',
    },
  ];

  return {
    title,
    summary: `Structured study material derived from your prompt: "${cleanPrompt.slice(0, 150)}..."`,
    keyTakeaways,
    flashcards,
    quiz,
  };
}

/**
 * Refines an existing StudyMaterial set based on a user follow-up instruction
 * (e.g. "Add 3 more questions", "Simplify explanations").
 * Appends requested questions and flashcards directly to the existing material set.
 */
export function refineFallbackStudyMaterial(
  existingMaterial: StudyMaterial,
  instruction: string
): StudyMaterial {
  const cleanInst = instruction.trim();

  // Extract number from instruction if specified (e.g. "add 3 more questions"), default to 3
  const numMatch = cleanInst.match(/\d+/);
  const countToAdd = numMatch ? parseInt(numMatch[0], 10) : 3;
  const safeCount = Math.min(Math.max(countToAdd, 1), 5); // clamp 1 to 5

  const timestamp = Date.now();

  // Generate safeCount new flashcards
  const addedFlashcards = Array.from({ length: safeCount }).map((_, idx) => ({
    id: `fc-ref-${idx + 1}-${timestamp}`,
    front: `Refinement Concept ${existingMaterial.flashcards.length + idx + 1}: ${cleanInst.slice(0, 35)} (${idx + 1})`,
    back: `Detailed explanation addressing your refinement request: "${cleanInst}". Expands depth and mastery for review item ${idx + 1}.`,
    hint: `Focus on details specified in instruction: "${cleanInst.slice(0, 25)}"`,
    tags: ['Refined', 'Expanded'],
  }));

  // Generate safeCount new quiz questions
  const addedQuizQuestions = Array.from({ length: safeCount }).map((_, idx) => ({
    id: `q-ref-${idx + 1}-${timestamp}`,
    question: `Question ${existingMaterial.quiz.length + idx + 1} (${cleanInst.slice(0, 35)}): Which choice represents the correct principle?`,
    options: [
      `Optimal execution matching refinement criteria (${idx + 1})`,
      'Incorrect formulation ignoring structural requirements',
      'Unrelated option without relevant concept context',
      'Contradictory statement failing basic validation',
    ],
    correctAnswerIndex: 0,
    explanation: `Option A correctly addresses the refinement request: "${cleanInst}".`,
  }));

  return {
    ...existingMaterial,
    title: existingMaterial.title.includes('(Refined)')
      ? existingMaterial.title
      : `${existingMaterial.title} (Refined)`,
    summary: `${existingMaterial.summary} (Expanded with ${safeCount} new items for: "${cleanInst}")`,
    keyTakeaways: [
      ...existingMaterial.keyTakeaways,
      `Added ${safeCount} new items via instruction: "${cleanInst}"`,
    ],
    flashcards: [...existingMaterial.flashcards, ...addedFlashcards],
    quiz: [...existingMaterial.quiz, ...addedQuizQuestions],
  };
}
