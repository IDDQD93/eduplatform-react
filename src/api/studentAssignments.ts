import { apiRequest, studentApiContext } from './client';
import type { AssignmentOut } from './assignments';

export function getStudentAssignments() {
    return apiRequest<AssignmentOut[]>(
        `/widgets/${studentApiContext.widgetId}/assignments`,
        {},
        studentApiContext
    );
}

export function getStudentAssignment(assignmentId: number) {
    return apiRequest<AssignmentOut>(
        `/assignments/${assignmentId}`,
        {},
        studentApiContext
    );
}