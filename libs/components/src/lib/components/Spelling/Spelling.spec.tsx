/** @jest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { CHANNEL_INPUT_ID } from '@mezon/utils';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { getGrammarClient } from './grammar_client';
import Spelling from './index';

type Draft = { valueTextInput: string; content: string };
type Message = { id: string; sender_id: string; code: number; content: { t?: string; components?: unknown[] } };
type GrammarClient = Awaited<ReturnType<typeof getGrammarClient>>;

let mockDraft: Draft | null = null;
let mockLastMessage: Message | null = null;
let mockCurrentUserId = 'user-me';

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock(
	'@mezon/store',
	() => ({
		selectComposeInputByChannelId: () => mockDraft,
		selectLastMessageByChannelId: () => mockLastMessage,
		selectCurrentUserId: () => mockCurrentUserId,
		useAppSelector: (selector: (state: unknown) => unknown) => selector({})
	}),
	{ virtual: true }
);
jest.mock(
	'@mezon/utils',
	() => ({
		CHANNEL_INPUT_ID: 'editorReactMentionChannel',
		TypeMessage: { Chat: 0 },
		generateE2eId: (path: string, identifier = '') => [...path.split('.'), identifier].filter(Boolean).join('-')
	}),
	{ virtual: true }
);
jest.mock('./grammar_client', () => ({ getGrammarClient: jest.fn() }));

const mockGetGrammarClient = jest.mocked(getGrammarClient);
const mockSuggestQuickReplies = jest.fn<(text: string, max: number) => Promise<string[]>>();

const DEBOUNCE_DELAY = 120;

const spellingElement = (updateDraft: { current: ((input: Draft) => void) | null }, props: { channelId?: string; isQuickReply?: boolean } = {}) => (
	<Spelling channelId={props.channelId ?? 'channel-1'} isQuickReply={props.isQuickReply ?? true} updateDraft={updateDraft} />
);

const renderSpelling = (props: { channelId?: string; isQuickReply?: boolean } = {}) => {
	const updateDraft = jest.fn<(input: Draft) => void>();
	const view = render(spellingElement({ current: updateDraft }, props));
	return { ...view, updateDraft };
};

const flushSuggestions = async () => {
	await act(async () => {
		jest.advanceTimersByTime(DEBOUNCE_DELAY);
	});
};

const toolbar = () => screen.queryByRole('toolbar');
const chipButtons = () => screen.queryAllByRole('button');
const chipLabels = () => chipButtons().map((button) => button.textContent);
const composer = () => document.getElementById(CHANNEL_INPUT_ID) as HTMLInputElement;

beforeEach(() => {
	jest.useFakeTimers();
	mockDraft = null;
	mockLastMessage = { id: 'message-1', sender_id: 'other-user', code: 0, content: { t: 'hello there' } };
	mockCurrentUserId = 'user-me';
	mockSuggestQuickReplies.mockReset();
	mockGetGrammarClient.mockReset();
	mockSuggestQuickReplies.mockResolvedValue(['Hi', 'Hello']);
	mockGetGrammarClient.mockResolvedValue({
		suggestQuickRepliesAsync: mockSuggestQuickReplies
	} as unknown as GrammarClient);

	const input = document.createElement('input');
	input.id = CHANNEL_INPUT_ID;
	document.body.appendChild(input);
});

afterEach(() => {
	jest.useRealTimers();
	document.getElementById(CHANNEL_INPUT_ID)?.remove();
});

describe('Spelling quick replies', () => {
	it('shows normalized suggestions for the last incoming message', async () => {
		mockSuggestQuickReplies.mockResolvedValue([' Hi ', 'hi', '', 'Hello']);
		renderSpelling();
		await flushSuggestions();
		expect(mockSuggestQuickReplies).toHaveBeenCalledWith('hello there', 6);
		expect(chipLabels()).toEqual(['Hi', 'Hello']);
	});

	it('does not suggest replies for your own message', async () => {
		mockLastMessage = { id: 'message-1', sender_id: 'user-me', code: 0, content: { t: 'my own message' } };
		renderSpelling();
		await flushSuggestions();
		expect(mockGetGrammarClient).not.toHaveBeenCalled();
		expect(toolbar()).toBeNull();
	});

	it('does not recompute while typing, including before the first result resolves', async () => {
		let resolveReplies: (replies: string[]) => void = () => undefined;
		mockSuggestQuickReplies.mockReturnValueOnce(
			new Promise<string[]>((resolve) => {
				resolveReplies = resolve;
			})
		);

		const { rerender, updateDraft } = renderSpelling();
		await flushSuggestions();
		expect(mockSuggestQuickReplies).toHaveBeenCalledTimes(1);

		mockDraft = { valueTextInput: 'x', content: 'x' };
		rerender(spellingElement({ current: updateDraft }));
		await flushSuggestions();
		expect(mockSuggestQuickReplies).toHaveBeenCalledTimes(1);
		expect(toolbar()).toBeNull();

		mockDraft = { valueTextInput: 'xy', content: 'xy' };
		rerender(spellingElement({ current: updateDraft }));

		await act(async () => {
			resolveReplies(['Hi']);
		});
		await flushSuggestions();
		expect(mockSuggestQuickReplies).toHaveBeenCalledTimes(1);

		mockDraft = null;
		rerender(spellingElement({ current: updateDraft }));
		expect(chipLabels()).toEqual(['Hi']);
	});

	it('hides the old chips when the last message is edited and shows the new ones when they arrive', async () => {
		const { rerender, updateDraft } = renderSpelling();
		await flushSuggestions();
		expect(chipLabels()).toEqual(['Hi', 'Hello']);

		let resolveSecond: (replies: string[]) => void = () => undefined;
		mockSuggestQuickReplies.mockReturnValueOnce(
			new Promise<string[]>((resolve) => {
				resolveSecond = resolve;
			})
		);

		mockLastMessage = { id: 'message-1', sender_id: 'other-user', code: 0, content: { t: 'hello there, edited' } };
		rerender(spellingElement({ current: updateDraft }));
		expect(toolbar()).toBeNull();

		await flushSuggestions();
		expect(mockSuggestQuickReplies).toHaveBeenLastCalledWith('hello there, edited', 6);
		expect(toolbar()).toBeNull();

		await act(async () => {
			resolveSecond(['Edited reply']);
		});
		expect(chipLabels()).toEqual(['Edited reply']);
	});

	it('drops stale results when the target message changes', async () => {
		let resolveFirst: (replies: string[]) => void = () => undefined;
		const firstPromise = new Promise<string[]>((resolve) => {
			resolveFirst = resolve;
		});
		mockSuggestQuickReplies.mockReturnValueOnce(firstPromise).mockResolvedValueOnce(['Second']);

		const { rerender, updateDraft } = renderSpelling();
		await flushSuggestions();

		mockLastMessage = { id: 'message-2', sender_id: 'other-user', code: 0, content: { t: 'second message' } };
		rerender(spellingElement({ current: updateDraft }));
		await flushSuggestions();

		await act(async () => {
			resolveFirst(['Stale']);
		});

		expect(chipLabels()).not.toContain('Stale');
		expect(chipLabels()).toEqual(['Second']);
	});

	it('does not run inference for a superseded request when the client load resolves late', async () => {
		let resolveClient: (client: GrammarClient) => void = () => undefined;
		mockGetGrammarClient.mockReturnValueOnce(
			new Promise<GrammarClient>((resolve) => {
				resolveClient = resolve;
			})
		);
		mockSuggestQuickReplies.mockResolvedValue(['Second']);

		const { rerender, updateDraft } = renderSpelling();
		await flushSuggestions();
		expect(mockSuggestQuickReplies).not.toHaveBeenCalled();

		mockLastMessage = { id: 'message-2', sender_id: 'other-user', code: 0, content: { t: 'second message' } };
		rerender(spellingElement({ current: updateDraft }));

		await act(async () => {
			resolveClient({ suggestQuickRepliesAsync: mockSuggestQuickReplies } as unknown as GrammarClient);
		});

		expect(mockSuggestQuickReplies).not.toHaveBeenCalled();

		await flushSuggestions();
		expect(mockSuggestQuickReplies).toHaveBeenCalledTimes(1);
		expect(mockSuggestQuickReplies).toHaveBeenCalledWith('second message', 6);
	});

	it('inserts the chip text into the draft when clicked', async () => {
		const { updateDraft } = renderSpelling();
		await flushSuggestions();
		fireEvent.click(screen.getByRole('button', { name: 'Hi' }));
		expect(updateDraft).toHaveBeenCalledWith({ content: 'Hi', valueTextInput: 'Hi' });
	});

	it('moves focus between chips with ArrowLeft/ArrowRight/Home/End and keeps exactly one chip tabbable', async () => {
		renderSpelling();
		await flushSuggestions();
		const chips = chipButtons();
		expect(chips).toHaveLength(2);
		expect(chips[0].tabIndex).toBe(0);
		expect(chips[1].tabIndex).toBe(-1);
		expect(chips.filter((chip) => chip.tabIndex === 0)).toHaveLength(1);

		fireEvent.keyDown(toolbar() as HTMLElement, { key: 'ArrowRight' });
		expect(document.activeElement).toBe(chips[1]);
		expect(chips[1].tabIndex).toBe(0);
		expect(chips[0].tabIndex).toBe(-1);

		fireEvent.keyDown(toolbar() as HTMLElement, { key: 'ArrowLeft' });
		expect(document.activeElement).toBe(chips[0]);

		fireEvent.keyDown(toolbar() as HTMLElement, { key: 'End' });
		expect(document.activeElement).toBe(chips[1]);

		fireEvent.keyDown(toolbar() as HTMLElement, { key: 'Home' });
		expect(document.activeElement).toBe(chips[0]);
	});

	it('starts arrow navigation from the chip that actually has focus', async () => {
		renderSpelling();
		await flushSuggestions();
		const chips = chipButtons();

		act(() => chips[1].focus());
		expect(document.activeElement).toBe(chips[1]);

		fireEvent.keyDown(toolbar() as HTMLElement, { key: 'ArrowLeft' });
		expect(document.activeElement).toBe(chips[0]);
	});

	it('dismisses the toolbar with Escape, focuses the composer and stops the event reaching document', async () => {
		const documentKeyDown = jest.fn();
		document.addEventListener('keydown', documentKeyDown);
		try {
			renderSpelling();
			await flushSuggestions();
			expect(toolbar()).not.toBeNull();

			const notCancelled = fireEvent.keyDown(toolbar() as HTMLElement, { key: 'Escape' });

			expect(notCancelled).toBe(false);
			expect(toolbar()).toBeNull();
			expect(document.activeElement).toBe(composer());
			expect(documentKeyDown).not.toHaveBeenCalled();
		} finally {
			document.removeEventListener('keydown', documentKeyDown);
		}
	});

	it('ignores arrow keys pressed with a modifier', async () => {
		renderSpelling();
		await flushSuggestions();
		const chips = chipButtons();
		act(() => chips[0].focus());
		for (const modifier of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']) {
			const notCancelled = fireEvent.keyDown(toolbar() as HTMLElement, { key: 'ArrowRight', [modifier]: true });
			expect(notCancelled).toBe(true);
			expect(document.activeElement).toBe(chips[0]);
		}
	});

	it('keeps a dismissal for the same message but shows suggestions again once it is edited', async () => {
		mockSuggestQuickReplies.mockResolvedValueOnce(['Hi', 'Hello']).mockResolvedValueOnce(['Edited reply']);
		const { rerender, updateDraft } = renderSpelling();
		await flushSuggestions();
		fireEvent.keyDown(toolbar() as HTMLElement, { key: 'Escape' });
		expect(toolbar()).toBeNull();

		rerender(spellingElement({ current: updateDraft }));
		await flushSuggestions();
		expect(toolbar()).toBeNull();
		expect(mockSuggestQuickReplies).toHaveBeenCalledTimes(1);

		mockLastMessage = { id: 'message-1', sender_id: 'other-user', code: 0, content: { t: 'hello there, edited' } };
		rerender(spellingElement({ current: updateDraft }));
		await flushSuggestions();
		expect(chipLabels()).toEqual(['Edited reply']);
	});
});
