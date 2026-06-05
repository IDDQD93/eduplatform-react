import type { TaskType } from "../types";
import type { BackendAssignmentType } from "../api/assignments";

export function mapTaskTypeToBackend(taskType: TaskType): BackendAssignmentType {
    return taskType === "file" ? "homework" : "test";
}