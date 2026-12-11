import { TypeMessage } from '@mezon/utils';

const DELETED_MESSAGE_PLACEHOLDER = 'Original message was deleted';

export type QuickReplyTarget = {
	id: string;
	text: string;
};

export type QuickReplyMessage = {
	id?: string;
	sender_id?: string;
	code?: number;
	content?: {
		t?: string;
		components?: unknown[];
	} | null;
};

export const getQuickReplyTarget = (message: QuickReplyMessage | null | undefined, currentUserId: string): QuickReplyTarget | null => {
	if (!message?.id || !message.sender_id || !currentUserId || message.sender_id === currentUserId) {
		return null;
	}

	if (message.code !== TypeMessage.Chat) {
		return null;
	}

	if (message.content?.components?.length) {
		return null;
	}

	const raw = message.content?.t;
	const text = typeof raw === 'string' ? raw.trim() : '';
	if (!text || text === DELETED_MESSAGE_PLACEHOLDER) {
		return null;
	}

	return { id: message.id, text };
};

export const normalizeQuickReplies = (replies: readonly (string | null | undefined)[] | null | undefined, max: number): string[] => {
	if (!replies?.length || max <= 0) {
		return [];
	}

	const seen = new Set<string>();
	const normalized: string[] = [];

	for (const reply of replies) {
		const trimmed = reply?.trim();
		if (!trimmed) {
			continue;
		}

		const key = trimmed.toLowerCase();
		if (seen.has(key)) {
			continue;
		}

		seen.add(key);
		normalized.push(trimmed);

		if (normalized.length >= max) {
			break;
		}
	}

	return normalized;
};
