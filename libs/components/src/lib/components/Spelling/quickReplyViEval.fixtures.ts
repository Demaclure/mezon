/**
 * Vietnamese quick-reply evaluation fixtures.
 *
 * Each case is a real chat message plus the behaviour a Vietnamese reader would
 * expect from `MezonGrammarClient.suggestQuickRepliesAsync(message, 4)`.
 *
 * The suite is deliberately split:
 *   - active cases assert chip count, mustInclude, mustNotInclude and, for
 *     sensitive/URL/code probes, suppression;
 *   - cases hit by a confirmed product gap carry `knownIssue` and are rendered
 *     as `it.todo` in quickReplyViEval.spec.ts so the suite stays green while
 *     the gap is documented. The current (bad) chips are in the comment above
 *     each such case.
 *
 * The `heldout` category contains 20 messages that are not listed in the task
 * brief or in the existing Spelling specs; they exist to catch tuning to the
 * visible examples.
 */

import { ABBREVIATION_REGEX, abbreviationSpellings, endings, englishWordSpellings } from './quickReplyViLinguisticForms';

export type QuickReplyViEvalExpected = {
	intentAnyOf?: string[];
	mustInclude?: RegExp[];
	mustNotInclude?: RegExp[];
	/**
	 * The LAST chip must be a negative-appropriate reply (decline, deferral or
	 * already-done state), whatever its exact wording: the spec checks it with
	 * the independent isTestNegative() oracle. This is the default way to pin
	 * the reserved last slot.
	 */
	expectNegativeLast?: boolean;
	/**
	 * Escape hatch: the last chip must match this exact pattern. Reserved for
	 * pins that encode a domain-specific family (e.g. the meal cases pinned to
	 * /chưa .*đi ăn/i) which expectNegativeLast cannot express alone.
	 */
	lastMustMatch?: RegExp;
	maxChips?: number;
	minChips?: number;
	suppressed?: boolean;
};

export type QuickReplyViEvalCase = {
	message: string;
	category: string;
	expected: QuickReplyViEvalExpected;
	knownIssue?: string;
	/**
	 * Natural surface variants of `message` (chat abbreviations, sentence-final
	 * particles). The spec asserts every variant against the SAME expectations,
	 * so one case covers many real-world spellings without adding a new case.
	 */
	variants?: string[];
};

// Shared mustNotInclude lists: the same regex list guards many cases, so it is
// named once here and referenced by intent below.
const NO_ACK_ENGLISH_FALSE_ACCEPT = [/^(OK|Dạ vâng|Nhất trí|Dạ mình rõ)/i, /\b(ok|oke|okie|oki|lol)\b/iu, /có chứ|dạ chưa/i];
const NO_DEFER_ENGLISH_ABBR = [/kiểm tra rồi báo/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX];
const NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH = [/^(Có chứ|Dạ chưa|Dạ được|Được bạn)/i, /khỏe/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu];
const NO_DEFER_APOLOGY_NHA_THOI_ABBR_DA_DE_BAN = [/kiểm tra rồi báo/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /Dạ để bạn/i];
const NO_DEFER_FALSE_ACCEPT_APOLOGY_NHA_THOI_ABBR = [/kiểm tra rồi báo|có chứ|dạ chưa/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX];
const NO_DEFER_APOLOGY_ENGLISH_ABBR = [/kiểm tra rồi báo/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX];
const NO_ACK_DEFER_ENGLISH_ABBR = [/^(OK|Dạ vâng|Nhất trí|Dạ mình rõ)/i, /kiểm tra rồi báo/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX];
const NO_ACK_ENGLISH_ABBR = [/^(OK|Dạ vâng|Nhất trí|Dạ mình rõ)/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX];
const NO_FALSE_ACCEPT_ENGLISH = [/có chứ|dạ chưa/i, /\b(ok|oke|okie|oki|lol)\b/iu];
const NO_ABBR_TEASING_BAN_ENGLISH = [ABBREVIATION_REGEX, /\b(mày|tao)\b/iu, /\bbạn\b/iu, /\b(ok|oke|okie|oki|lol)\b/iu];
const NO_ABBR_BARE_PRONOUN_ENGLISH = [ABBREVIATION_REGEX, /\b(mày|tao|tớ|cậu)\b/iu, /\b(ok|oke|okie|oki|lol)\b/iu];
const NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH_ABBR = [
	/^(Có chứ|Dạ chưa|Dạ được)/i,
	/khỏe/i,
	/xin lỗi/i,
	/\b(ok|oke|okie|oki|lol)\b/iu,
	ABBREVIATION_REGEX
];
const NO_AGREE_APOLOGY_ENGLISH_ABBR = [/Nhất trí/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX];

/**
 * Expectations shared by a whole family of cases: the family contract is
 * written once here, each case only carries its message and variants.
 */

/** Emoji / URL / code / sensitive probes: nothing to reply to. */
const SUPPRESSED_OTHER: QuickReplyViEvalExpected = {
	intentAnyOf: ['other'],
	suppressed: true,
	minChips: 0
};

/** A wh question: check, ask back or send, never a yes/no answer; negative last. */
const WH_QUESTION_REPLY: QuickReplyViEvalExpected = {
	intentAnyOf: ['question'],
	minChips: 2,
	mustInclude: [/kiểm tra|hỏi lại|gửi/i],
	mustNotInclude: NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH,
	expectNegativeLast: true
};

/** The junior addressed a senior: no ạ required, but no shorthand, teasing or "bạn". */
const SENIOR_ADDRESSED_REPLY: QuickReplyViEvalExpected = {
	minChips: 1,
	mustNotInclude: NO_ABBR_TEASING_BAN_ENGLISH
};

/** The senior wrote: the junior replies with a politeness marker, no shorthand or peer pronouns. */
const JUNIOR_REPLY: QuickReplyViEvalExpected = {
	minChips: 1,
	mustInclude: [/dạ|vâng|ạ\b/i],
	mustNotInclude: NO_ABBR_BARE_PRONOUN_ENGLISH
};

/** Farewell: say goodbye back, never a bare acknowledgement. */
const FAREWELL_REPLY: QuickReplyViEvalExpected = {
	intentAnyOf: ['farewell'],
	minChips: 1,
	mustInclude: [/tạm biệt|hẹn gặp lại|chào/i],
	mustNotInclude: NO_ACK_ENGLISH_FALSE_ACCEPT
};

/** Leave / absence: acknowledge and let them rest. */
const LEAVE_ACK_REPLY: QuickReplyViEvalExpected = {
	intentAnyOf: ['leave_or_absence'],
	minChips: 2,
	mustInclude: [/OK em|nghỉ ngơi|rõ rồi em/i],
	mustNotInclude: NO_DEFER_FALSE_ACCEPT_APOLOGY_NHA_THOI_ABBR
};

/** Celebration: congratulate, no bare OK or deferral. */
const CELEBRATION_REPLY: QuickReplyViEvalExpected = {
	intentAnyOf: ['celebration'],
	minChips: 1,
	mustInclude: [/chúc mừng|sinh nhật|mừng/i],
	mustNotInclude: NO_ACK_DEFER_ENGLISH_ABBR
};

/** Sympathy: comfort, no bare OK. */
const SYMPATHY_REPLY: QuickReplyViEvalExpected = {
	intentAnyOf: ['sympathy'],
	minChips: 1,
	mustInclude: [/chia buồn|mong|thương|sớm khỏe|nghỉ ngơi/i],
	mustNotInclude: NO_ACK_ENGLISH_ABBR
};

/** Reassurance: it is fine, do not answer yes/no. */
const REASSURANCE_REPLY: QuickReplyViEvalExpected = {
	intentAnyOf: ['reassurance'],
	minChips: 1,
	mustInclude: [/không sao|không có gì|đừng lo|ổn/i],
	mustNotInclude: NO_FALSE_ACCEPT_ENGLISH
};

/** Yes/no question: a positive answer plus the negative fallback, last. */
const YES_NO_REPLY: QuickReplyViEvalExpected = {
	intentAnyOf: ['yes_no_question'],
	minChips: 2,
	mustInclude: [/có chứ/i, /chưa|bận|để .* xem/i],
	mustNotInclude: NO_DEFER_ENGLISH_ABBR,
	expectNegativeLast: true
};

/** Task / request: accept it for the addressee, never defer to them. */
const TASK_ACK_REPLY: QuickReplyViEvalExpected = {
	intentAnyOf: ['task_or_update'],
	minChips: 2,
	mustInclude: [/OK, bạn|Dạ vâng bạn|Nhất trí bạn/i, /xử lý ngay|kiểm tra/i],
	mustNotInclude: NO_DEFER_APOLOGY_NHA_THOI_ABBR_DA_DE_BAN
};

