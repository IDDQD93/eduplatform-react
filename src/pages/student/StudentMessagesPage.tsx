import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from 'react';

import { UserAvatarIcon } from '../../components/icons/UserAvatarIcon';

import {
    createConversation,
    getConversationMessages,
    listConversations,
    sendConversationMessage,
    type ConversationOut,
    type MessageOut,
} from '../../api/chat';

import { studentApiContext } from '../../api/client';

const TEACHER_USER_ID = 1;

function formatMessageTime(dateString: string) {
    return new Date(dateString).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function sortMessages(messages: MessageOut[]) {
    return [...messages].sort(
        (firstMessage, secondMessage) =>
            new Date(firstMessage.created_at).getTime() -
            new Date(secondMessage.created_at).getTime()
    );
}

export function StudentMessagesPage() {
    const [conversations, setConversations] = useState<ConversationOut[]>([]);
    const [activeConversationId, setActiveConversationId] =
        useState<number | null>(null);

    const [messages, setMessages] = useState<MessageOut[]>([]);
    const [messageText, setMessageText] = useState('');

    const [isLoadingConversations, setIsLoadingConversations] =
        useState(false);

    const [isLoadingMessages, setIsLoadingMessages] =
        useState(false);

    const [isSending, setIsSending] = useState(false);
    const [chatError, setChatError] = useState<string | null>(null);

    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    const currentUserId = studentApiContext.userId;

    const getOtherUserId = useCallback(
        (conversation: ConversationOut) => {
            return conversation.user1_id === currentUserId
                ? conversation.user2_id
                : conversation.user1_id;
        },
        [currentUserId]
    );

    const getConversationName = useCallback(
        (conversation: ConversationOut) => {
            const otherUserId = getOtherUserId(conversation);

            if (otherUserId === TEACHER_USER_ID) {
                return 'Преподаватель';
            }

            return `Преподаватель ${otherUserId}`;
        },
        [getOtherUserId]
    );

    const loadConversations = useCallback(async () => {
        try {
            setIsLoadingConversations(true);
            setChatError(null);

            let loadedConversations = await listConversations(
                studentApiContext
            );

            /*
             * Для демонстрационного проекта создаём переписку
             * с преподавателем №1, если её ещё нет.
             */
            if (loadedConversations.length === 0) {
                const createdConversation = await createConversation(
                    TEACHER_USER_ID,
                    studentApiContext
                );

                loadedConversations = [createdConversation];
            }

            setConversations(loadedConversations);

            setActiveConversationId(previousId => {
                const previousConversationStillExists =
                    previousId !== null &&
                    loadedConversations.some(
                        conversation => conversation.id === previousId
                    );

                if (previousConversationStillExists) {
                    return previousId;
                }

                return loadedConversations[0]?.id ?? null;
            });
        } catch (error) {
            console.error(error);
            setChatError('Не удалось загрузить переписки');
        } finally {
            setIsLoadingConversations(false);
        }
    }, []);

    const loadMessages = useCallback(
        async (
            conversationId: number,
            showLoading = true
        ) => {
            try {
                if (showLoading) {
                    setIsLoadingMessages(true);
                }

                const loadedMessages = await getConversationMessages(
                    conversationId,
                    studentApiContext
                );

                setMessages(sortMessages(loadedMessages));
            } catch (error) {
                console.error(error);

                if (showLoading) {
                    setChatError('Не удалось загрузить сообщения');
                }
            } finally {
                if (showLoading) {
                    setIsLoadingMessages(false);
                }
            }
        },
        []
    );

    useEffect(() => {
        void loadConversations();
    }, [loadConversations]);

    useEffect(() => {
        if (activeConversationId === null) {
            setMessages([]);
            return;
        }

        void loadMessages(activeConversationId);

        /*
         * Пока сокеты не подключены, обновляем переписку
         * каждые три секунды.
         */
        const pollingTimer = window.setInterval(() => {
            void loadMessages(activeConversationId, false);
        }, 3000);

        return () => {
            window.clearInterval(pollingTimer);
        };
    }, [activeConversationId, loadMessages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'end',
        });
    }, [messages]);

    const activeConversation =
        conversations.find(
            conversation =>
                conversation.id === activeConversationId
        ) ?? null;

    const handleSendMessage = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const text = messageText.trim();

        if (
            !text ||
            activeConversationId === null ||
            isSending
        ) {
            return;
        }

        try {
            setIsSending(true);
            setChatError(null);

            const createdMessage = await sendConversationMessage(
                activeConversationId,
                text,
                studentApiContext
            );

            setMessages(previousMessages =>
                sortMessages([
                    ...previousMessages.filter(
                        message => message.id !== createdMessage.id
                    ),
                    createdMessage,
                ])
            );

            setMessageText('');

            const freshConversations = await listConversations(
                studentApiContext
            );

            setConversations(freshConversations);
        } catch (error) {
            console.error(error);
            setChatError('Не удалось отправить сообщение');
        } finally {
            setIsSending(false);
        }
    };

    return (
        <section
            className="page page--messages"
            aria-labelledby="student-messages-title"
        >
            <div className="messages-page">
                <aside
                    className="messages-conversations"
                    aria-label="Список переписок"
                >
                    <h1
                        className="page-title messages-title"
                        id="student-messages-title"
                    >
                        Сообщения
                    </h1>

                    {isLoadingConversations ? (
                        <p className="text-muted">
                            Переписки загружаются...
                        </p>
                    ) : null}

                    {chatError ? (
                        <p className="text-danger">{chatError}</p>
                    ) : null}

                    {!isLoadingConversations &&
                        conversations.length === 0 ? (
                        <p className="text-muted">
                            Переписок пока нет.
                        </p>
                    ) : null}

                    <ul
                        className="conversations-list"
                        role="list"
                    >
                        {conversations.map(conversation => (
                            <li key={conversation.id}>
                                <button
                                    className={
                                        `conversation-card${conversation.id ===
                                            activeConversationId
                                            ? ' conversation-card--active'
                                            : ''
                                        }`
                                    }
                                    type="button"
                                    onClick={() =>
                                        setActiveConversationId(
                                            conversation.id
                                        )
                                    }
                                >
                                    <span
                                        className="conversation-card__avatar"
                                        aria-hidden="true"
                                    >
                                        <UserAvatarIcon className="conversation-card__avatar-icon" />
                                    </span>

                                    <span className="conversation-card__content">
                                        <span className="conversation-card__header">
                                            <span className="conversation-card__name">
                                                {getConversationName(conversation)}
                                            </span>

                                            <span className="conversation-card__time">
                                                {conversation.last_message
                                                    ? formatMessageTime(
                                                        conversation.last_message
                                                            .created_at
                                                    )
                                                    : '—'}
                                            </span>
                                        </span>

                                        <span className="conversation-card__preview">
                                            {conversation.last_message?.text ??
                                                'Сообщений пока нет'}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </aside>

                <div className="chat-panel">
                    <header className="chat-header">
                        <h2 className="chat-header__name">
                            {activeConversation
                                ? getConversationName(
                                    activeConversation
                                )
                                : 'Выберите переписку'}
                        </h2>

                        <p className="chat-header__subject">
                            Тема обращения
                        </p>
                    </header>

                    <div
                        className="chat-body"
                        aria-label="Переписка"
                    >
                        <div className="chat-date-divider">
                            <span>Сегодня</span>
                        </div>

                        {isLoadingMessages ? (
                            <p className="text-muted">
                                Сообщения загружаются...
                            </p>
                        ) : null}

                        {!isLoadingMessages &&
                            activeConversationId !== null &&
                            messages.length === 0 ? (
                            <p className="text-muted">
                                Сообщений пока нет.
                            </p>
                        ) : null}

                        {messages.map(message => {
                            const isMine =
                                message.sender_id === currentUserId;

                            return (
                                <div
                                    className={
                                        `chat-message ${isMine
                                            ? 'chat-message--teacher'
                                            : 'chat-message--student'
                                        }`
                                    }
                                    key={message.id}
                                >
                                    {!isMine ? (
                                        <span
                                            className="chat-message__avatar"
                                            aria-hidden="true"
                                        >
                                            <UserAvatarIcon className="chat-message__avatar-icon" />
                                        </span>
                                    ) : null}

                                    <div className="chat-message__content">
                                        <span className="chat-message__time">
                                            {formatMessageTime(
                                                message.created_at
                                            )}
                                        </span>

                                        <div className="chat-message__bubble">
                                            {message.text}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        <div ref={messagesEndRef} />
                    </div>

                    <form
                        className="chat-form"
                        onSubmit={handleSendMessage}
                    >
                        <button
                            className="chat-form__attach"
                            type="button"
                            aria-label="Прикрепить файл"
                            title="Вложения в сообщениях пока не поддерживаются"
                            disabled
                        >
                            📎
                        </button>

                        <input
                            className="chat-form__input"
                            value={messageText}
                            onChange={event =>
                                setMessageText(event.target.value)
                            }
                            placeholder="Введите сообщение..."
                            aria-label="Введите сообщение"
                            autoComplete="off"
                            disabled={
                                activeConversationId === null ||
                                isSending
                            }
                        />

                        <button
                            className="chat-form__send"
                            type="submit"
                            aria-label="Отправить сообщение"
                            disabled={
                                activeConversationId === null ||
                                !messageText.trim() ||
                                isSending
                            }
                        >
                            {isSending ? '…' : '➤'}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}