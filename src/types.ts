export type LessonId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type CodeFile = 'html' | 'css' | 'js';

export interface ApiRules {
  requireContent: boolean;
  requireName: boolean;
  maxLength: number;
}

export const DEFAULT_RULES: ApiRules = {
  requireContent: true,
  requireName: false,
  maxLength: 200,
};

export interface MessageRecord {
  id: number;
  name: string;
  content: string;
  createdAt: string;
}

export interface ApiError {
  code: string;
  message: string;
  field?: string;
}

export interface ApiEnvelope {
  ok: boolean;
  data?: MessageRecord[];
  message?: MessageRecord;
  error?: ApiError;
  count?: number;
}

export type HttpMethod = 'GET' | 'POST';

export interface ApiRequestRecord {
  id: string;
  method: HttpMethod;
  path: string;
  bodyText: string;
  status: number;
  statusText: string;
  response: ApiEnvelope;
  rules: ApiRules;
  at: number;
  durationMs: number;
}

export interface QueryRecord {
  id: string;
  sql: string;
  ok: boolean;
  columns: string[];
  rows: number;
  affected: number;
  error?: string;
  at: number;
}

export interface FileDraft {
  content: string;
  updatedAt: number;
}

export interface ProgressState {
  completedLessons: LessonId[];
  lastLessonId: LessonId;
  drafts: Record<CodeFile, FileDraft>;
  rules: ApiRules;
  apiHistory: ApiRequestRecord[];
  queryHistory: QueryRecord[];
  startedAt?: number;
  exportedAt?: number;
  fullstackDownloadedAt?: number;
}

export interface TaskResult {
  taskId: string;
  passed: boolean;
  detail: string;
}

export interface CheckResult {
  passed: boolean;
  tasks: TaskResult[];
  summary: string;
}

export interface QueryResult {
  columns: string[];
  rows: (string | number | null)[][];
  affected: number;
  message: string;
}

export interface LessonTask {
  id: string;
  title: string;
  description: string;
  hintIdea: string;
  hintCode: string;
}

export interface LessonMistake {
  title: string;
  symptom: string;
  fix: string;
  example?: string;
}

export interface LessonStarter {
  html: string;
  css: string;
  js: string;
}

export type LessonTool = 'code' | 'api' | 'db' | 'publish';

export interface LessonReference {
  title: string;
  intro?: string;
  steps?: string[];
  codeLabel?: string;
  code?: string;
}

export interface Lesson {
  id: LessonId;
  title: string;
  shortTitle: string;
  tagline: string;
  duration: string;
  tool: LessonTool;
  activeFile?: CodeFile;
  goals: string[];
  intro: string[];
  keyPoints: string[];
  tasks: LessonTask[];
  passConditions: string[];
  mistake: LessonMistake;
  starter: LessonStarter;
  references?: LessonReference[];
}