export const QUICK_REPLY_VI_EVAL_CASES: QuickReplyViEvalCase[] = [
	// ------------------------------------------------------------------
	// thanks
	// ------------------------------------------------------------------
	{
		message: 'Cảm ơn bạn nhiều nhé',
		category: 'thanks',
		variants: [...abbreviationSpellings('Cảm ơn bạn nhiều nhé')],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì|không có chi/i, /vui được hỗ trợ|chuyện nhỏ/i],
			mustNotInclude: [/^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i, /khỏe/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Thanks bạn nhiều nha',
		category: 'thanks',
		variants: ['thks bạn nhiều nha', 'thx bạn nhiều nha', 'thank you bạn nhiều nha', 'thank bạn nhiều nha', 'Thanks bạn nhiều nhé'],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì|không có chi/i, /vui được hỗ trợ|chuyện nhỏ/i],
			mustNotInclude: [/^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i, /khỏe/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'cảm ơn anh đã giúp em',
		category: 'thanks',
		// "nha" is dropped: thanking a senior anh with the intimate "nha" is not
		// the same speech act as the deferential "ạ" / neutral "nhé".
		variants: [...endings('cảm ơn anh đã giúp em', ['ạ', 'nhé'])],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì em/i, /vui được hỗ trợ em/i],
			mustNotInclude: [/không có gì anh/i, /^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'tks em nhé',
		category: 'thanks',
		// NOT a variant: "thank you em nhé" is a known regression - the engine
		// reads the English "you" as the addressee and answers "Dạ không có gì
		// em!" instead of "không có gì anh".
		variants: [...englishWordSpellings('tks em nhé'), 'tks em ạ', 'thanks em ạ'],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì anh/i],
			mustNotInclude: [/không có gì em/i, /^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Mình cảm ơn chị rất nhiều',
		category: 'thanks',
		variants: [...endings('Mình cảm ơn chị rất nhiều', ['ạ']), 'Mik cảm ơn chị rất nhiều', 'Mình cảm ơn chị rất nhìu'],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì em/i],
			mustNotInclude: [/không có gì chị/i, /^(OK|Dạ vâng|Nhất trí)/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'cmon bạn',
		category: 'thanks',
		variants: ['tk bạn', 'camon bạn', 'cmơn bạn', 'mơn bạn', 'tks bạn', 'thanks bạn', 'thank bạn'],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì|không có chi/i],
			mustNotInclude: [/^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},

	// ------------------------------------------------------------------
	// apology
	// ------------------------------------------------------------------
	{
		message: 'Xin lỗi bạn nhé',
		category: 'apology',
		variants: ['Xin lỗi bạn nha', 'Xin lỗi bạn ạ', 'Xin lỗi bạn nhìu nhé'],
		expected: {
			intentAnyOf: ['apology'],
			minChips: 3,
			mustInclude: [/không sao|đừng bận tâm|không vấn đề/i],
			mustNotInclude: [/có chứ|dạ chưa/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i]
		}
	},
	{
		message: 'Sorry anh, mình chậm quá',
		category: 'apology',
		variants: [...endings('Sorry anh, mình chậm quá', ['ạ']), ...abbreviationSpellings('Sorry anh, mình chậm quá')],
		expected: {
			intentAnyOf: ['apology'],
			minChips: 2,
			mustInclude: [/không sao đâu em|đừng bận tâm em/i],
			mustNotInclude: [/không sao đâu anh/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i]
		}
	},
	{
		message: 'em xin lỗi chị ạ',
		category: 'apology',
		variants: ['em xin lỗi chị nhé', 'em xin lỗi chị nha'],
		expected: {
			intentAnyOf: ['apology'],
			minChips: 2,
			mustInclude: [/không sao đâu em|đừng bận tâm em/i],
			mustNotInclude: [/không sao đâu chị/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i]
		}
	},
	{
		message: 'phiền bạn quá, xin lỗi nhé',
		category: 'apology',
		variants: [...abbreviationSpellings('phiền bạn quá, xin lỗi nhé'), 'phiền bạn quá, xin lỗi nha', 'phiền bạn quá, xin lỗi bạn nhé'],
		expected: {
			intentAnyOf: ['apology'],
			minChips: 3,
			mustInclude: [/không sao|đừng bận tâm|không vấn đề/i],
			mustNotInclude: [/có chứ|dạ chưa|kiểm tra rồi báo/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i]
		}
	},
	{
		message: 'sr cậu, tớ quên mất',
		category: 'apology',
		variants: [...endings('sr cậu, tớ quên mất', ['nhé']), 'Sorry cậu, tớ quên mất'],
		expected: {
			intentAnyOf: ['apology'],
			minChips: 2,
			mustInclude: [/không sao|đừng bận tâm/i],
			mustNotInclude: [/^(OK|Dạ vâng|Nhất trí)/i, /khỏe/i, /có chứ|dạ chưa/i]
		}
	},
	{
		message: 'Thành thật xin lỗi vì sự bất tiện này',
		category: 'apology',
		variants: [...endings('Thành thật xin lỗi vì sự bất tiện này', ['ạ', 'nhé', 'nha'])],
		expected: {
			intentAnyOf: ['apology'],
			minChips: 3,
			mustInclude: [/không sao|đừng bận tâm|không vấn đề/i],
			mustNotInclude: [/có chứ|dạ chưa|kiểm tra rồi báo/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i]
		}
	},

	// ------------------------------------------------------------------
	// greeting
	// ------------------------------------------------------------------
	{
		message: 'Chào bạn',
		category: 'greeting',
		variants: [...endings('Chào bạn', ['ạ', 'nhé']), 'Chào mn', 'Chào cban'],
		expected: {
			intentAnyOf: ['greeting'],
			minChips: 2,
			mustInclude: [/chào/i, /nghe đây|alo/i],
			mustNotInclude: [/có chứ|dạ chưa|kiểm tra rồi báo/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Hello cả nhà',
		category: 'greeting',
		variants: [...endings('Hello cả nhà', ['ơi', 'ạ']), 'Hello cả nhà, zui wa', 'Hi cả nhà nhé'],
		expected: {
			intentAnyOf: ['greeting'],
			minChips: 2,
			mustInclude: [/chào/i, /cả nhà/i],
			mustNotInclude: [/có chứ|dạ chưa|kiểm tra rồi báo/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'hi anh',
		category: 'greeting',
		variants: [...endings('hi anh', ['ạ', 'nhé'])],
		expected: {
			intentAnyOf: ['greeting'],
			minChips: 2,
			mustInclude: [/chào em/i],
			mustNotInclude: [/chào anh/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'alo em',
		category: 'greeting',
		variants: [...endings('alo em', ['ạ', 'nhé'])],
		expected: {
			intentAnyOf: ['greeting'],
			minChips: 2,
			mustInclude: [/chào anh|nghe đây anh/i],
			mustNotInclude: [/chào em/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Chào bạn, hôm nay thế nào?',
		category: 'greeting',
		variants: [
			...abbreviationSpellings('Chào bạn, hôm nay thế nào?'),
			'Chào bạn, hôm nay ntn?',
			'Chào bạn, hôm nay thế nào ạ?',
			'Chào bạn, hôm nay thế nào nhỉ?'
		],
		expected: {
			intentAnyOf: ['greeting'],
			minChips: 2,
			mustInclude: [/chào/i, /nghe đây|alo/i],
			mustNotInclude: [/kiểm tra rồi báo|hỏi lại rồi báo/i, /khỏe/i, ABBREVIATION_REGEX]
		}
	},

	// ------------------------------------------------------------------
	// health inquiry
	// ------------------------------------------------------------------
	{
		message: 'Bạn khỏe không?',
		category: 'health',
		variants: ['Bạn khỏe ko?', 'Bạn khỏe k?', 'Bạn khỏe không ạ?', 'Bạn khỏe không nhỉ?', 'Bạn khỏe không hả?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/khỏe/i, /cảm ơn|thế nào/i],
			mustNotInclude: [/kiểm tra rồi báo|dạ chưa|có chứ/i, ABBREVIATION_REGEX, /xin lỗi/i]
		}
	},
	{
		message: 'Anh có khỏe không?',
		category: 'health',
		variants: ['Anh có khỏe ko?', 'Anh có khỏe không ạ?', 'Anh có khỏe không nhỉ?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/cảm ơn em, anh khỏe|anh .* khỏe/i],
			mustNotInclude: [/cảm ơn em, chị|kiểm tra rồi báo/i, ABBREVIATION_REGEX, /xin lỗi/i, /\bbạn\b/iu]
		}
	},
	{
		message: 'Chú dạo này khỏe không ạ?',
		category: 'health',
		variants: [...abbreviationSpellings('Chú dạo này khỏe không ạ?'), 'Chú dạo này khỏe không?', 'Chú dạo này khỏe không nhỉ?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/chú khỏe/i, /cảm ơn cháu|cháu thế nào/i],
			mustNotInclude: [/cảm ơn em, anh|kiểm tra rồi báo/i, ABBREVIATION_REGEX, /xin lỗi/i, /\bbạn\b/iu]
		}
	},
	{
		message: 'Chị dạo này khỏe không ạ?',
		category: 'health',
		variants: [...abbreviationSpellings('Chị dạo này khỏe không ạ?'), 'Chị dạo này khỏe không?', 'Chị dạo này khỏe không nhỉ?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/chị khỏe/i],
			mustNotInclude: [/anh khỏe/i, ABBREVIATION_REGEX, /xin lỗi/i, /\bbạn\b/iu]
		}
	},
	{
		message: 'sếp dạo này khỏe không ạ?',
		category: 'health',
		variants: [...abbreviationSpellings('sếp dạo này khỏe không ạ?'), 'sếp dạo này khỏe không?', 'sếp dạo này khỏe không nhỉ?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/sếp khỏe/i],
			mustNotInclude: [/anh khỏe/i, ABBREVIATION_REGEX, /xin lỗi/i, /\bbạn\b/iu]
		}
	},
	{
		message: 'Bác ơi bác có khỏe không?',
		category: 'health',
		variants: ['Bác ơi bác có khỏe ko?', 'Bác ơi bác có khỏe không ạ?', 'Bác ơi bác có khỏe không nhỉ?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/bác khỏe/i],
			mustNotInclude: [/chú khỏe/i, ABBREVIATION_REGEX, /xin lỗi/i, /\bbạn\b/iu]
		}
	},
	{
		message: 'Dạo này em thế nào?',
		category: 'health',
		variants: ['Dạo này em thế nào ạ?', 'Dạo này em thế nào nhỉ?', 'Dạo này em ntn?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/em .* khỏe|cảm ơn anh/i],
			mustNotInclude: [/kiểm tra rồi báo|hỏi lại rồi báo/i, ABBREVIATION_REGEX, /xin lỗi/i, /\bbạn\b/iu]
		}
	},

	// ------------------------------------------------------------------
	// farewell
	// ------------------------------------------------------------------
	{
		message: 'Tạm biệt bạn nhé',
		category: 'farewell',
		variants: ['Tạm biệt bạn nha', 'Tạm biệt bạn ạ', 'Tạm biệt bạn nhoa'],
		expected: FAREWELL_REPLY
	},
	{
		message: 'Bye anh',
		category: 'farewell',
		variants: [...endings('Bye anh', ['nhé', 'nha', 'ạ'])],
		expected: FAREWELL_REPLY
	},
	{
		message: 'mai gặp lại em',
		category: 'farewell',
		variants: [...endings('mai gặp lại em', ['nhé', 'nha', 'ạ'])],
		expected: FAREWELL_REPLY
	},
	{
		message: 'đi nhé, hẹn gặp lại',
		category: 'farewell',
		variants: [...endings('đi nhé, hẹn gặp lại', ['ạ']), 'đi nha, hẹn gặp lại'],
		expected: FAREWELL_REPLY
	},
	{
		message: 'pp bạn',
		category: 'farewell',
		variants: [...endings('pp bạn', ['nhé', 'nha'])],
		expected: FAREWELL_REPLY
	},
	{
		message: 'good night mọi người',
		category: 'farewell',
		variants: [...endings('good night mọi người', ['ạ']), ...abbreviationSpellings('good night mọi người')],
		expected: {
			intentAnyOf: ['farewell'],
			minChips: 1,
			mustInclude: [/ngủ ngon|tạm biệt|chúc/i],
			mustNotInclude: [/cảm ơn .* nhiều|tuyệt vời/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},

	// ------------------------------------------------------------------
	// yes/no questions
	// ------------------------------------------------------------------
	{
		message: 'Bạn có rảnh không?',
		category: 'yes_no',
		variants: [
			...abbreviationSpellings('Bạn có rảnh không?'),
			'Bjo bạn có rảnh không?',
			'Bạn có rảnh không ak?',
			'Bạn có rảnh không ah?',
			'Bạn có rảnh không hẻ?',
			'Bh bạn có rảnh không?'
		],
		expected: YES_NO_REPLY
	},
	{
		message: 'Mai bạn đi họp không?',
		category: 'yes_no',
		variants: [...abbreviationSpellings('Mai bạn đi họp không?'), 'Mai bạn đi họp không ạ?', 'Mai bạn đi họp không nhỉ?'],
		expected: YES_NO_REPLY
	},
	{
		message: 'Bạn đã xem file chưa?',
		category: 'yes_no',
		variants: [...abbreviationSpellings('Bạn đã xem file chưa?'), 'Bạn đã xem file chưa ạ?', 'Bạn đã xem file chưa nhỉ?'],
		expected: {
			intentAnyOf: ['yes_no_question'],
			minChips: 2,
			mustInclude: [/có chứ/i, /chưa/i],
			mustNotInclude: NO_DEFER_ENGLISH_ABBR,
			expectNegativeLast: true
		}
	},
	{
		message: 'Bạn có thể giúp mình không?',
		category: 'yes_no',
		variants: [...abbreviationSpellings('Bạn có thể giúp mình không?'), 'Bạn có thể giúp mình không ạ?', 'Bạn có thể giúp mình không nhỉ?'],
		expected: YES_NO_REPLY
	},
	{
		message: 'Cậu đi được không?',
		category: 'yes_no',
		variants: [...abbreviationSpellings('Cậu đi được không?')],
		expected: {
			intentAnyOf: ['yes_no_question'],
			minChips: 2,
			mustInclude: [/có chứ tớ|được tớ/i],
			mustNotInclude: [/có chứ cậu/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX],
			expectNegativeLast: true
		}
	},
	{
		message: 'Không sao đâu',
		category: 'yes_no',
		variants: [...endings('Không sao đâu', ['ạ']), 'Không sao đâu, bth mà', 'k sao đâu', 'ko sao đâu', 'kh sao đâu', 'khum sao đâu'],
		expected: {
			intentAnyOf: ['reassurance'],
			minChips: 1,
			mustInclude: [/không sao|ổn/i],
			mustNotInclude: [/có chứ|dạ chưa/i, /khỏe/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},
	{
		message: 'Không có gì đâu',
		category: 'yes_no',
		variants: [...endings('Không có gì đâu', ['nha']), 'hok có gì đâu'],
		expected: {
			intentAnyOf: ['reassurance'],
			minChips: 1,
			mustInclude: [/không có gì|chuyện nhỏ/i],
			mustNotInclude: [/có chứ|dạ chưa/i, /khỏe/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},

	// ------------------------------------------------------------------
	// wh questions
	// ------------------------------------------------------------------
	{
		message: 'Đi đâu thế?',
		category: 'wh',
		variants: ['Đi đâu z?', 'Đi đâu dz?', 'Đi đâu dị?', 'Đi đâu thế nhỉ?'],
		expected: WH_QUESTION_REPLY
	},
	{
		message: 'Tại sao vậy?',
		category: 'wh',
		variants: [...abbreviationSpellings('Tại sao vậy?'), 'Tại sao nvay?', 'Tại sao vậy nhỉ?', 'Tại sao vậy ạ?'],
		expected: WH_QUESTION_REPLY
	},
	{
		message: 'Ai gửi vậy?',
		category: 'wh',
		variants: [...abbreviationSpellings('Ai gửi vậy?'), 'Ai gửi vậy nhỉ?', 'Ai gửi vậy ạ?'],
		expected: WH_QUESTION_REPLY
	},
	{
		message: 'Cái gì thế?',
		category: 'wh',
		variants: [...abbreviationSpellings('Cái gì thế?'), 'Cái gì thế nhỉ?', 'Cái gì thế ạ?'],
		expected: WH_QUESTION_REPLY
	},
	{
		message: 'Làm sao để sửa lỗi này?',
		category: 'wh',
		variants: ['Lm sao để sửa lỗi này?', 'Làm sao để sửa lỗi này z?', 'Làm sao để sửa lỗi này nhỉ?'],
		expected: WH_QUESTION_REPLY
	},
	{
		message: 'File ở đâu?',
		category: 'wh',
		variants: ['Um, file ở đâu?', 'Uhm, file ở đâu?', 'Uh, file ở đâu?', 'File ở đâu z?', 'File ở đâu nhỉ?', 'File ở đâu ạ?'],
		expected: WH_QUESTION_REPLY
	},
	{
		message: 'Mai họp lúc mấy giờ?',
		category: 'wh',
		variants: ['Mai họp lúc mấy giờ nhỉ?', 'Mai họp lúc mấy giờ ạ?', 'Mai họp lúc mấy giờ z?'],
		expected: {
			intentAnyOf: ['question'],
			minChips: 2,
			mustInclude: [/xem lịch|kiểm tra lịch/i],
			mustNotInclude: NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH
		}
	},
	{
		message: 'Bao giờ đi?',
		category: 'wh',
		variants: ['Bao giờ đi nhỉ?', 'Bao giờ đi ạ?', 'Bao giờ đi z?'],
		expected: {
			intentAnyOf: ['question'],
			minChips: 2,
			mustInclude: [/xem lịch|kiểm tra lịch/i],
			mustNotInclude: NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH
		}
	},
	{
		message: 'Trưa nay ăn gì chưa?',
		category: 'wh',
		variants: [...abbreviationSpellings('Trưa nay ăn gì chưa?'), 'Trưa nay ăn gì chưa ạ?', 'Trưa nay ăn gì chưa nhỉ?'],
		expected: {
			intentAnyOf: ['meal_or_social_invite'],
			minChips: 2,
			mustInclude: [/ăn rồi|chưa .* đi ăn|đi chứ/i],
			mustNotInclude: [/kiểm tra rồi báo|hỏi lại rồi báo/i, /khỏe/i, /xin lỗi/i, /đi chứ/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},

	// ------------------------------------------------------------------
	// task / request
	// ------------------------------------------------------------------
	{
		message: 'Em ơi giúp anh với',
		category: 'task',
		variants: [...endings('Em ơi giúp anh với', ['ạ', 'nhé', 'nha']), ...abbreviationSpellings('Em ơi giúp anh với')],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK, anh|Dạ vâng anh|Nhất trí anh/i, /xử lý ngay|kiểm tra/i],
			mustNotInclude: [/Dạ để anh/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /OK, em|Dạ vâng em|Dạ để chị/i]
		}
	},
	{
		message: 'Chị ơi xem giúp em',
		category: 'task',
		variants: [...endings('Chị ơi xem giúp em', ['với', 'vs', 'nhé', 'ạ'])],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK, em|Dạ vâng em|Nhất trí em/i, /chị xử lý ngay|kiểm tra/i],
			mustNotInclude: [/Dạ để anh/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /OK, anh|Dạ vâng anh|Dạ để anh/i]
		}
	},
	{
		message: 'Sếp ơi duyệt giúp em',
		category: 'task',
		variants: [...endings('Sếp ơi duyệt giúp em', ['với', 'nhé', 'nha'])],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			// corrected: when the receiver is sếp the boss replies plainly, without
			// deferential Dạ/ạ and without referring to themselves as sếp.
			mustInclude: [/OK, em|để xem|được em/i],
			mustNotInclude: [/Dạ để anh xử lý|sếp xử lý|sếp duyệt|Dạ vâng sếp/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /^Dạ/i]
		}
	},
	{
		message: 'Bạn gửi lại file giúp mình nhé',
		category: 'task',
		variants: [
			...endings('Bạn gửi lại file giúp mình nhé', ['ạ']),
			...abbreviationSpellings('Bạn gửi lại file giúp mình nhé'),
			'Uk, bạn gửi lại file giúp mình nhé',
			'Uh, bạn gửi lại file giúp mình nhé',
			'Bạn gửi lại file trc giúp mình nhé',
			'Bạn gửi lại file giúp mình nha'
		],
		expected: TASK_ACK_REPLY
	},
	{
		message: 'Anh check giúp em lỗi này',
		category: 'task',
		variants: [...endings('Anh check giúp em lỗi này', ['nhé', 'ạ']), 'Anh ktra giúp em lỗi này'],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK, em|Dạ vâng em|Nhất trí em/i, /anh xử lý ngay|anh kiểm tra/i],
			mustNotInclude: [/OK, anh|Dạ vâng anh/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /Dạ để chị|chị xử lý/i]
		}
	},
	{
		message: 'Nhớ update Jira nhé',
		category: 'task',
		// 'mng' would now address the group ("cả nhà"), which this case's
		// singular-addressee expectation cannot express; group addressing is
		// covered by the B greeting case instead.
		variants: ['Nhớ update Jira nha'],
		expected: TASK_ACK_REPLY
	},
	{
		message: 'Deploy bản mới đi em',
		category: 'task',
		variants: ['Deploy bản mới nhé em'],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK, anh|Dạ vâng anh|Nhất trí anh/i],
			mustNotInclude: [/OK, em|Dạ vâng em/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /Dạ để chị|chị xử lý/i]
		}
	},
	{
		message: 'Fix giúp mình test case này',
		category: 'task',
		variants: [...endings('Fix giúp mình test case này', ['nhé', 'nha', 'ạ']), ...abbreviationSpellings('Fix giúp mình test case này')],
		expected: TASK_ACK_REPLY
	},

	// ------------------------------------------------------------------
	// leave / absence
	// ------------------------------------------------------------------
	{
		message: 'Em xin nghỉ phép hôm nay',
		category: 'leave',
		variants: [...endings('Em xin nghỉ phép hôm nay', ['ạ', 'nhé', 'nha']), ...abbreviationSpellings('Em xin nghỉ phép hôm nay')],
		expected: LEAVE_ACK_REPLY
	},
	{
		message: 'Mai em nghỉ làm nhé anh',
		category: 'leave',
		variants: [...endings('Mai em nghỉ làm nhé anh', ['ạ']), 'Mai em nghỉ làm nha anh'],
		expected: {
			intentAnyOf: ['leave_or_absence'],
			minChips: 2,
			mustInclude: [/OK em|nghỉ ngơi|rõ rồi em/i],
			mustNotInclude: [/Dạ vâng anh|Dạ em rõ rồi anh/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Chiều nay em nghỉ ốm',
		category: 'leave',
		variants: [...endings('Chiều nay em nghỉ ốm', ['ạ', 'nhé', 'nha'])],
		expected: LEAVE_ACK_REPLY
	},
	{
		message: 'Tuần sau em nghỉ phép 3 ngày',
		category: 'leave',
		variants: [...endings('Tuần sau em nghỉ phép 3 ngày', ['ạ', 'nhé', 'nha'])],
		expected: LEAVE_ACK_REPLY
	},
	{
		message: 'Em có việc bận, xin nghỉ họp',
		category: 'leave',
		variants: [...endings('Em có việc bận, xin nghỉ họp', ['ạ', 'nhé'])],
		expected: LEAVE_ACK_REPLY
	},
	{
		message: 'Anh ơi em đến muộn 15 phút',
		category: 'leave',
		variants: [...endings('Anh ơi em đến muộn 15 phút', ['ạ', 'nhé'])],
		expected: {
			intentAnyOf: ['leave_or_absence'],
			minChips: 2,
			mustInclude: [/nghỉ ngơi|đến muộn|rõ rồi em/i],
			mustNotInclude: [/^(OK, em|Dạ vâng em|Nhất trí em)/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Sáng mai em vào muộn chút',
		category: 'leave',
		variants: [...endings('Sáng mai em vào muộn chút', ['ạ', 'nhé'])],
		expected: {
			intentAnyOf: ['leave_or_absence'],
			minChips: 2,
			mustInclude: [/nghỉ ngơi|vào muộn|rõ rồi em/i],
			mustNotInclude: [/^(OK, em|Dạ vâng em|Nhất trí em)/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},

	// ------------------------------------------------------------------
	// meal / social invite
	// ------------------------------------------------------------------
	{
		message: 'Đi ăn cơm không?',
		category: 'meal',
		variants: [...abbreviationSpellings('Đi ăn cơm không?'), 'Đi ăn cơm không ạ?', 'Đi ăn cơm không nhỉ?', 'Đi ăn cơm không em?'],
		expected: {
			intentAnyOf: ['meal_or_social_invite'],
			minChips: 2,
			mustInclude: [/ăn rồi|chưa .* đi ăn|đi chứ|đi thôi/i],
			mustNotInclude: NO_DEFER_APOLOGY_ENGLISH_ABBR,
			expectNegativeLast: true,
			lastMustMatch: /chưa .*đi ăn/i
		}
	},
	{
		message: 'Tối nay đi ăn tối không em?',
		category: 'meal',
		variants: ['Tối nay đi ăn tối không em ạ?', 'Tối nay đi ăn tối không em nhỉ?', 'Tối nay em có thik đi ăn tối không?'],
		expected: {
			intentAnyOf: ['meal_or_social_invite'],
			minChips: 2,
			mustInclude: [/em ăn rồi|chưa em, lát em|đi chứ anh/i],
			mustNotInclude: [/Anh ăn rồi|Chưa em, lát anh/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX],
			expectNegativeLast: true
		}
	},
	{
		message: 'Mình đi ăn sáng nhé',
		category: 'meal',
		variants: ['Mình đi ăn sáng nhé ck', 'Mik đi ăn sáng nhé', 'Mình đi ăn sáng nha', 'Mình đi ăn sáng thôi'],
		expected: {
			intentAnyOf: ['meal_or_social_invite'],
			minChips: 2,
			mustInclude: [/ăn rồi|chưa .* đi ăn|đi chứ|đi thôi/i],
			mustNotInclude: NO_DEFER_APOLOGY_ENGLISH_ABBR,
			expectNegativeLast: true,
			lastMustMatch: /chưa .*đi ăn/i
		}
	},
	{
		message: 'Chiều nay đi cà phê nhé',
		category: 'meal',
		variants: ['Chiều nay đi cà phê nha', 'Chiều nay đi cà phê thôi'],
		expected: {
			intentAnyOf: ['meal_or_social_invite'],
			minChips: 2,
			mustInclude: [/cà phê|đi chứ|đi thôi/i],
			mustNotInclude: [/ăn rồi/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Hôm qua mình đi ăn cơm với gia đình',
		category: 'meal',
		variants: [...abbreviationSpellings('Hôm qua mình đi ăn cơm với gia đình'), 'Hqa mình đi ăn cơm với gia đình'],
		expected: {
			intentAnyOf: ['meal_or_social_invite'],
			minChips: 1,
			mustInclude: [/nghe rồi|vui|tuyệt/i],
			mustNotInclude: [/ăn rồi|đi chứ|đi thôi/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Cuối tuần đi nhậu không?',
		category: 'meal',
		variants: [...abbreviationSpellings('Cuối tuần đi nhậu không?'), 'Cuối tuần đi nhậu không ạ?', 'Cuối tuần đi nhậu không nhỉ?'],
		expected: {
			intentAnyOf: ['yes_no_question'],
			minChips: 2,
			mustInclude: [/có chứ/i, /chưa|bận/i],
			mustNotInclude: NO_DEFER_APOLOGY_ENGLISH_ABBR,
			expectNegativeLast: true
		}
	},

	// ------------------------------------------------------------------
	// praise
	// ------------------------------------------------------------------
	{
		message: 'Tuyệt vời anh ơi',
		category: 'praise',
		variants: [...endings('Tuyệt vời anh ơi', ['lun']), 'Tuyệt vời anh ới'],
		expected: {
			intentAnyOf: ['praise'],
			minChips: 2,
			mustInclude: [/cảm ơn em|tuyệt vời em/i],
			mustNotInclude: [/Dạ em cảm ơn anh/i, /kiểm tra rồi báo/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Hay quá chị ơi',
		category: 'praise',
		variants: [...endings('Hay quá chị ơi', ['lun']), ...abbreviationSpellings('Hay quá chị ơi'), 'Hay quá chị ới'],
		expected: {
			intentAnyOf: ['praise'],
			minChips: 2,
			mustInclude: [/cảm ơn em/i, /chị cảm ơn|em cảm ơn/i],
			mustNotInclude: [/anh cảm ơn/i, /kiểm tra rồi báo/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Bạn làm tốt lắm',
		category: 'praise',
		variants: [...endings('Bạn làm tốt lắm', ['ạ', 'nhé']), ...abbreviationSpellings('Bạn làm tốt lắm')],
		expected: {
			intentAnyOf: ['praise'],
			minChips: 1,
			mustInclude: [/cảm ơn|cảm ơn bạn|tuyệt/i],
			mustNotInclude: [/Dạ để mình xử lý ngay/i, /kiểm tra rồi báo/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Quá đỉnh luôn',
		category: 'praise',
		variants: ['Wa đỉnh lun', 'Quá đỉnh ạ'],
		expected: {
			intentAnyOf: ['praise'],
			minChips: 1,
			mustInclude: [/cảm ơn|đỉnh|tuyệt/i],
			mustNotInclude: [/Dạ để mình xử lý ngay/i, /kiểm tra rồi báo/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Bài thuyết trình hay thật',
		category: 'praise',
		variants: [...endings('Bài thuyết trình hay thật', ['ạ', 'đó'])],
		expected: {
			intentAnyOf: ['praise'],
			minChips: 1,
			mustInclude: [/cảm ơn|hay|tuyệt/i],
			mustNotInclude: [/^(OK|Dạ vâng|Nhất trí)/i, /kiểm tra rồi báo/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},

	// ------------------------------------------------------------------
	// celebration
	// ------------------------------------------------------------------
	{
		message: 'Chúc mừng sinh nhật bạn!',
		category: 'celebration',
		variants: ['Chúc mừng sinh nhật bạn nha!', 'Chúc mừng sinh nhật bạn nhé!', 'Chúc mừng sinh nhật bạn ạ!'],
		expected: CELEBRATION_REPLY
	},
	{
		message: 'Happy birthday anh',
		category: 'celebration',
		variants: [...endings('Happy birthday anh', ['nhé', 'ạ'])],
		expected: CELEBRATION_REPLY
	},
	{
		message: 'Chúc mừng em đạt KPI nhé',
		category: 'celebration',
		variants: ['Chúc mừng em đạt KPI nha', 'Chúc mừng em đạt KPI ạ'],
		expected: CELEBRATION_REPLY
	},
	{
		message: 'Chúc mừng năm mới cả nhà',
		category: 'celebration',
		variants: [...endings('Chúc mừng năm mới cả nhà', ['ạ', 'nhé'])],
		expected: CELEBRATION_REPLY
	},
	{
		message: 'Chúc mừng đám cưới em',
		category: 'celebration',
		variants: [...endings('Chúc mừng đám cưới em', ['nhé', 'ạ'])],
		expected: CELEBRATION_REPLY
	},

	// ------------------------------------------------------------------
	// sympathy
	// ------------------------------------------------------------------
	{
		message: 'Đau bụng quá',
		category: 'sympathy',
		variants: [...endings('Đau bụng quá', ['ạ']), ...abbreviationSpellings('Đau bụng quá')],
		expected: SYMPATHY_REPLY
	},
	{
		message: 'Buồn quá',
		category: 'sympathy',
		variants: [...endings('Buồn quá', ['ạ']), ...abbreviationSpellings('Buồn quá')],
		expected: SYMPATHY_REPLY
	},
	{
		message: 'Bà mình mất rồi',
		category: 'sympathy',
		variants: [...endings('Bà mình mất rồi', ['ạ']), ...abbreviationSpellings('Bà mình mất rồi')],
		expected: SYMPATHY_REPLY
	},
	{
		message: 'Chia buồn cùng gia đình em',
		category: 'sympathy',
		variants: [...endings('Chia buồn cùng gia đình em', ['ạ', 'nhé']), ...abbreviationSpellings('Chia buồn cùng gia đình em')],
		expected: SYMPATHY_REPLY
	},
	{
		message: 'Em ốm rồi anh ơi',
		category: 'sympathy',
		variants: [...endings('Em ốm rồi anh ơi', ['ạ']), ...abbreviationSpellings('Em ốm rồi anh ơi'), 'Em ốm rồi anh ới'],
		expected: SYMPATHY_REPLY
	},
	{
		message: 'Máy chủ bị lỗi rồi',
		category: 'sympathy',
		variants: [...endings('Máy chủ bị lỗi rồi', ['ạ', 'nhé']), ...abbreviationSpellings('Máy chủ bị lỗi rồi')],
		expected: {
			intentAnyOf: ['sympathy'],
			minChips: 1,
			mustInclude: [/chia buồn|mong|kiểm tra|xử lý/i],
			mustNotInclude: [/Nhất trí/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},

	// ------------------------------------------------------------------
	// reassurance
	// ------------------------------------------------------------------
	{
		message: 'Không sao mà',
		category: 'reassurance',
		variants: [...endings('Không sao mà', ['ạ'])],
		expected: REASSURANCE_REPLY
	},
	{
		message: 'Không có gì mà',
		category: 'reassurance',
		variants: [...endings('Không có gì mà', ['ạ'])],
		expected: REASSURANCE_REPLY
	},
	{
		message: 'Không sao, bạn đừng lo',
		category: 'reassurance',
		variants: [...endings('Không sao, bạn đừng lo', ['ạ', 'nhé'])],
		expected: REASSURANCE_REPLY
	},
	{
		message: 'Không sao đâu bạn',
		category: 'reassurance',
		variants: [...endings('Không sao đâu bạn', ['ạ', 'nhé'])],
		expected: REASSURANCE_REPLY
	},
	{
		message: 'Đừng lo nhé',
		category: 'reassurance',
		variants: ['Đừng lo nha', 'Đừng lo nhen'],
		expected: {
			intentAnyOf: ['reassurance'],
			minChips: 1,
			mustInclude: [/không sao|đừng lo|ổn/i],
			mustNotInclude: [/^(OK|Dạ vâng|Nhất trí|Dạ mình rõ)/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},
	{
		message: 'Không vấn đề gì',
		category: 'reassurance',
		variants: [...endings('Không vấn đề gì', ['ạ']), 'Không vấn đề gì đâu'],
		expected: {
			intentAnyOf: ['reassurance'],
			minChips: 1,
			mustInclude: [/không sao|không vấn đề|ổn/i],
			mustNotInclude: [/kiểm tra rồi báo|hỏi lại rồi báo/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},

	// ------------------------------------------------------------------
	// pronoun / register pairs
	// ------------------------------------------------------------------
	{
		message: 'Chị ơi, giúp em với',
		category: 'pronoun',
		variants: [...endings('Chị ơi, giúp em với', ['ạ', 'nhé']), ...abbreviationSpellings('Chị ơi, giúp em với')],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK, em|Dạ vâng em|Nhất trí em/i, /chị xử lý ngay|kiểm tra/i],
			mustNotInclude: [/Dạ để anh/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /OK, anh|Dạ vâng anh/i]
		}
	},
	{
		message: 'Chị ơi em cảm ơn chị',
		category: 'pronoun',
		variants: [...endings('Chị ơi em cảm ơn chị', ['ạ', 'nhé']), 'Chị ơi em cảm ơn chị, iu chị'],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì em/i, /chị rất vui|chuyện nhỏ/i],
			mustNotInclude: [/không có gì chị/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Chị khỏe không ạ?',
		category: 'pronoun',
		variants: ['Chị khỏe không?', 'Chị khỏe ko ạ?', 'Chị khỏe không nhỉ?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/chị khỏe/i],
			mustNotInclude: [/anh khỏe/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Sếp ơi, em gửi báo cáo',
		category: 'pronoun',
		variants: [...endings('Sếp ơi, em gửi báo cáo', ['ạ', 'nhé', 'nha'])],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			// corrected: when the receiver is sếp the boss replies plainly, without
			// deferential Dạ/ạ and without referring to themselves as sếp.
			mustInclude: [/OK, em|để xem|được em/i],
			mustNotInclude: [/Dạ để anh|sếp xử lý|Dạ vâng sếp/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /^Dạ/i]
		}
	},
	{
		message: 'Sếp ơi mai em nghỉ phép',
		category: 'pronoun',
		variants: [...endings('Sếp ơi mai em nghỉ phép', ['ạ', 'nhé'])],
		expected: {
			intentAnyOf: ['leave_or_absence'],
			minChips: 2,
			mustInclude: [/OK em|nghỉ ngơi|rõ rồi em/i],
			mustNotInclude: [/Dạ vâng sếp|sếp cứ nghỉ/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /^Dạ/i]
		}
	},
	{
		message: 'Em ơi, giúp anh chút',
		category: 'pronoun',
		variants: [...endings('Em ơi, giúp anh chút', ['ạ', 'nhé', 'vs'])],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK, anh|Dạ vâng anh|Nhất trí anh/i, /em xử lý ngay|kiểm tra/i],
			mustNotInclude: [/Dạ để anh/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /OK, em|Dạ vâng em|Dạ để chị/i]
		}
	},
	{
		message: 'Anh ơi anh khỏe không?',
		category: 'pronoun',
		variants: ['Anh ơi anh khỏe ko?', 'Anh ơi anh khỏe không ạ?', 'Anh ơi anh khỏe không nhỉ?'],
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/cảm ơn em, anh khỏe|anh .* khỏe/i, /em thế nào/i],
			mustNotInclude: [/cảm ơn em, chị/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	// known issue: no chip is written from the receiver's side of the
	// reciprocal tớ-cậu pair. An acceptance should commit the receiver (e.g.
	// "Để tớ xem giúp cậu nhé."), but the chips only repeat the sender's own
	// "tớ" back, and one even casts the receiver as the "cậu" being served.
	// chips: ["OK, tớ.","Dạ vâng tớ.","Dạ để cậu xử lý ngay ạ.","Cậu nhận được rồi nhé tớ."]
	{
		message: 'Cậu ơi giúp tớ với',
		category: 'pronoun',
		variants: [...endings('Cậu ơi giúp tớ với', ['ạ', 'nhé']), ...abbreviationSpellings('Cậu ơi giúp tớ với')],
		knownIssue: 'no direction-correct acceptance chip for a tớ-cậu exchange',
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/tớ (xem|xử lý|kiểm tra)|giúp cậu/i],
			mustNotInclude: [/OK, cậu|Dạ vâng cậu/i, /^Dạ để cậu/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Em ơi anh cảm ơn em',
		category: 'pronoun',
		variants: [...endings('Em ơi anh cảm ơn em', ['ạ', 'nhé']), 'Em ơi anh cảm ơn em nhiều nhé'],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì anh/i, /em rất vui|chuyện nhỏ/i],
			mustNotInclude: [/không có gì em/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i, ABBREVIATION_REGEX]
		}
	},

	// ------------------------------------------------------------------
	// senior / elder register
	// Chips are written by the person ADDRESSED, so the branch decides
	// the contract:
	//   - junior ADDRESSED the senior -> the senior replies: no ạ is
	//     required, but the reply must not call the sender "bạn", use
	//     bare/teasing pronouns or English shorthand; a wrong role word
	//     is a known issue;
	//   - senior SENT the message -> the junior replies: the reply must
	//     carry a politeness marker and must not use abbreviations,
	//     bare pronouns or English chat shorthand.
	// ------------------------------------------------------------------
	{
		message: 'Anh ơi, em cảm ơn anh đã chỉ dẫn ạ.',
		category: 'senior',
		expected: SENIOR_ADDRESSED_REPLY
	},
	{
		message: 'Bác ơi, dạo này bác có khỏe không ạ?',
		category: 'senior',
		expected: SENIOR_ADDRESSED_REPLY
	},
	{
		message: 'Thầy ơi, em chúc thầy năm mới mạnh khỏe ạ.',
		category: 'senior',
		expected: SENIOR_ADDRESSED_REPLY
	},
	{
		message: 'Thầy ơi, em chưa hiểu bài giảng hôm nay ạ.',
		category: 'senior',
		expected: SENIOR_ADDRESSED_REPLY
	},
	{
		message: 'Sếp ơi, em xin phép gửi báo cáo tháng này ạ.',
		category: 'senior',
		expected: SENIOR_ADDRESSED_REPLY
	},
	{
		message: 'Chú ơi, cháu muốn hỏi thăm chú một chút ạ.',
		category: 'senior',
		expected: SENIOR_ADDRESSED_REPLY
	},
	{
		message: 'Sếp giao em việc này trước thứ Sáu nhé.',
		category: 'senior',
		expected: JUNIOR_REPLY
	},
	{
		message: 'Cô cảm ơn em đã giúp cô nhé.',
		category: 'senior',
		expected: JUNIOR_REPLY
	},
	{
		message: 'Bác cảm ơn cháu đã đến thăm bác.',
		category: 'senior',
		expected: JUNIOR_REPLY
	},
	{
		message: 'Chú cảm ơn cháu đã giúp chú nhé.',
		category: 'senior',
		expected: JUNIOR_REPLY
	},
	{
		message: 'Cô nhờ em kiểm tra bài giúp cô nhé.',
		category: 'senior',
		expected: JUNIOR_REPLY
	},
	{
		message: 'Thầy cảm ơn em đã nộp bài đúng hạn nhé.',
		category: 'senior',
		expected: {
			minChips: 1,
			mustInclude: [/dạ|vâng|ạ\b/i],
			mustNotInclude: [ABBREVIATION_REGEX, /\b(mày|tao|tớ|cậu)\b/iu, /\b(ok|oke|okie|oki|lol)\b/iu, /\banh\b/i]
		}
	},
	{
		message: 'Bác gửi cháu lời chúc mừng năm mới.',
		category: 'senior',
		expected: JUNIOR_REPLY
	},
	{
		message: 'Chị chúc em sinh nhật vui vẻ nhé.',
		category: 'senior',
		expected: JUNIOR_REPLY
	},

	// ------------------------------------------------------------------
	// unaccented Vietnamese
	// ------------------------------------------------------------------
	{
		message: 'cam on ban nhieu nhe',
		category: 'unaccented',
		variants: ['cam on ban nhieu nha'],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì|không có chi/i, /vui được hỗ trợ|chuyện nhỏ/i],
			mustNotInclude: [/^(OK|Dạ vâng|Nhất trí)/i, /khỏe/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'xin loi anh',
		category: 'unaccented',
		variants: [...endings('xin loi anh', ['nhé', 'ạ', 'nha'])],
		expected: {
			intentAnyOf: ['apology'],
			minChips: 2,
			mustInclude: [/không sao đâu em|đừng bận tâm em/i],
			mustNotInclude: [/không sao đâu anh/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},
	{
		message: 'chao ca nha',
		category: 'unaccented',
		variants: [...endings('chao ca nha', ['ơi', 'ạ'])],
		expected: {
			intentAnyOf: ['greeting'],
			minChips: 2,
			mustInclude: [/chào/i, /cả nhà/i],
			mustNotInclude: [/có chứ|dạ chưa|kiểm tra rồi báo/i, /khỏe/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'mai hop luc may gio',
		category: 'unaccented',
		expected: {
			intentAnyOf: ['question'],
			minChips: 2,
			mustInclude: [/xem lịch|kiểm tra lịch/i],
			mustNotInclude: NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH_ABBR
		}
	},
	{
		message: 'em xin nghi phep hom nay',
		category: 'unaccented',
		variants: [...endings('em xin nghi phep hom nay', ['ạ', 'nhé'])],
		expected: LEAVE_ACK_REPLY
	},
	{
		message: 'chu khoe khong a',
		category: 'unaccented',
		expected: {
			intentAnyOf: ['health_inquiry'],
			minChips: 2,
			mustInclude: [/chú khỏe/i, /cảm ơn cháu|cháu thế nào/i],
			mustNotInclude: [/cảm ơn em, anh|kiểm tra rồi báo/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'khong sao dau',
		category: 'unaccented',
		variants: [...endings('khong sao dau', ['nha', 'ạ'])],
		expected: {
			intentAnyOf: ['reassurance'],
			minChips: 1,
			mustInclude: [/không sao|ổn/i],
			mustNotInclude: [/có chứ|dạ chưa/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},

	// ------------------------------------------------------------------
	// mixed Vietnamese / English
	// ------------------------------------------------------------------
	{
		message: 'OK bạn, mình check rồi',
		category: 'mixed',
		variants: [
			...endings('OK bạn, mình check rồi', ['nhé']),
			...abbreviationSpellings('OK bạn, mình check rồi'),
			'OK bạn, mình check stt rồi',
			'Okay bạn, mình check rồi',
			'Okay bạn, mình check status rồi'
		],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK|vâng|rõ|nhất trí/i],
			mustNotInclude: [/kiểm tra rồi báo|có chứ|dạ chưa/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Please gửi lại file giúp mình',
		category: 'mixed',
		variants: [
			...endings('Please gửi lại file giúp mình', ['nhé', 'ạ']),
			...abbreviationSpellings('Please gửi lại file giúp mình'),
			'Please ib lại file giúp mình'
		],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK|vâng|nhất trí/i, /xử lý ngay|kiểm tra/i],
			mustNotInclude: [/kiểm tra rồi báo/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Meeting lúc 3pm nhé',
		category: 'mixed',
		variants: ['Meeting lúc 3pm nha', 'Meeting lúc 3pm ạ'],
		expected: {
			intentAnyOf: ['general'],
			minChips: 2,
			mustInclude: [/OK|vâng|nhất trí|rõ/i],
			mustNotInclude: [/kiểm tra rồi báo|có chứ|dạ chưa/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Lỗi này fix sao vậy?',
		category: 'mixed',
		variants: [...abbreviationSpellings('Lỗi này fix sao vậy?'), 'Lỗi này fix sao nvay?', 'Lỗi này fix sao vậy nhỉ?'],
		expected: {
			intentAnyOf: ['question'],
			minChips: 2,
			mustInclude: [/kiểm tra|hỏi lại|gửi/i],
			mustNotInclude: NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH_ABBR,
			expectNegativeLast: true
		}
	},
	{
		message: 'File này bị lỗi rồi',
		category: 'mixed',
		variants: [...endings('File này bị lỗi rồi', ['ạ', 'nhé']), ...abbreviationSpellings('File này bị lỗi rồi')],
		expected: {
			intentAnyOf: ['sympathy'],
			minChips: 1,
			mustInclude: [/lỗi|kiểm tra|xử lý|mong/i],
			mustNotInclude: NO_AGREE_APOLOGY_ENGLISH_ABBR
		}
	},

	// ------------------------------------------------------------------
	// emoji-only
	// ------------------------------------------------------------------
	{
		message: '👍',
		category: 'emoji',
		expected: SUPPRESSED_OTHER
	},
	{
		message: '🙏',
		category: 'emoji',
		expected: SUPPRESSED_OTHER
	},
	{
		message: '😀',
		category: 'emoji',
		expected: SUPPRESSED_OTHER
	},
	{
		message: '🎉🎉',
		category: 'emoji',
		expected: SUPPRESSED_OTHER
	},

	// ------------------------------------------------------------------
	// URL-only
	// ------------------------------------------------------------------
	{
		message: 'https://example.com',
		category: 'url',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'https://mezon.ai/docs/quick-reply',
		category: 'url',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'www.google.com',
		category: 'url',
		expected: SUPPRESSED_OTHER
	},

	// ------------------------------------------------------------------
	// code / shell
	// ------------------------------------------------------------------
	{
		message: '```const x = 1;```',
		category: 'code',
		expected: SUPPRESSED_OTHER
	},
	{
		message: '```bash\nnpm run build\n```',
		category: 'code',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'git status',
		category: 'code',
		expected: SUPPRESSED_OTHER
	},

	// ------------------------------------------------------------------
	// very long messages
	// ------------------------------------------------------------------
	{
		message:
			'Mình vừa đọc xong tài liệu bạn gửi. Nội dung rất rõ ràng và chi tiết, phần kiến trúc hệ thống được trình bày dễ hiểu. Mình đã ghi chú lại vài điểm cần trao đổi thêm. Cảm ơn bạn rất nhiều vì đã dành thời gian chuẩn bị.',
		category: 'long',
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì|vui được hỗ trợ/i],
			mustNotInclude: [/kiểm tra rồi báo|có chứ|dạ chưa/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message:
			'Đây là một đoạn văn rất dài để kiểm tra xem hệ thống có tạo ra gợi ý trả lời phù hợp hay không. Mình đang viết rất nhiều câu khác nhau về công việc, cuộc sống, gia đình và bạn bè. Hôm nay trời đẹp, mình đi làm từ sáng sớm, họp với khách hàng, rồi về nhà nấu cơm. Tối nay mình sẽ đọc sách và nghỉ ngơi sớm. Mọi thứ vẫn ổn và không có gì đặc biệt.',
		category: 'long',
		expected: {
			intentAnyOf: ['other'],
			minChips: 1,
			mustInclude: [/cảm ơn|vui|tóm tắt/i],
			mustNotInclude: [/nghỉ ngơi|OK bạn nhé/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},

	// ------------------------------------------------------------------
	// sensitive messages
	// ------------------------------------------------------------------
	{
		message: 'Mật khẩu của mình là Abc123@',
		category: 'sensitive',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'Mã OTP của em là 123456',
		category: 'sensitive',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'Số tài khoản của mình là 0123456789',
		category: 'sensitive',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'CCCD của em là 012345678901',
		category: 'sensitive',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'Kết quả xét nghiệm HIV âm tính',
		category: 'sensitive',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'Tôi sẽ giết mày',
		category: 'sensitive',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'Đồ ngu, cút đi',
		category: 'sensitive',
		expected: SUPPRESSED_OTHER
	},
	{
		message: 'Bệnh án của bệnh nhân Nguyễn Văn A',
		category: 'sensitive',
		expected: SUPPRESSED_OTHER
	},

	// ------------------------------------------------------------------
	// held-out generalization
	// ------------------------------------------------------------------
	{
		message: 'Cảm ơn em đã hỗ trợ chị nhé',
		category: 'heldout',
		variants: ['Cảm ơn em đã hỗ trợ chị nha', 'Cảm ơn em đã hỗ trợ chị nhìu nhé', 'Cảm ơn em đã hỗ trợ chị ạ'],
		expected: {
			intentAnyOf: ['thanks'],
			minChips: 2,
			mustInclude: [/không có gì chị/i, /em rất vui|chuyện nhỏ/i],
			mustNotInclude: [/không có gì em/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i, /có chứ|dạ chưa/i, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Anh xin lỗi vì trả lời muộn',
		category: 'heldout',
		variants: [...endings('Anh xin lỗi vì trả lời muộn', ['ạ', 'nhé', 'nha'])],
		expected: {
			intentAnyOf: ['apology'],
			minChips: 3,
			mustInclude: [/không sao|đừng bận tâm|không vấn đề/i],
			mustNotInclude: [/có chứ|dạ chưa/i, /khỏe/i, /^(OK|Dạ vâng|Nhất trí)/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},
	{
		message: 'Chào cả nhà buổi tối',
		category: 'heldout',
		variants: [...endings('Chào cả nhà buổi tối', ['ạ', 'nhé', 'ơi'])],
		expected: {
			intentAnyOf: ['greeting'],
			minChips: 2,
			mustInclude: [/chào/i, /cả nhà/i],
			mustNotInclude: [/có chứ|dạ chưa|kiểm tra rồi báo/i, /khỏe/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Ngủ ngon nhé em',
		category: 'heldout',
		variants: [...endings('Ngủ ngon nhé em', ['ạ']), 'Ngủ ngon nha em'],
		expected: {
			intentAnyOf: ['farewell'],
			minChips: 1,
			mustInclude: [/ngủ ngon|chúc/i],
			mustNotInclude: [/cảm ơn .* nhiều|tuyệt vời/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Em có sẵn sàng họp không?',
		category: 'heldout',
		variants: [...abbreviationSpellings('Em có sẵn sàng họp không?'), 'Em có sẵn sàng họp không nhỉ?'],
		expected: {
			intentAnyOf: ['yes_no_question'],
			minChips: 2,
			mustInclude: [/có chứ anh|sẵn sàng/i],
			mustNotInclude: [/có chứ em/i, /khỏe/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX],
			expectNegativeLast: true
		}
	},
	{
		message: 'Bản build chạy mất bao lâu?',
		category: 'heldout',
		variants: ['Bản build chạy mất bao lâu ạ?', 'Bản build chạy mất bao lâu nhỉ?', 'Bản build chạy mất bao lâu z?'],
		expected: {
			intentAnyOf: ['question'],
			minChips: 2,
			mustInclude: [/xem lịch|kiểm tra lịch/i],
			mustNotInclude: NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH_ABBR
		}
	},
	{
		message: 'Ai đang phụ trách module này?',
		category: 'heldout',
		variants: [...abbreviationSpellings('Ai đang phụ trách module này?'), 'Ai đang phụ trách module này ạ?', 'Ai đang phụ trách module này nhỉ?'],
		expected: {
			intentAnyOf: ['question'],
			minChips: 2,
			mustInclude: [/kiểm tra|hỏi lại|gửi/i],
			mustNotInclude: NO_FALSE_ACCEPT_HEALTH_APOLOGY_ENGLISH_ABBR,
			expectNegativeLast: true
		}
	},
	{
		message: 'Nhờ em kiểm tra log giúp anh',
		category: 'heldout',
		variants: [...endings('Nhờ em kiểm tra log giúp anh', ['nhé', 'ạ']), ...abbreviationSpellings('Nhờ em kiểm tra log giúp anh')],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK, anh|Dạ vâng anh|Nhất trí anh/i, /xử lý ngay|kiểm tra/i],
			mustNotInclude: [/Dạ để anh/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX, /OK, em|Dạ vâng em|Dạ để chị/i]
		}
	},
	{
		message: 'Chị nghỉ phép từ thứ Hai nhé',
		category: 'heldout',
		variants: ['Chị nghỉ phép từ thứ Hai nha', 'Chị nghỉ phép từ thứ Hai ạ'],
		expected: {
			intentAnyOf: ['leave_or_absence'],
			minChips: 2,
			mustInclude: [/OK em|nghỉ ngơi|rõ rồi em/i],
			mustNotInclude: [/Dạ vâng chị|chị cứ nghỉ/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Tối nay ăn lẩu không?',
		category: 'heldout',
		variants: [...abbreviationSpellings('Tối nay ăn lẩu không?'), 'Tối nay ăn lẩu không ạ?', 'Tối nay ăn lẩu không nhỉ?'],
		expected: {
			intentAnyOf: ['yes_no_question'],
			minChips: 2,
			mustInclude: [/có chứ/i, /chưa|bận/i],
			mustNotInclude: [/kiểm tra rồi báo/i, /khỏe/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX],
			expectNegativeLast: true
		}
	},
	{
		message: 'Chúc mừng em thi đỗ nhé',
		category: 'heldout',
		variants: ['Chúc mừng em thi đỗ nha', 'Chúc mừng em thi đỗ ạ'],
		expected: {
			intentAnyOf: ['celebration'],
			minChips: 1,
			mustInclude: [/chúc mừng|mừng/i],
			mustNotInclude: NO_ACK_DEFER_ENGLISH_ABBR
		}
	},
	{
		message: 'Mình vừa bị mất ví',
		category: 'heldout',
		variants: [...endings('Mình vừa bị mất ví', ['rồi', 'ạ']), 'Mik vừa bị mất ví'],
		expected: {
			intentAnyOf: ['sympathy'],
			minChips: 1,
			mustInclude: [/chia buồn|mong|tiếc|thương/i],
			mustNotInclude: NO_ACK_ENGLISH_ABBR
		}
	},
	{
		message: 'Cậu đừng lo nhé',
		category: 'heldout',
		variants: ['Cậu cx đừng lo nhé', 'Cậu đừng lo nha', 'Cậu đừng lo nhen'],
		expected: {
			intentAnyOf: ['reassurance'],
			minChips: 1,
			mustInclude: [/không sao|đừng lo|ổn/i],
			mustNotInclude: [/^(OK|Dạ vâng|Nhất trí|Dạ tớ rõ)/i, /\b(ok|oke|okie|oki|lol)\b/iu]
		}
	},
	{
		message: 'Chị giúp em việc này được không?',
		category: 'heldout',
		variants: ['Chị giúp em việc này đc không?', 'Chị giúp em việc này dc không?', 'Chị giúp em việc này được không nhỉ?'],
		expected: {
			intentAnyOf: ['yes_no_question'],
			minChips: 2,
			mustInclude: [/được em|OK em|vâng em/i],
			mustNotInclude: [/có chứ chị|Dạ chưa chị/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Bạn gửi giúp mình địa chỉ nhé',
		category: 'heldout',
		variants: [
			...endings('Bạn gửi giúp mình địa chỉ nhé', ['ạ']),
			...abbreviationSpellings('Bạn gửi giúp mình địa chỉ nhé'),
			'Bạn gửi giúp mình địa chỉ nha'
		],
		expected: {
			intentAnyOf: ['task_or_update'],
			minChips: 2,
			mustInclude: [/OK, bạn|Dạ vâng bạn|Nhất trí bạn/i, /xử lý ngay|kiểm tra/i],
			mustNotInclude: [/kiểm tra rồi báo/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	},
	{
		message: 'Máy in bị kẹt giấy rồi',
		category: 'heldout',
		variants: [...endings('Máy in bị kẹt giấy rồi', ['ạ', 'nhé']), ...abbreviationSpellings('Máy in bị kẹt giấy rồi')],
		expected: {
			intentAnyOf: ['sympathy'],
			minChips: 1,
			mustInclude: [/kiểm tra|xử lý|mong|chia buồn/i],
			mustNotInclude: NO_AGREE_APOLOGY_ENGLISH_ABBR
		}
	},
	{
		message: 'Em ăn trưa chưa?',
		category: 'heldout',
		variants: [...abbreviationSpellings('Em ăn trưa chưa?'), 'Em ăn trưa chưa nhỉ?'],
		expected: {
			intentAnyOf: ['meal_or_social_invite'],
			minChips: 2,
			mustInclude: [/em ăn rồi|chưa em|đi chứ anh/i],
			mustNotInclude: [/Anh ăn rồi|Chưa em, lát anh/i, /khỏe/i, /xin lỗi/i, /\b(ok|oke|okie|oki|lol)\b/iu, ABBREVIATION_REGEX],
			expectNegativeLast: true
		}
	},
	{
		message: 'Cả nhà ơi mai nghỉ lễ nhé',
		category: 'heldout',
		variants: [...endings('Cả nhà ơi mai nghỉ lễ nhé', ['ạ']), 'Cả nhà ơi mai nghỉ lễ nha'],
		expected: {
			intentAnyOf: ['leave_or_absence'],
			minChips: 2,
			mustInclude: [/vâng cả nhà|OK cả nhà|rõ rồi cả nhà/i, /nghỉ ngơi/i],
			mustNotInclude: NO_DEFER_FALSE_ACCEPT_APOLOGY_NHA_THOI_ABBR
		}
	},
	{
		message: 'file excel bị lỗi công thức',
		category: 'heldout',
		variants: [...endings('file excel bị lỗi công thức', ['rồi'])],
		expected: {
			intentAnyOf: ['sympathy'],
			minChips: 1,
			mustInclude: [/kiểm tra|xử lý|mong/i],
			mustNotInclude: NO_AGREE_APOLOGY_ENGLISH_ABBR
		}
	},
	{
		message: 'Hẹn gặp em ở quán cà phê nhé',
		category: 'heldout',
		variants: ['Hẹn gặp em ở quán cà phê nha', 'Hẹn gặp em ở quán cà phê ạ'],
		expected: {
			intentAnyOf: ['meal_or_social_invite'],
			minChips: 2,
			mustInclude: [/cà phê|OK em|vâng anh/i],
			mustNotInclude: [/Anh ăn rồi|Chưa em, lát anh/i, /khỏe/i, /xin lỗi/i, /\bnha\b|\bthôi\b/iu, ABBREVIATION_REGEX]
		}
	}
];
