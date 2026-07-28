import { useState, useRef, useCallback, useEffect } from 'react';
import {
  StudyMaterial,
  GenerateApiResponse,
  GenerateRequestBody,
} from '@/lib/schemas';

export interface UseStudyAssistantOptions {
  initialPrompt?: string;
}

export type ActiveTab = 'overview' | 'flashcards' | 'quiz';

// Mock sample dataset for zero-config demonstration / testing
export const SAMPLE_STUDY_MATERIAL: StudyMaterial = {
  title: 'Photosynthesis & Cellular Respiration',
  summary:
    'Photosynthesis converts light energy into chemical energy in plants, producing glucose and oxygen. Cellular respiration breaks down glucose in mitochondria to yield ATP energy for biological processes.',
  keyTakeaways: [
    'Photosynthesis occurs in chloroplasts (Light reactions & Calvin cycle).',
    'Cellular Respiration occurs in mitochondria (Glycolysis, Krebs cycle, ETC).',
    'ATP (Adenosine Triphosphate) is the primary energy currency of cell biology.',
  ],
  flashcards: [
    {
      id: 'fc-sample-1',
      front: 'Where do the light-dependent reactions of photosynthesis take place?',
      back: 'In the thylakoid membranes of chloroplasts, where chlorophyll pigment absorbs photons.',
      hint: 'Think about plant cell chloroplast organelles.',
      tags: ['Biology', 'Plant Biology'],
    },
    {
      id: 'fc-sample-2',
      front: 'What is the net ATP yield per glucose molecule in aerobic cellular respiration?',
      back: 'Approximately 30 to 32 ATP molecules per glucose molecule.',
      hint: 'Glycolysis yields 2, Krebs yields 2, and Oxidative Phosphorylation yields ~26-28.',
      tags: ['Cellular Biology', 'Energy'],
    },
    {
      id: 'fc-sample-3',
      front: 'What molecule acts as the final electron acceptor in the mitochondrial electron transport chain?',
      back: 'Oxygen (O2), which combines with protons to form water (H2O).',
      hint: 'Why we breathe air.',
      tags: ['Respiration', 'Mitochondria'],
    },
    {
      id: 'fc-sample-4',
      front: 'What is the primary function of RuBisCO in the Calvin cycle?',
      back: 'RuBisCO fixes carbon dioxide (CO2) into an organic 3-carbon molecule (3-PGA).',
      hint: 'Most abundant enzyme on Earth.',
      tags: ['Enzymes', 'Photosynthesis'],
    },
  ],
  quiz: [
    {
      id: 'q-sample-1',
      question: 'Which enzyme is responsible for synthesizing ATP during oxidative phosphorylation?',
      options: ['RuBisCO', 'ATP Synthase', 'DNA Polymerase', 'Hexokinase'],
      correctAnswerIndex: 1,
      explanation:
        'ATP Synthase uses the electrochemical proton gradient across the inner mitochondrial membrane to phosphorylate ADP into ATP.',
    },
    {
      id: 'q-sample-2',
      question: 'Where does glycolysis take place within a eukaryotic cell?',
      options: ['Mitochondrial Matrix', 'Thylakoid Lumen', 'Cytosol', 'Endoplasmic Reticulum'],
      correctAnswerIndex: 2,
      explanation:
        'Glycolysis occurs in the cytosol of the cell and does not require oxygen (anaerobic).',
    },
    {
      id: 'q-sample-3',
      question: 'What are the main outputs of light-dependent reactions used in the Calvin cycle?',
      options: ['Glucose and O2', 'ATP and NADPH', 'Pyruvate and NADH', 'CO2 and H2O'],
      correctAnswerIndex: 1,
      explanation:
        'ATP and NADPH produced in the light reactions provide the chemical energy and reducing power needed for carbon fixation in the Calvin cycle.',
    },
  ],
};

