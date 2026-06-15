import { apiRequest } from './client';

export type HomeworkDetailsBody = {
    prompt: string;
    reference_answer?: string | null;
    grading_criteria?: string | null;
    accepted_formats: string[];
};

export function saveHomeworkDetails(
    assignmentId: number,
    body: HomeworkDetailsBody
) {
    return apiRequest(`/assignments/${assignmentId}/homework`, {
        method: 'PUT',
        body: JSON.stringify(body),
    });
}