import { apiRequest, studentApiContext } from './client';
import type { SubmissionOut } from './submissions';

export type SubmitHomeworkData = {
    text: string;
    markdown?: string;
    files?: File[];
};

export type StudentAttachmentUrlResponse = {
    url: string;
};

export function submitStudentHomework(
    assignmentId: number,
    data: SubmitHomeworkData
) {
    const formData = new FormData();

    formData.append('text', data.text);
    formData.append('markdown', data.markdown ?? data.text);

    data.files?.forEach((file) => {
        formData.append('files', file);
    });

    return apiRequest<SubmissionOut>(
        `/assignments/${assignmentId}/submissions`,
        {
            method: 'POST',
            body: formData,
        },
        studentApiContext
    );
}

export function getStudentSubmissions(assignmentId: number) {
    return apiRequest<SubmissionOut[]>(
        `/assignments/${assignmentId}/submissions`,
        {},
        studentApiContext
    );
}

export function getStudentSubmission(submissionId: string) {
    return apiRequest<SubmissionOut>(
        `/submissions/${submissionId}`,
        {},
        studentApiContext
    );
}

export function getStudentAttachmentUrl(
    submissionId: string,
    attachmentIndex: number
) {
    return apiRequest<StudentAttachmentUrlResponse>(
        `/attachments/${submissionId}/${attachmentIndex}`,
        {},
        studentApiContext
    );
}