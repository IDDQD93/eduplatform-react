import { apiRequest } from './client';

export type BackendQuestionType = 'single' | 'multi' | 'bool' | 'short_text';

export type ShortTextMatch = 'exact' | 'case_insensitive';

export type QuestionCreate = {
    order: number;
    text: string;
    type: BackendQuestionType;
    options: string[] | null;
    correct_answer: unknown;
    points: number;
    short_text_match: ShortTextMatch;
};

export type QuestionOut = {
    id: number;
    assignment_id: number;
    order: number;
    text: string;
    type: BackendQuestionType;
    options: string[] | null;
    correct_answer: unknown;
    points: number;
    short_text_match: ShortTextMatch | null;
};

export function getQuestions(assignmentId: number) {
    return apiRequest<QuestionOut[]>(`/assignments/${assignmentId}/questions`);
}

export function createQuestion(assignmentId: number, body: QuestionCreate) {
    return apiRequest<QuestionOut>(`/assignments/${assignmentId}/questions`, {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

export function updateQuestion(questionId: number, body: Partial<QuestionCreate>) {
    return apiRequest<QuestionOut>(`/questions/${questionId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
    });
}

export function deleteQuestionRequest(questionId: number) {
    return apiRequest<void>(`/questions/${questionId}`, {
        method: 'DELETE',
    });
}