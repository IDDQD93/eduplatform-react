import { apiRequest, studentApiContext } from './client';

export type HomeworkDetailsOut = {
    assignment_id: number;
    prompt: string;
    reference_answer?: string | null;
    grading_criteria?: string | null;
    accepted_formats: string[];
};

export function getStudentHomeworkDetails(assignmentId: number) {
    return apiRequest<HomeworkDetailsOut>(
        `/assignments/${assignmentId}/homework`,
        {},
        studentApiContext
    );
}