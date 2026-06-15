import { apiRequest, studentApiContext } from './client';
import type { QuestionOut } from './questions';
import type { SubmissionOut } from './submissions';

export type StudentTestAnswer = {
    question_id: number;
    answer: unknown;
};

export function getStudentTestQuestions(assignmentId: number) {
    return apiRequest<QuestionOut[]>(
        `/assignments/${assignmentId}/questions`,
        {},
        studentApiContext
    );
}

export function submitStudentTest(
    assignmentId: number,
    answers: StudentTestAnswer[]
) {
    return apiRequest<SubmissionOut>(
        `/assignments/${assignmentId}/submissions`,
        {
            method: 'POST',
            body: JSON.stringify({ answers }),
        },
        studentApiContext
    );
}