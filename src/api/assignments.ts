import { apiRequest } from "./client";

export type BackendAssignmentType = "test" | "homework";
export type FinalScoreStrategy = "last" | "best" | "average";

export type AssignmentOut = {
    id: number;
    widget_id: number;
    creator_user_id: number;
    type: BackendAssignmentType;
    title: string;
    description: string | null;
    deadline: string | null;
    allow_late_submissions: boolean;
    max_attempts: number | null;
    final_score_strategy: FinalScoreStrategy;
    max_score: number;
    created_at: string;
    updated_at: string;
};

export type AssignmentCreate = {
    type: BackendAssignmentType;
    title: string;
    description?: string | null;
    deadline?: string | null;
    allow_late_submissions: boolean;
    max_attempts?: number | null;
    final_score_strategy: FinalScoreStrategy;
    max_score: number;
};

export type AssignmentWithConfigOut = {
    assignment: AssignmentOut;
    config: {
        assignments_count: number;
        preview: {
            id: number;
            title: string;
            type: BackendAssignmentType;
            deadline: string | null;
            created_at: string;
        }[];
    };
};

export function getAssignments(widgetId: number) {
    return apiRequest<AssignmentOut[]>(`/widgets/${widgetId}/assignments`);
}

export function createAssignment(widgetId: number, body: AssignmentCreate) {
    return apiRequest<AssignmentWithConfigOut>(
        `/widgets/${widgetId}/assignments`,
        {
            method: "POST",
            body: JSON.stringify(body),
        }
    );
}

export function deleteAssignment(assignmentId: number) {
    return apiRequest<{ config: unknown }>(`/assignments/${assignmentId}`, {
        method: "DELETE",
    });
}