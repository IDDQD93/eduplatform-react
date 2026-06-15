import type { Question } from '../types';
import type {
    BackendQuestionType,
    QuestionCreate,
    QuestionOut,
} from '../api/questions';

function mapQuestionTypeToBackend(type: Question['type']): BackendQuestionType {
    if (type === 'multiple') return 'multi';
    if (type === 'short') return 'short_text';
    return 'single';
}

function mapQuestionTypeFromBackend(type: BackendQuestionType): Question['type'] {
    if (type === 'multi') return 'multiple';
    if (type === 'short_text') return 'short';
    return 'single';
}

export function toBackendQuestion(
    question: Question,
    order: number
): QuestionCreate {
    const type = mapQuestionTypeToBackend(question.type);

    if (question.type === 'short') {
        return {
            order,
            text: question.title || `Вопрос ${order}`,
            type,
            options: null,
            correct_answer: question.answer,
            points: 1,
            short_text_match: 'exact',
        };
    }

    const options = question.options.map(option => option.text);

    const correctOptions = question.options
        .filter(option => option.isCorrect)
        .map(option => option.text);

    return {
        order,
        text: question.title || `Вопрос ${order}`,
        type,
        options,
        correct_answer:
            question.type === 'single'
                ? correctOptions[0] ?? ''
                : correctOptions,
        points: 1,
        short_text_match: 'exact',
    };
}

export function fromBackendQuestion(question: QuestionOut): Question {
    const type = mapQuestionTypeFromBackend(question.type);
    const correctAnswer = question.correct_answer;

    if (type === 'short') {
        return {
            id: question.id,
            title: question.text,
            type,
            answer: String(correctAnswer ?? ''),
            options: [],
        };
    }

    const correctValues = Array.isArray(correctAnswer)
        ? correctAnswer.map(String)
        : [String(correctAnswer ?? '')];

    return {
        id: question.id,
        title: question.text,
        type,
        answer: '',
        options: (question.options ?? []).map((optionText, index) => ({
            id: question.id * 1000 + index + 1,
            text: optionText,
            isCorrect: correctValues.includes(optionText),
        })),
    };
}