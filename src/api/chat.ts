import {
    apiRequest,
    studentApiContext,
} from './client';

type ApiContext = typeof studentApiContext;

function chatApiRequest<T>(
    path: string,
    options: RequestInit = {},
    context?: ApiContext
) {
    /*
     * Если контекст передан, запрос выполняется от соответствующего
     * пользователя. Если контекста нет, apiRequest использует
     * преподавательский контекст по умолчанию из client.ts.
     */
    if (context) {
        return apiRequest<T>(path, options, context);
    }

    return apiRequest<T>(path, options);
}

export type ProfileOut = {
    user_id: number;
    display_name: string;
    avatar_url: string | null;
};

export type MessageOut = {
    id: string;
    conversation_id: number;
    sender_id: number;
    text: string;
    created_at: string;
    read_at: string | null;
    deleted_at: string | null;
};

export type ConversationOut = {
    id: number;
    board_id: number;
    user1_id: number;
    user2_id: number;
    created_at: string;
    last_msg_at: string | null;
    last_message: MessageOut | null;
    unread_count: number;
};

export type ConversationCreate = {
    other_user_id: number;
    board_id: number;
};

export type MessageCreate = {
    text: string;
};

export function listConversations(
    context?: ApiContext
) {
    return chatApiRequest<ConversationOut[]>(
        '/conversations',
        {},
        context
    );
}

export function createConversation(
    otherUserId: number,
    context?: ApiContext
) {
    const body: ConversationCreate = {
        other_user_id: otherUserId,

        /*
         * Для студента boardId берётся из studentApiContext.
         * Для преподавателя в текущем демонстрационном проекте
         * используется доска №1.
         */
        board_id: context?.boardId ?? 1,
    };

    return chatApiRequest<ConversationOut>(
        '/conversations',
        {
            method: 'POST',
            body: JSON.stringify(body),
        },
        context
    );
}

export function getConversationMessages(
    conversationId: number,
    context?: ApiContext
) {
    return chatApiRequest<MessageOut[]>(
        `/conversations/${conversationId}/messages`,
        {},
        context
    );
}

export function sendConversationMessage(
    conversationId: number,
    text: string,
    context?: ApiContext
) {
    const body: MessageCreate = {
        text,
    };

    return chatApiRequest<MessageOut>(
        `/conversations/${conversationId}/messages`,
        {
            method: 'POST',
            body: JSON.stringify(body),
        },
        context
    );
}

export function markConversationRead(
    conversationId: number,
    messageId: string,
    context?: ApiContext
) {
    return chatApiRequest<void>(
        `/conversations/${conversationId}/read`,
        {
            method: 'PATCH',
            body: JSON.stringify({
                message_id: messageId,
            }),
        },
        context
    );
}

export function deleteConversationMessage(
    conversationId: number,
    messageId: string,
    context?: ApiContext
) {
    return chatApiRequest<void>(
        `/conversations/${conversationId}/messages/${messageId}`,
        {
            method: 'DELETE',
        },
        context
    );
}

export function getUserProfile(
    userId: number,
    context?: ApiContext
) {
    return chatApiRequest<ProfileOut>(
        `/users/${userId}/profile`,
        {},
        context
    );
}