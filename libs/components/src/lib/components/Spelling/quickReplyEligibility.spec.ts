import { describe, expect, it, jest } from '@jest/globals';
import { getQuickReplyTarget, normalizeQuickReplies } from './quickReplyEligibility';

jest.mock('@mezon/utils', () => ({ TypeMessage: { Chat: 0 } }), { virtual: true });

const baseMessage = {
	id: 'message-1',
	sender_id: 'other-user',
	code: 0,
	content: { t: '  hello there  ' }
};

describe('getQuickReplyTarget', () => {
	it('returns the target id and trimmed text for a normal incoming message', () => {
		expect(getQuickReplyTarget(baseMessage, 'current-user')).toEqual({ id: 'message-1', text: 'hello there' });
	});

	it('returns null when there is no message', () => {
		expect(getQuickReplyTarget(null, 'current-user')).toBeNull();
		expect(getQuickReplyTarget(undefined, 'current-user')).toBeNull();
	});

	it('returns null when the sender is the current user', () => {
		expect(getQuickReplyTarget({ ...baseMessage, sender_id: 'current-user' }, 'current-user')).toBeNull();
	});

	it('returns null when the message has no sender id', () => {
		expect(getQuickReplyTarget({ ...baseMessage, sender_id: undefined }, 'current-user')).toBeNull();
	});

	it('returns null when the current user id is unknown', () => {
		expect(getQuickReplyTarget(baseMessage, '')).toBeNull();
	});

	it.each([1, 3, 4, 5, 8, 9, 10, 12, 16, 18])('returns null for non-chat message code %i', (code) => {
		expect(getQuickReplyTarget({ ...baseMessage, code }, 'current-user')).toBeNull();
	});

	it('returns null when the message carries bot components', () => {
		expect(getQuickReplyTarget({ ...baseMessage, content: { t: 'pick one', components: [{ type: 'button' }] } }, 'current-user')).toBeNull();
	});

	it('returns null when the text is empty or whitespace only', () => {
		expect(getQuickReplyTarget({ ...baseMessage, content: {} }, 'current-user')).toBeNull();
		expect(getQuickReplyTarget({ ...baseMessage, content: { t: '   ' } }, 'current-user')).toBeNull();
	});

	it('returns null instead of throwing when the text is not a string', () => {
		const content = { t: 42 } as unknown as { t: string };
		expect(getQuickReplyTarget({ ...baseMessage, content }, 'current-user')).toBeNull();
	});

	it('returns null for the deleted-message placeholder', () => {
		expect(getQuickReplyTarget({ ...baseMessage, content: { t: 'Original message was deleted' } }, 'current-user')).toBeNull();
	});
});

describe('normalizeQuickReplies', () => {
	it('trims entries and drops empty ones', () => {
		expect(normalizeQuickReplies(['  yes ', '', '   ', 'no'], 6)).toEqual(['yes', 'no']);
	});

	it('deduplicates case-insensitively keeping the first occurrence', () => {
		expect(normalizeQuickReplies(['Yes', 'yes', 'YES', 'No'], 6)).toEqual(['Yes', 'No']);
	});

	it('caps the result at the requested maximum', () => {
		expect(normalizeQuickReplies(['a', 'b', 'c', 'd'], 2)).toEqual(['a', 'b']);
	});

	it('returns an empty list for empty input or a non-positive maximum', () => {
		expect(normalizeQuickReplies(null, 6)).toEqual([]);
		expect(normalizeQuickReplies(undefined, 6)).toEqual([]);
		expect(normalizeQuickReplies([], 6)).toEqual([]);
		expect(normalizeQuickReplies(['a'], 0)).toEqual([]);
	});
});
