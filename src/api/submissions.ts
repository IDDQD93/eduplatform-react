import { apiRequest } from './client';

export type SubmissionPayload = {
    text?: string;
    markdown?: string;
    answers?: unknown[];
    attachments?: {
        kind: string;
        s3_key: string;
        filename: string;
        mime: string;
        size: number;
    }[];
};

export type AiRubricItem = {
    criterion: string;
    points: number;
    max_points: number;
    comment: string;
};

export type AiGrading = {
    score: number;
    feedback: string;
    rubric_breakdown: AiRubricItem[];
} | null;

export type FinalGrading = {
    score: number;
    feedback: string | null;
    teacher_user_id: number;
    graded_at: string;
    accepted_ai: boolean;
} | null;

export type SubmissionOut = {
    id: string;
    assignment_id: number;
    widget_id: number;
    board_id: number;
    student_user_id: number;
    type: 'test' | 'homework';
    attempt_number: number;
    submitted_at: string;
    is_late: boolean;
    status: string;
    payload: SubmissionPayload;
    grading: {
        ai: AiGrading;
        final: FinalGrading;
    };
    attempt_score: number | null;
    effective_score: number | null;
};

export type GradeSubmissionBody = {
    score?: number | null;
    feedback?: string | null;
    accept_ai: boolean;
};

export function getAssignmentSubmissions(assignmentId: number) {
    return apiRequest<SubmissionOut[]>(
        `/assignments/${assignmentId}/submissions`
    );
}

export function getSubmission(submissionId: string) {
    return apiRequest<SubmissionOut>(`/submissions/${submissionId}`);
}

export function gradeSubmission(
    submissionId: string,
    body: GradeSubmissionBody
) {
    return apiRequest<SubmissionOut>(`/submissions/${submissionId}/grade`, {
        method: 'PATCH',
        body: JSON.stringify(body),
    });
}