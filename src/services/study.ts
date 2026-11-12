import { api } from './academic';

export interface Assignment {
  id: string; revision: number; classId: string; className: string; title: string; instructions: string;
  dueAt: string; maxScore: number; allowLate: boolean; allowResubmit: boolean; publishedAt: string | null;
  canManage: boolean; canSubmit: boolean;
}
export interface StudyFile { id: string; name: string; mime: string; size: number }
export interface Grade { score: number; feedback: string; publishedAt: string | null }
export interface SubmissionVersion {
  id: string; content: string; files: StudyFile[]; submittedAt: string; late: boolean;
  grade: Grade | null; gradeRevision?: number;
}
export interface Submission {
  id: string; studentId: string; studentName: string; revision: number; canGrade: boolean;
  draft: { content: string; files: StudyFile[] } | null; versions: SubmissionVersion[];
}
export interface QuizQuestion {
  id: string; prompt: string; options: { id: string; text: string }[];
  multiple: boolean; points: number; correctOptionIds?: string[];
}
export interface Quiz {
  id: string; revision: number; classId: string; className: string; title: string; questionCount: number;
  opensAt: string; closesAt: string; durationMinutes: number; maxAttempts: number; resultRelease: 'immediate' | 'after_close';
  publishedAt: string | null; canManage: boolean; canAttempt: boolean; bestScore: number | null; maxScore: number;
}
export interface QuizAttempt {
  id: string; quizId: string; title: string; studentId: string; studentName: string; revision: number;
  endsAt: string; submittedAt: string | null; serverTime: string; score: number | null; maxScore: number;
  endedReason?: string | null;
  questions: QuizQuestion[]; answers: { questionId: string; optionIds: string[] }[];
}
export const dateInput = (value: string) => {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
export const readStudyFile = async (file: StudyFile) => {
  const result = await api<StudyFile & { base64: string }>(`/api/v1/submission-files/${file.id}`);
  const bytes = Uint8Array.from(atob(result.base64), char => char.charCodeAt(0));
  return new Blob([bytes], { type: result.mime });
};
export const downloadStudyFile = async (file: StudyFile) => {
  const blob = await readStudyFile(file);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = file.name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export interface BankQuestion {
  id: string; revision: number; subjectId: string; subjectName: string; level: string; topic: string;
  difficulty: 'easy' | 'medium' | 'hard'; prompt: string; options: string[]; correctIndexes: number[];
  multiple: boolean; points: number; active: boolean; canEdit: boolean;
}
