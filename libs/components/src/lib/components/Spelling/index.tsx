import { selectComposeInputByChannelId, selectCurrentUserId, selectLastMessageByChannelId, useAppSelector } from '@mezon/store';
import { CHANNEL_INPUT_ID, generateE2eId, type RequestInput } from '@mezon/utils';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getGrammarClient } from './grammar_client';
import { getQuickReplyTarget, normalizeQuickReplies } from './quickReplyEligibility';

const DEBOUNCE_DELAY = 120;
const MAX_QUICK_REPLIES = 6;

type Suggestions = {
	channelId: string;
	targetId: string;
	targetText: string;
	replies: string[];
};

const EMPTY_SUGGESTIONS: Suggestions = { channelId: '', targetId: '', targetText: '', replies: [] };

const Spelling = ({
	channelId,
	updateDraft,
	isQuickReply,
	wrap = false
}: {
	channelId: string;
	isQuickReply?: boolean;
	updateDraft: React.MutableRefObject<((input: RequestInput) => void) | null>;
	wrap?: boolean;
}) => {
	const { t } = useTranslation('setting');
	const draftRequest = useAppSelector((state) => selectComposeInputByChannelId(state, channelId));
	const lastMessage = useAppSelector((state) => selectLastMessageByChannelId(state, channelId));
	const currentUserId = useAppSelector(selectCurrentUserId);

	const target = useMemo(() => getQuickReplyTarget(lastMessage, currentUserId), [lastMessage, currentUserId]);
	const targetId = target?.id;
	const targetText = target?.text;

	const [suggestions, setSuggestions] = useState<Suggestions>(EMPTY_SUGGESTIONS);
	const [dismissedKey, setDismissedKey] = useState<string | null>(null);
	const [focusIndex, setFocusIndex] = useState(0);
	const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const requestTokenRef = useRef(0);

	// Keyed on id + text so an edited message can get fresh suggestions after a dismissal.
	const targetKey = targetId && targetText ? `${targetId}\n${targetText}` : null;
	const isDismissed = !!targetKey && dismissedKey === targetKey;
	const hasDraftText = !!draftRequest?.valueTextInput?.trim();
	const isCurrentTarget = suggestions.channelId === channelId && suggestions.targetId === targetId && suggestions.targetText === targetText;
	const replies = isCurrentTarget ? suggestions.replies : [];
	const repliesKey = replies.join('\n');

	useEffect(() => {
		setSuggestions(EMPTY_SUGGESTIONS);
		setDismissedKey(null);
		setFocusIndex(0);
		requestTokenRef.current += 1;
	}, [channelId]);

	useEffect(() => {
		setFocusIndex(0);
	}, [channelId, targetId, targetText, repliesKey]);

	useEffect(() => {
		if (!isQuickReply || !targetId || !targetText || isDismissed) {
			return;
		}

		const token = ++requestTokenRef.current;
		const timeoutId = setTimeout(() => {
			const process = async () => {
				try {
					const client = await getGrammarClient();
					if (requestTokenRef.current !== token) {
						return;
					}
					const quickReplies = await client.suggestQuickRepliesAsync(targetText, MAX_QUICK_REPLIES);
					if (requestTokenRef.current !== token) {
						return;
					}
					setSuggestions({ channelId, targetId, targetText, replies: normalizeQuickReplies(quickReplies, MAX_QUICK_REPLIES) });
				} catch (error) {
					if (requestTokenRef.current !== token) {
						return;
					}
					console.error('[QuickReply] Processing failed:', error);
					setSuggestions({ channelId, targetId, targetText, replies: [] });
				}
			};

			void process();
		}, DEBOUNCE_DELAY);

		return () => {
			clearTimeout(timeoutId);
			if (requestTokenRef.current === token) {
				requestTokenRef.current += 1;
			}
		};
	}, [isQuickReply, channelId, targetId, targetText, isDismissed]);

	const handleQuickReply = (reply: string) => {
		updateDraft?.current?.({
			...draftRequest,
			content: reply,
			valueTextInput: reply
		});
		requestAnimationFrame(() => {
			const input = document.getElementById(CHANNEL_INPUT_ID);

			if (!input) return;

			input.focus();
			const selection = window.getSelection();
			selection?.selectAllChildren(input);
			selection?.collapseToEnd();
		});
	};

	const handleToolbarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		const count = replies.length;
		if (!count || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
			return;
		}

		const currentIndex = Math.min(focusIndex, count - 1);
		let nextIndex: number;

		switch (event.key) {
			case 'ArrowRight':
				nextIndex = (currentIndex + 1) % count;
				break;
			case 'ArrowLeft':
				nextIndex = (currentIndex - 1 + count) % count;
				break;
			case 'Home':
				nextIndex = 0;
				break;
			case 'End':
				nextIndex = count - 1;
				break;
			case 'Escape':
				event.preventDefault();
				event.stopPropagation();
				setDismissedKey(targetKey);
				setSuggestions(EMPTY_SUGGESTIONS);
				document.getElementById(CHANNEL_INPUT_ID)?.focus();
				return;
			default:
				return;
		}

		event.preventDefault();
		setFocusIndex(nextIndex);
		chipRefs.current[nextIndex]?.focus();
	};

	if (!isQuickReply || !replies.length || hasDraftText || isDismissed) {
		return null;
	}

	const activeIndex = Math.min(focusIndex, replies.length - 1);

	return (
		<div
			role="toolbar"
			aria-label={t('chat.quickRepliesToolbar')}
			aria-orientation="horizontal"
			onKeyDown={handleToolbarKeyDown}
			data-e2e={generateE2eId('chat.quick_reply.toolbar')}
			className={
				wrap
					? 'w-full min-h-10 px-4 pb-2 flex flex-wrap items-center justify-end gap-2'
					: 'w-full h-10 px-4 pb-2 flex items-center justify-end gap-2 overflow-x-auto scrollbar-none'
			}
		>
			{replies.map((reply, index) => (
				<button
					onClick={() => handleQuickReply(reply)}
					onFocus={() => setFocusIndex(index)}
					key={reply}
					ref={(element) => {
						chipRefs.current[index] = element;
					}}
					type="button"
					tabIndex={index === activeIndex ? 0 : -1}
					data-e2e={generateE2eId('chat.quick_reply.chip', String(index))}
					className="shrink-0 h-7 px-3 rounded-full text-sm whitespace-nowrap border border-blue-500 bg-blue-400 bg-opacity-25 text-blue-400 hover:bg-blue-500 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
				>
					{reply}
				</button>
			))}
		</div>
	);
};

export default Spelling;
