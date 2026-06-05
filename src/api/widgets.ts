import { apiRequest, defaultApiContext } from "./client";

export type WidgetOut = {
    id: number;
    board_id: number;
    creator_user_id: number;
    created_at: string;
    updated_at: string;
};

export function createWidget() {
    return apiRequest<WidgetOut>("/widgets", {
        method: "POST",
        body: JSON.stringify({
            id: defaultApiContext.widgetId,
            board_id: defaultApiContext.boardId,
        }),
    });
}

export function getWidget(widgetId: number) {
    return apiRequest<WidgetOut>(`/widgets/${widgetId}`);
}