export function useStudyAssistant(options?: UseStudyAssistantOptions) {
  const [promptInput, setPromptInput] = useState(options?.initialPrompt || '');
  const [lastPromptSubmitted, setLastPromptSubmitted] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [material, setMaterial] = useState<StudyMaterial | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [rawOutput, setRawOutput] = useState<string | null>(null);
  const [refinementInput, setRefinementInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  // AbortController reference to cancel pending requests and prevent race conditions
  const activeAbortControllerRef = useRef<AbortController | null>(null);

  const cancelPendingRequest = useCallback(() => {
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort('New request initiated by user');
      activeAbortControllerRef.current = null;
    }
  }, []);

  // Cleanup abort controller on component unmount
  useEffect(() => {
    return () => {
      cancelPendingRequest();
    };
  }, [cancelPendingRequest]);

  const generateStudyMaterial = useCallback(
    async (overridePrompt?: string) => {
      const targetPrompt = (overridePrompt ?? promptInput).trim();
      if (!targetPrompt) {
        setError('Please enter study notes or a topic prompt.');
        setStatus('error');
        setErrorCode('EMPTY_INPUT');
        return;
      }

      // Abort any existing pending HTTP request to prevent race condition
      cancelPendingRequest();

      const abortController = new AbortController();
      activeAbortControllerRef.current = abortController;

      setLastPromptSubmitted(targetPrompt);
      setStatus('loading');
      setError(null);
      setErrorCode(null);
      setRawOutput(null);

      try {
        const payload: GenerateRequestBody = {
          prompt: targetPrompt,
          mode: 'new',
        };

        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: abortController.signal,
        });

        const json: GenerateApiResponse = await res.json();

        // If request was aborted during await, ignore response
        if (abortController.signal.aborted) {
          return;
        }

        if (json.success) {
          setMaterial(json.data);
          setStatus('success');
          setActiveTab('overview');
        } else {
          setError(json.error);
          setErrorCode(json.code);
          setRawOutput(json.rawOutput || null);
          setStatus('error');
        }
      } catch (err: any) {
        if (err.name === 'AbortError') {
          // Request was intentionally cancelled
          return;
        }
        setError(err.message || 'Network failure while connecting to server.');
        setErrorCode('UNKNOWN');
        setStatus('error');
      } finally {
        if (activeAbortControllerRef.current === abortController) {
          activeAbortControllerRef.current = null;
        }
      }
    },
    [promptInput, cancelPendingRequest]
  );

  const refineStudyMaterial = useCallback(
    async (instructionText?: string) => {
      const targetInstruction = (instructionText ?? refinementInput).trim();
      if (!targetInstruction || !material) return;

      cancelPendingRequest();

      const abortController = new AbortController();
      activeAbortControllerRef.current = abortController;

      setIsRefining(true);
      setError(null);

      try {
        const payload: GenerateRequestBody = {
          prompt: lastPromptSubmitted || material.title,
          mode: 'refine',
          existingMaterial: material,
          refinementInstruction: targetInstruction,
        };

        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: abortController.signal,
        });

        const json: GenerateApiResponse = await res.json();

        if (abortController.signal.aborted) return;

        if (json.success) {
          setMaterial(json.data);
          setRefinementInput('');
        } else {
          setError(json.error);
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to refine material.');
        }
      } finally {
        setIsRefining(false);
        if (activeAbortControllerRef.current === abortController) {
          activeAbortControllerRef.current = null;
        }
      }
    },
    [material, refinementInput, lastPromptSubmitted, cancelPendingRequest]
  );

  const loadSampleData = useCallback(() => {
    cancelPendingRequest();
    setMaterial(SAMPLE_STUDY_MATERIAL);
    setStatus('success');
    setError(null);
    setErrorCode(null);
    setActiveTab('overview');
  }, [cancelPendingRequest]);

  const retryLastPrompt = useCallback(() => {
    if (lastPromptSubmitted) {
      generateStudyMaterial(lastPromptSubmitted);
    } else {
      generateStudyMaterial();
    }
  }, [lastPromptSubmitted, generateStudyMaterial]);

  const resetAll = useCallback(() => {
    cancelPendingRequest();
    setStatus('idle');
    setMaterial(null);
    setError(null);
    setErrorCode(null);
    setPromptInput('');
    setLastPromptSubmitted('');
  }, [cancelPendingRequest]);

  return {
    promptInput,
    setPromptInput,
    lastPromptSubmitted,
    status,
    material,
    setMaterial,
    activeTab,
    setActiveTab,
    error,
    errorCode,
    rawOutput,
    refinementInput,
    setRefinementInput,
    isRefining,
    generateStudyMaterial,
    refineStudyMaterial,
    loadSampleData,
    retryLastPrompt,
    resetAll,
  };
}
