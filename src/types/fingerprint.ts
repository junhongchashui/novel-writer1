export interface StyleFingerprint {
  language: {
    sentencePattern: string;
    averageSentenceLength: string;
    vocabularyLevel: string;
    rhetoricDevices: string[];
    distinctiveWords: string[];
    punctuationHabits: string;
  };
  narrative: {
    perspective: string;
    pacing: string;
    sceneTransition: string;
    dialogueStyle: string;
    descriptionStyle: string;
  };
  structure: {
    chapterPattern: string;
    plotDensity: string;
    cliffhangerUsage: string;
    foreshadowingStyle: string;
  };
  tone: {
    overallTone: string;
    humorStyle: string;
    emotionalExpression: string;
    atmosphereBuilding: string;
  };
  signatures: {
    catchphrases: string[];
    characterSpeechPatterns: string;
    openingStyle: string;
    endingStyle: string;
    metaphors: string[];
  };
  overallSummary: string;
  writingTips: string[];
}

export interface FingerprintRecord {
  id: number;
  userId: number;
  name: string;
  sourceFile: string | null;
  sourceFileHash: string | null;
  sampleExcerpt: string | null;
  fingerprint: StyleFingerprint;
  summary: string | null;
  wordCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FingerprintProgressEvent =
  | { stage: 'reading'; message: string }
  | { stage: 'analyzing'; message: string }
  | { stage: 'saving'; message: string }
  | { stage: 'done'; fingerprint: StyleFingerprint }
  | { stage: 'error'; message: string };
