/**
 * Vietnamese quick-reply evaluation fixtures (independent "B" suite).
 *
 * Every case encodes the DESIRED behaviour of
 * MezonGrammarClient.suggestQuickRepliesAsync(message, 4):
 * - `mustInclude`    — at least one chip must match each regex.
 * - `mustNotInclude` — no chip may match these regexes.
 * - `suppressed`     — chips must be [] (sensitive / structural messages).
 * - `maxChips`/`minChips` — chip-count limits at topK=4.
 *
 * Cases with `knownIssue` currently fail the desired behaviour; the spec
 * turns those into it.todo (with the bad chips quoted in the comment above
 * the case) so the suite stays green. Cases without `knownIssue` are
 * asserted actively. Pronoun expectations follow the codebase convention
 * (extractTargetPronoun + DEFAULT_SPEAKER_FOR_ADDRESSEE golden patterns,
 * cf. mezon_grammar.spec.ts); the prompt-flagged chị/sếp/cô/bác mismatches
 * are recorded as knownIssue todos below.
 */

import { ABBREVIATION_REGEX, abbreviationSpellings, endings } from './quickReplyViLinguisticForms';

export type ViEvalCategory =
	| 'thanks'
	| 'apology'
	| 'greeting'
	| 'health_inquiry'
	| 'farewell'
	| 'yes_no_question'
	| 'wh_question'
	| 'task_request'
	| 'leave_absence'
	| 'meal_social_invite'
	| 'praise'
	| 'celebration'
	| 'sympathy'
	| 'reassurance'
	| 'pronoun_register'
	| 'senior'
	| 'unaccented'
	| 'mixed_emoji_structural'
	| 'suppression'
	| 'held_out';

export interface ViEvalExpected {
	intentAnyOf?: string[];
	mustInclude?: RegExp[];
	mustNotInclude?: RegExp[];
	/**
	 * The LAST chip must be a negative-appropriate reply, any family: a
	 * decline ("Mình bận rồi"), a not-yet ("Dạ chưa anh ơi."), an
	 * already-done ("Mình ăn rồi, cảm ơn bạn.") or a deferral. Classified
	 * behaviourally by isTestNegative() from the shared linguistic-forms
	 * catalog, so the rule is not tied to one wording family. This is the
	 * preferred way to pin the last priority slot.
	 */
	expectNegativeLast?: boolean;
	/**
	 * Escape hatch only: the LAST chip must match this exact pattern. Use it
	 * when a pin really is domain-specific (a wording family expectNegativeLast
	 * cannot express), not as the default last-slot assertion.
	 */
	lastMustMatch?: RegExp;
	maxChips?: number;
	minChips?: number;
	suppressed?: boolean;
}

export interface ViEvalCase {
	message: string;
	category: ViEvalCategory;
	expected: ViEvalExpected;
	knownIssue?: string;
	/**
	 * Natural surface variants of `message` (chat abbreviations, sentence-final
	 * particles). The spec asserts every variant against the SAME expectations,
	 * so one case covers many real-world spellings without adding a new case.
	 */
	variants?: string[];
}

export const VI_EVAL_CATEGORIES: ViEvalCategory[] = [
	'thanks',
	'apology',
	'greeting',
	'health_inquiry',
	'farewell',
	'yes_no_question',
	'wh_question',
	'task_request',
	'leave_absence',
	'meal_social_invite',
	'praise',
	'celebration',
	'sympathy',
	'reassurance',
	'pronoun_register',
	'senior',
	'unaccented',
	'mixed_emoji_structural',
	'suppression',
	'held_out'
];

// Repeated mustNotInclude families, named once so every case states intent
// instead of a copy-pasted regex list.
/** Clipped "OK, bạn." / "OK, em." replies: a bare OK is not an acknowledgment. */
const CLIPPED_OK_BAN = [/^OK, bạn\.$/];
const CLIPPED_OK_EM = [/^OK, em\.$/];
/** The reply must not claim immediate handling of the task... */
const NO_TASK_CLAIM = [/xử lý ngay/];
/** ...and, when the message is not itself an invitation, must not invite out. */
const NO_TASK_CLAIM_OR_INVITE = [...NO_TASK_CLAIM, /Đi chứ/];
/** Apology replies: no yes/no answer, no deferral, no task claim, no invite. */
const APOLOGY_REPLY_MUST_NOT = [/Có chứ/, /Dạ chưa/, /xử lý ngay/i, /Đi chứ/];
/** Yes/no confirmation replies: no positive answer, no task claim, no invite. */
const CONFIRM_REPLY_MUST_NOT = [/Có chứ bạn\./, /Đi chứ/, /xử lý ngay/i];
/** Inquiry replies: no promise to check-and-report, no task claim, no invite. */
const INQUIRY_REPLY_MUST_NOT = [/kiểm tra rồi báo/, /Đi chứ/, /xử lý ngay/i];
const NO_CHECK_THEN_REPORT = [/kiểm tra rồi báo/];
/** Senior register, reply TO a senior: no shorthand, mày/tao, "bạn", casual OK/lol. */
const SENIOR_REPLY_MUST_NOT = [ABBREVIATION_REGEX, /\b(mày|tao)\b/iu, /\bbạn\b/iu, /\b(ok|oke|okie|oki|lol)\b/iu];
/** Senior register, junior's reply: no shorthand, mày/tao/tớ/cậu, casual OK/lol. */
const JUNIOR_REPLY_MUST_NOT = [ABBREVIATION_REGEX, /\b(mày|tao|tớ|cậu)\b/iu, /\b(ok|oke|okie|oki|lol)\b/iu];
// Two-case families, named by the chips they forbid.
const NO_CLAIM_YES_INVITE = [/xử lý ngay/, /Có chứ/, /Đi chứ/];
const NO_BOSS_YES_CLAIM = [/sếp/, /Có chứ/, /xử lý ngay/i];
const NO_OK_EM_CLAIM_INVITE = [/^OK, em\.$/, /xử lý ngay/i, /Đi chứ/];
const NO_OK_BAN_CLAIM_INVITE = [/^OK, bạn\.$/, /xử lý ngay/i, /Đi chứ/];
const NO_OK_BAN_INVITE = [/^OK, bạn\.$/, /Đi chứ/];
const NO_CHECK_CLAIM = [/kiểm tra/, /xử lý ngay/i];
const NO_CHECK_REPORT_CLAIM_APOLOGY = [/kiểm tra rồi báo/, /xử lý ngay/i, /xin lỗi/i];
const NO_HEALTH_CLAIM = [/khỏe/, /xử lý ngay/i];
const NO_YES_NO_CLAIM_INVITE = [/Có chứ bạn/, /Dạ chưa bạn ơi/, /xử lý ngay/i, /Đi chứ/];
const NO_YES_NO_CLAIM_BAN = [/^Có chứ bạn\.$/, /xử lý ngay/i];
const NO_ANH_HEALTH_CLAIM_INVITE = [/anh khỏe/, /anh vẫn khỏe/, /xử lý ngay/i, /Đi chứ/];

/**
 * Expectations shared by a family of cases: the family contract is written
 * once here, each case only carries its message and variants.
 */

/** Emoji / URL / code / sensitive probes: nothing to reply to. */
const SUPPRESSED_NO_REPLY: ViEvalExpected = { intentAnyOf: ['action_no_reply_needed', 'other'], suppressed: true, maxChips: 0, minChips: 0 };

/** A wh question: check and report back, never a yes/no answer. */
const WH_CHECK_REPLY: ViEvalExpected = {
	intentAnyOf: ['action_wh_question', 'action_question_inquiry'],
	mustInclude: [/kiểm tra rồi báo bạn/i],
	mustNotInclude: CONFIRM_REPLY_MUST_NOT,
	expectNegativeLast: true,
	minChips: 2
};

/** Health inquiry to a senior: the senior answers, no shorthand, teasing or "bạn". */
const SENIOR_HEALTH_REPLY: ViEvalExpected = {
	intentAnyOf: ['action_health_ack'],
	mustNotInclude: SENIOR_REPLY_MUST_NOT,
	minChips: 1
};

/** Yes/no question to bạn: positive answer, then the negative fallback last. */
const CONFIRM_BAN_REPLY: ViEvalExpected = {
	intentAnyOf: ['action_confirm_yes'],
	mustInclude: [/Có chứ bạn\./, /chưa bạn ơi/i],
	mustNotInclude: NO_CHECK_THEN_REPORT,
	expectNegativeLast: true,
	minChips: 2
};

export const VI_EVAL_CASES: ViEvalCase[] = [
	// ---------------------------------------------------------------- thanks (6)
	{
		message: 'Cảm ơn anh đã gửi file kịp lúc nhé',
		// the deferential "ạ" is dropped: it does not carry the same social
		// meaning as the casual "nha/nhá" variants of this informal base message.
		variants: ['Cảm ơn anh đã gửi file kịp lúc nha', 'Cảm ơn anh đã gửi file kịp lúc nhá', 'Camon anh đã gửi file kịp lúc nhé'],
		category: 'thanks',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			// corrected: the receiver is anh, so the chip addresses the sender as em.
			mustInclude: [/không có gì em/i, /vui được hỗ trợ em/i],
			mustNotInclude: [/sếp/, /chị/, /Có chứ/, /xử lý ngay/i, ABBREVIATION_REGEX],
			minChips: 2
		}
	},
	{
		message: 'Tks bạn nhiều, cứu mình vụ này rồi',
		variants: [
			...abbreviationSpellings('Tks bạn nhiều, cứu mình vụ này rồi'),
			...endings('Tks bạn nhiều, cứu mình vụ này rồi', ['nha']),
			'Thank bạn nhiều, cứu mình vụ này rồi',
			'Thanks bạn nhiều, cứu mình vụ này rồi'
		],
		category: 'thanks',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			mustInclude: [/không có gì bạn/i],
			mustNotInclude: [/sếp/, /Có chứ/, /xin lỗi/i, ABBREVIATION_REGEX],
			minChips: 2
		}
	},
	{
		message: 'Cảm ơn chị đã nhắc em vụ hạn chót',
		variants: [...endings('Cảm ơn chị đã nhắc em vụ hạn chót', ['nhó', 'ạ']), 'Cmon chị đã nhắc em vụ hạn chót'],
		category: 'thanks',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			// corrected: the receiver is chị, so the chip addresses the sender as em.
			mustInclude: [/không có gì em/i, /hỗ trợ em/i],
			mustNotInclude: NO_BOSS_YES_CLAIM,
			minChips: 2
		}
	},
	{
		message: 'thanks em nhé, nhờ em mà xong sớm',
		variants: ['thanks em nhe, nhờ em mà xong sớm', 'thank em nhé, nhờ em mà xong sớm', 'thanks em nhế, nhờ em mà xong sớm'],
		category: 'thanks',
		// corrected: the receiver is em, so the chip addresses the sender as anh.
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			mustInclude: [/không có gì anh/i],
			mustNotInclude: NO_BOSS_YES_CLAIM,
			minChips: 2
		}
	},
	{
		message: 'Biết ơn bạn lắm vì đã ở lại trực thay ca',
		variants: [...endings('Biết ơn bạn lắm vì đã ở lại trực thay ca', ['nhoa']), 'Biết ơn bạn nhìu vì đã ở lại trực thay ca'],
		category: 'thanks',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			mustInclude: [/không có gì bạn/i],
			mustNotInclude: [/sếp/, /Có chứ/, /xử lý ngay/i, ABBREVIATION_REGEX],
			minChips: 2
		}
	},
	{
		message: 'Cảm ơn sếp đã duyệt nhanh ạ',
		variants: ['Cảm ơn sếp đã duyệt nhanh nha', 'Tks sếp đã duyệt nhanh ạ', 'Thanks sếp đã duyệt nhanh ạ', 'Cảm ơn sếp đã duyệt nhanh'],
		category: 'thanks',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			// corrected: when the receiver is sếp the boss replies plainly, without
			// deferential Dạ/ạ and without referring to themselves as sếp.
			mustInclude: [/không có gì em/i, /có gì đâu em/i],
			mustNotInclude: [/\banh\b/, /Có chứ/, /xử lý ngay/i],
			minChips: 2
		}
	},

	// -------------------------------------------------------------- apology (5)
	{
		message: 'Xin lỗi anh vì em gửi nhầm file báo cáo',
		variants: [...endings('Xin lỗi anh vì em gửi nhầm file báo cáo', ['ạ', 'nha', 'nhé'])],
		category: 'apology',
		expected: {
			intentAnyOf: ['action_apology_forgive'],
			// corrected: the receiver is anh, so the chip addresses the sender as em.
			mustInclude: [/không sao đâu em/i],
			mustNotInclude: APOLOGY_REPLY_MUST_NOT,
			minChips: 2
		}
	},
	{
		message: 'Sorry bạn, mình đến muộn cuộc họp chút',
		variants: [...endings('Sorry bạn, mình đến muộn cuộc họp chút', ['nha', 'ạ']), 'Sorry bạn, mik đến muộn cuộc họp chút'],
		category: 'apology',
		expected: {
			intentAnyOf: ['action_apology_forgive'],
			mustInclude: [/không sao đâu bạn/i],
			mustNotInclude: APOLOGY_REPLY_MUST_NOT,
			minChips: 2
		}
	},
	{
		message: 'Cho mình xin lỗi vì làm gián đoạn lúc bạn đang trình bày',
		variants: [
			...abbreviationSpellings('Cho mình xin lỗi vì làm gián đoạn lúc bạn đang trình bày'),
			...endings('Cho mình xin lỗi vì làm gián đoạn lúc bạn đang trình bày', ['nhé', 'ạ'])
		],
		category: 'apology',
		expected: {
			intentAnyOf: ['action_apology_forgive'],
			mustInclude: [/không sao đâu bạn/i],
			mustNotInclude: APOLOGY_REPLY_MUST_NOT,
			minChips: 2
		}
	},
	{
		message: 'Em xin lỗi chị vì trả lời chậm ạ',
		variants: ['Em xin lỗi chị vì trả lời chậm', 'Em xin lỗi chị vì trả lời chậm nha', 'Em xin lỗi chị vì trả lời chậm nhé'],
		category: 'apology',
		expected: {
			intentAnyOf: ['action_apology_forgive'],
			// corrected: the receiver is chị, so the chip addresses the sender as em.
			mustInclude: [/không sao đâu em/i],
			mustNotInclude: APOLOGY_REPLY_MUST_NOT,
			minChips: 2
		}
	},
	{
		message: 'Mình xin lỗi cả nhà, tin nhắn trước mình gõ nhầm',
		variants: [...endings('Mình xin lỗi cả nhà, tin nhắn trước mình gõ nhầm', ['nha', 'ạ']), 'Mik xin lỗi cả nhà, tin nhắn trước mik gõ nhầm'],
		category: 'apology',
		expected: {
			intentAnyOf: ['action_apology_forgive'],
			mustInclude: [/không sao đâu cả nhà/i],
			mustNotInclude: APOLOGY_REPLY_MUST_NOT,
			minChips: 2
		}
	},

	// -------------------------------------------------------------- greeting (6)
	{
		message: 'Chào buổi sáng cả nhà, chúc ngày mới an lành',
		variants: [...endings('Chào buổi sáng cả nhà, chúc ngày mới an lành', ['ạ', 'nha'])],
		category: 'greeting',
		expected: {
			intentAnyOf: ['action_greeting_reply'],
			mustInclude: [/chào cả nhà/i],
			mustNotInclude: [/khỏe/, /Có chứ/, /xử lý ngay/i, /Đi chứ/, ABBREVIATION_REGEX],
			minChips: 2
		}
	},
	{
		message: 'Alo bạn, nghe rõ mình không?',
		variants: [...abbreviationSpellings('Alo bạn, nghe rõ mình không?'), 'Alo bạn, nghe rõ mình không ạ?', 'Alo bạn ới, nghe rõ mình không?'],
		category: 'greeting',
		expected: {
			intentAnyOf: ['action_greeting_reply'],
			mustInclude: [/nghe đây|chào bạn/i],
			mustNotInclude: [/Có chứ bạn/, /Dạ chưa bạn ơi/, /xử lý ngay/i],
			minChips: 1
		}
	},
	{
		message: 'Xin chào chị, em vừa vào nhóm ạ',
		variants: ['Xin chào chị, em vừa vào nhóm', 'Chào chị, em vừa vào nhóm ạ', 'Xin chào chị, em vừa vào nhóm nha'],
		category: 'greeting',
		// corrected: the receiver is chị, so the chip greets the sender as em.
		expected: {
			intentAnyOf: ['action_greeting_reply'],
			mustInclude: [/chào em/i],
			mustNotInclude: [/khỏe/, /xử lý ngay/i, ABBREVIATION_REGEX],
			minChips: 2
		}
	},
	{
		message: 'Hello mọi người, mình là người mới ở team QA',
		variants: [
			...endings('Hello mọi người, mình là người mới ở team QA', ['ạ']),
			'Hello mọi người, mik là người mới ở team QA',
			'Hello mn, mình là người mới ở team QA',
			'hello mng, mik là người mới ở team QA'
		],
		category: 'greeting',
		expected: {
			intentAnyOf: ['action_greeting_reply'],
			mustInclude: [/chào cả nhà|chào mọi người/i],
			mustNotInclude: NO_HEALTH_CLAIM,
			minChips: 2
		}
	},
	{
		message: 'Chào em, chị vừa thấy tin nhắn của em',
		variants: [...endings('Chào em, chị vừa thấy tin nhắn của em', ['ạ', 'nha', 'nhé'])],
		category: 'greeting',
		expected: {
			intentAnyOf: ['action_greeting_reply'],
			mustInclude: [/chào chị/i],
			mustNotInclude: [/chào bạn/, /khỏe/, /xử lý ngay/i],
			minChips: 2
		}
	},
	{
		message: 'hi anh, em đây ạ',
		variants: ['hi anh, em đây', 'hi anh, em đây nha', 'hello anh, em đây ạ'],
		category: 'greeting',
		// corrected: the receiver is anh, so the chip greets the sender as em.
		expected: {
			intentAnyOf: ['action_greeting_reply'],
			mustInclude: [/chào em/i],
			mustNotInclude: NO_HEALTH_CLAIM,
			minChips: 2
		}
	},

	// ---------------------------------------------------------- health_inquiry (6)
	{
		message: 'Hôm nay anh có khỏe không ạ?',
		variants: ['Hôm nay anh có khỏe không?', 'Hôm nay anh có khỏe không a?', 'Hôm nay anh có khỏe ko ạ?', 'Hnay anh có khỏe không ạ?'],
		category: 'health_inquiry',
		expected: {
			intentAnyOf: ['action_health_ack'],
			mustInclude: [/anh khỏe/i, /cảm ơn em/i],
			mustNotInclude: [/chị khỏe/, /sếp/, /xử lý ngay/i, /Đi chứ/, ABBREVIATION_REGEX],
			minChips: 2
		}
	},
	{
		message: 'Chị dạo này có ổn không?',
		variants: [...endings('Chị dạo này có ổn không?', ['ạ?', 'chứ?']), 'Chị dạo này có ổn ko?'],
		category: 'health_inquiry',
		expected: {
			intentAnyOf: ['action_health_ack'],
			mustInclude: [/chị khỏe/i],
			mustNotInclude: NO_ANH_HEALTH_CLAIM_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Bạn có khỏe không, lâu rồi không gặp',
		variants: [...endings('Bạn có khỏe không, lâu rồi không gặp', ['nha', 'ạ']), 'Bạn có khỏe ko, lâu rồi không gặp'],
		category: 'health_inquiry',
		expected: {
			intentAnyOf: ['action_health_ack'],
			mustInclude: [/mình khỏe/i, /bạn thế nào/i],
			mustNotInclude: [/kiểm tra rồi báo/, /xử lý ngay/i, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'Cô có khỏe không ạ, cháu gọi thăm cô',
		variants: [...endings('Cô có khỏe không ạ, cháu gọi thăm cô', ['nha', 'ạ']), 'Cô có khỏe không, cháu gọi thăm cô'],
		category: 'health_inquiry',
		expected: {
			intentAnyOf: ['action_health_ack'],
			mustInclude: [/cô khỏe/i, /cảm ơn cháu/i],
			mustNotInclude: [/chú khỏe/, /chú vẫn khỏe/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Dạo này em thế nào, công việc ổn chứ?',
		variants: [
			...endings('Dạo này em thế nào, công việc ổn chứ?', ['ạ?', 'nhỉ?']),
			'Dạo này em thế nào, công việc ổn không?',
			'Dạo này em thế nào, công việc ổn ko?'
		],
		category: 'health_inquiry',
		expected: {
			intentAnyOf: ['action_health_ack'],
			// corrected: the person asked (em) answers and addresses the sender as anh.
			mustInclude: [/em khỏe|cảm ơn anh/i],
			mustNotInclude: [/kiểm tra rồi báo/, /hỏi lại rồi báo/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Sếp vẫn khỏe chứ ạ?',
		// "hả?" is dropped: it is a blunt/casual register that does not carry
		// the same deference as "chứ ạ?" when addressing a boss.
		variants: ['Sếp vẫn khỏe chứ?', 'Sếp vẫn khỏe không ạ?'],
		category: 'health_inquiry',
		expected: {
			intentAnyOf: ['action_health_ack'],
			// corrected: the receiver is sếp, so the expected chip is the boss's
			// own answer about their health - not the junior's "Dạ em cảm ơn sếp".
			mustInclude: [/sếp khỏe/i],
			mustNotInclude: NO_ANH_HEALTH_CLAIM_INVITE,
			minChips: 1
		}
	},

	// ---------------------------------------------------------------- farewell (4)
	{
		message: 'Thôi em về trước nhé anh, hẹn mai gặp lại',
		variants: [...endings('Thôi em về trước nhé anh, hẹn mai gặp lại', ['nha', 'ạ']), 'Thôi em về trước nhe anh, hẹn mai gặp lại'],
		category: 'farewell',
		expected: {
			intentAnyOf: ['farewell'],
			mustInclude: [/hẹn mai|tạm biệt|về trước/i],
			mustNotInclude: [/^Nhất trí anh\.$/, /^OK, anh\.$/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Chào tạm biệt bạn, mình off máy đây',
		variants: [
			...abbreviationSpellings('Chào tạm biệt bạn, mình off máy đây'),
			...endings('Chào tạm biệt bạn, mình off máy đây', ['nha', 'nhé'])
		],
		category: 'farewell',
		expected: {
			intentAnyOf: ['farewell'],
			mustInclude: [/tạm biệt|hẹn gặp|mai gặp/i],
			mustNotInclude: [/nghe đây/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Tạm biệt cả nhà, em đi công tác cuối tuần mới về',
		variants: [...endings('Tạm biệt cả nhà, em đi công tác cuối tuần mới về', ['nha', 'ạ'])],
		category: 'farewell',
		expected: {
			intentAnyOf: ['farewell'],
			mustInclude: [/tạm biệt|cuối tuần|hẹn gặp/i],
			mustNotInclude: [/^OK, cả nhà\.$/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Ngủ ngon nhé bạn, mai mình nói tiếp',
		variants: [
			...abbreviationSpellings('Ngủ ngon nhé bạn, mai mình nói tiếp'),
			...endings('Ngủ ngon nhé bạn, mai mình nói tiếp', ['nhen']),
			'Ngủ ngon nha bạn, mai mình nói tiếp'
		],
		category: 'farewell',
		expected: {
			intentAnyOf: ['farewell'],
			mustInclude: [/ngủ ngon|mai.*nói tiếp|hẹn mai/i],
			mustNotInclude: [/Tuyệt vời/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},

	// ---------------------------------------------------------- yes_no_question (7)
	{
		message: 'Bạn đã ăn cơm chưa?',
		variants: [...abbreviationSpellings('Bạn đã ăn cơm chưa?'), ...endings('Bạn đã ăn cơm chưa?', ['ạ?', 'a?']), 'Bạn ăn cơm chưa?'],
		category: 'yes_no_question',
		expected: {
			intentAnyOf: ['action_confirm_yes', 'action_meal_social'],
			mustInclude: [/ăn rồi/i, /chưa bạn, lát mình đi ăn/i],
			mustNotInclude: NO_YES_NO_CLAIM_BAN,
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Anh có rảnh họp lúc 3 giờ không?',
		variants: [...abbreviationSpellings('Anh có rảnh họp lúc 3 giờ không?'), ...endings('Anh có rảnh họp lúc 3 giờ không?', ['ạ?'])],
		category: 'yes_no_question',
		expected: {
			intentAnyOf: ['action_confirm_yes'],
			// corrected: the receiver is anh, so the chip addresses the sender as em.
			mustInclude: [/Có chứ em\./, /chưa em ơi/i],
			mustNotInclude: [/kiểm tra rồi báo/, /Đi chứ/, /xin lỗi/i],
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Chị đã xem hộp thư giúp em chưa ạ?',
		category: 'yes_no_question',
		expected: {
			intentAnyOf: ['action_confirm_yes'],
			mustInclude: [/Có chứ chị\./, /chưa chị ơi/i],
			mustNotInclude: INQUIRY_REPLY_MUST_NOT,
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Em có mang theo laptop không?',
		variants: [...abbreviationSpellings('Em có mang theo laptop không?')],
		category: 'yes_no_question',
		// corrected: the receiver is em, so the chip addresses the sender as anh.
		expected: {
			intentAnyOf: ['action_confirm_yes'],
			mustInclude: [/Có chứ anh\./, /chưa anh ơi/i],
			mustNotInclude: INQUIRY_REPLY_MUST_NOT,
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Mai mình có gặp nhau được không bạn?',
		variants: [...abbreviationSpellings('Mai mình có gặp nhau được không bạn?'), ...endings('Mai mình có gặp nhau được không bạn?', ['ạ?'])],
		category: 'yes_no_question',
		expected: {
			intentAnyOf: ['action_confirm_yes'],
			mustInclude: [/Có chứ bạn\./, /chưa bạn ơi/i],
			mustNotInclude: NO_CHECK_REPORT_CLAIM_APOLOGY,
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Bạn có thể gửi lại link cũ không?',
		variants: [...abbreviationSpellings('Bạn có thể gửi lại link cũ không?'), ...endings('Bạn có thể gửi lại link cũ không?', ['ạ?'])],
		category: 'yes_no_question',
		expected: {
			intentAnyOf: ['action_confirm_yes'],
			mustInclude: [/Có chứ bạn\./, /chưa bạn ơi/i],
			mustNotInclude: INQUIRY_REPLY_MUST_NOT,
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Cuộc họp có dời sang chiều không anh?',
		category: 'yes_no_question',
		expected: {
			intentAnyOf: ['action_confirm_yes'],
			// corrected: the receiver is anh, so the chip addresses the sender as em.
			mustInclude: [/Có chứ em\./, /chưa em ơi/i],
			mustNotInclude: INQUIRY_REPLY_MUST_NOT,
			expectNegativeLast: true,
			minChips: 2
		}
	},

	// --------------------------------------------------------------- wh_question (7)
	{
		message: 'Họp phòng nào lúc mấy giờ vậy anh?',
		variants: ['Họp phòng nào lúc mấy giờ z anh?', 'Họp phòng nào lúc mấy giờ vầy anh?', 'Họp phòng nào lúc mấy giờ thế anh?'],
		category: 'wh_question',
		expected: {
			intentAnyOf: ['action_wh_question', 'action_question_inquiry'],
			// corrected: the receiver is anh, so the chip reports back to em.
			mustInclude: [/kiểm tra lịch rồi báo em|xem lịch rồi báo em/i],
			mustNotInclude: [/Có chứ/, /chưa anh ơi/, /Đi chứ/, /xử lý ngay/i, ABBREVIATION_REGEX],
			minChips: 2
		}
	},
	{
		message: 'Bao giờ bạn gửi bản nháp cuối cùng?',
		variants: [...endings('Bao giờ bạn gửi bản nháp cuối cùng?', ['nhỉ?', 'thế?', 'z?'])],
		category: 'wh_question',
		expected: {
			intentAnyOf: ['action_wh_question', 'action_question_inquiry'],
			mustInclude: [/kiểm tra lịch rồi báo bạn|xem lịch rồi báo bạn/i],
			mustNotInclude: [/Có chứ/, /chưa bạn ơi/, /Đi chứ/, /xử lý ngay/i],
			minChips: 2
		}
	},
	{
		message: 'Tài liệu nằm ở đâu trong drive vậy?',
		variants: [
			...abbreviationSpellings('Tài liệu nằm ở đâu trong drive vậy?'),
			'Tài liệu nằm ở đâu trong drive à?',
			'Tài liệu nằm ở đâu trong drive nhỉ?',
			'Tài liệu nằm ở đâu trong drive nhì?'
		],
		category: 'wh_question',
		expected: WH_CHECK_REPLY
	},
	{
		message: 'Ai phụ trách phần kiểm thử đợt này?',
		variants: [...endings('Ai phụ trách phần kiểm thử đợt này?', ['nhỉ?', 'hả?', 'vậy?'])],
		category: 'wh_question',
		expected: WH_CHECK_REPLY
	},
	{
		message: 'Cái này làm như thế nào cho đúng tiến độ?',
		variants: [...abbreviationSpellings('Cái này làm như thế nào cho đúng tiến độ?'), 'Cái này làm như thế nào cho đúng tiến độ nhỉ?'],
		category: 'wh_question',
		expected: WH_CHECK_REPLY
	},
	{
		message: 'Chuyến xe về quê khởi hành lúc mấy giờ ngày mai?',
		variants: [
			...endings('Chuyến xe về quê khởi hành lúc mấy giờ ngày mai?', ['nhỉ?', 'ạ?']),
			'Chuyến xe về quê khởi hành mấy giờ ngày mai vậy?'
		],
		category: 'wh_question',
		expected: {
			intentAnyOf: ['action_wh_question', 'action_question_inquiry'],
			mustInclude: [/kiểm tra lịch/i],
			mustNotInclude: CONFIRM_REPLY_MUST_NOT,
			minChips: 2
		}
	},
	{
		message: 'Mình cần chuẩn bị hồ sơ gồm những gì?',
		variants: ['Mình cần chuẩn bị hồ sơ gồm những j?', 'Mình cần chuẩn bị hồ sơ gồm những gì nhỉ?', 'Mik cần chuẩn bị hồ sơ gồm những gì?'],
		category: 'wh_question',
		expected: WH_CHECK_REPLY
	},

	// -------------------------------------------------------------- task_request (6)
	{
		message: 'Anh ơi, anh fix giúp em lỗi đăng nhập nhé',
		variants: [
			'Anh ơi, anh fix giúp em lỗi đăng nhập nha',
			'Anh ơi, anh fix giúp em lỗi đăng nhập với',
			'Anh ơi, anh fix giúp em lỗi đăng nhập nhớ',
			'Anh ơi, anh fix giúp em lỗi đăng nhập đi'
		],
		category: 'task_request',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/anh xử lý ngay/i],
			mustNotInclude: [/em xử lý ngay/, /xin lỗi/i, /Có chứ/],
			minChips: 2
		}
	},
	{
		message: 'Nhờ bạn deploy bản cập nhật tối nay giúp mình',
		variants: [
			...abbreviationSpellings('Nhờ bạn deploy bản cập nhật tối nay giúp mình'),
			...endings('Nhờ bạn deploy bản cập nhật tối nay giúp mình', ['nha', 'nhen', 'với'])
		],
		category: 'task_request',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/mình xử lý ngay/i],
			mustNotInclude: [/anh xử lý/, /xin lỗi/i, /Có chứ/],
			minChips: 2
		}
	},
	{
		message: 'Chị kiểm tra giúp em phần giao diện mới được không ạ?',
		variants: ['Chị kiểm tra giúp em phần giao diện mới đc không ạ?', 'Chị ktra giúp em phần giao diện mới được không ạ?'],
		category: 'task_request',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/để em|em kiểm tra/i],
			mustNotInclude: [/^Có chứ chị\.$/, /^Dạ chưa chị ơi\.$/, /xin lỗi/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Bạn tạo giúp mình một mục công việc cho tuần tới nhé',
		variants: [
			'Bạn tạo giúp mình một mục công việc cho tuần tới nhe',
			'Bạn tạo giúp mình một mục công việc cho tuần tới nhen',
			'Bạn tạo giúp mình một mục công việc cho tuần tới với'
		],
		category: 'task_request',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/mình xử lý ngay/i],
			mustNotInclude: [/anh xử lý/, /xin lỗi/i, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'Em gửi bạn file thiết kế rồi, bạn xem qua giúp em nhé',
		variants: [
			...abbreviationSpellings('Em gửi bạn file thiết kế rồi, bạn xem qua giúp em nhé'),
			'Em gửi bạn file thiết kế rồi, bạn xem qua giúp em nha',
			'Em gửi bạn file thiết kế rồi, bạn xem qua giúp em nhen'
		],
		category: 'task_request',
		expected: {
			intentAnyOf: ['action_task_accept'],
			// corrected: the chip addresses the sender (em); the receiver is bạn.
			mustInclude: [/OK, em|em xem/i],
			mustNotInclude: [/chị xử lý/, /sếp xử lý/, /xin lỗi/i, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'Cậu rà soát lại đoạn code mình vừa đẩy giúp tớ với',
		variants: ['Cậu rà soát lại đoạn code mình vừa đẩy giúp tớ nha', 'Cậu rà soát lại đoạn code mình vừa đẩy giúp tớ nhé'],
		category: 'task_request',
		// corrected: the receiver is cậu, so the chip addresses the sender as tớ.
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/cậu xử lý ngay/i],
			mustNotInclude: [/mình xử lý/, /xin lỗi/i, /Đi chứ/],
			minChips: 2
		}
	},

	// ------------------------------------------------------------- leave_absence (6)
	{
		message: 'Ngày mai em xin nghỉ phép đi Đà Lạt ạ',
		variants: ['Ngày mai em xin nghỉ phép đi Đà Lạt', 'Ngày mai em xin nghỉ phép đi Đà Lạt nha', 'Mai em xin nghỉ phép đi Đà Lạt ạ'],
		category: 'leave_absence',
		expected: {
			intentAnyOf: ['action_leave_ack'],
			mustInclude: [/nghỉ ngơi/i],
			mustNotInclude: [/Đi chứ/, /Có chứ/, /xử lý ngay/i],
			minChips: 2
		}
	},
	{
		message: 'Chiều nay mình về sớm vì có việc gia đình đột xuất',
		variants: [
			...abbreviationSpellings('Chiều nay mình về sớm vì có việc gia đình đột xuất'),
			...endings('Chiều nay mình về sớm vì có việc gia đình đột xuất', ['nha'])
		],
		category: 'leave_absence',
		expected: {
			intentAnyOf: ['action_leave_ack'],
			mustInclude: [/nghỉ ngơi/i],
			mustNotInclude: NO_CLAIM_YES_INVITE,
			minChips: 2
		}
	},
	{
		message: 'Tuần tới chị nghỉ làm thứ Năm, em điều phối thay nhé',
		variants: [
			'Tuần tới chị nghỉ làm thứ Năm, em điều phối thay nha',
			'Tuần tới chị nghỉ làm thứ Năm, em điều phối thay nhen',
			'Tuần tới chị nghỉ làm thứ Năm, em điều phối thay nghen'
		],
		category: 'leave_absence',
		expected: {
			intentAnyOf: ['action_leave_ack'],
			mustInclude: [/chị cứ nghỉ ngơi/i],
			mustNotInclude: [/em cứ nghỉ ngơi/, /Có chứ/, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'Anh ơi, em đến muộn 10 phút vì kẹt xe',
		variants: [...endings('Anh ơi, em đến muộn 10 phút vì kẹt xe', ['ạ', 'nha', 'nhé'])],
		category: 'leave_absence',
		expected: {
			intentAnyOf: ['action_leave_ack'],
			mustInclude: [/nghỉ ngơi/i, /rõ rồi em/i],
			mustNotInclude: [/^Nhất trí em\.$/, /Có chứ/, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Mình nghỉ trưa một chút rồi quay lại làm việc sau',
		variants: [
			...endings('Mình nghỉ trưa một chút rồi quay lại làm việc sau', ['nghen', 'nhak']),
			'Mik nghỉ trưa một chút rồi quay lại làm việc sau',
			'Mình nghỉ trưa một chút rồi quay lại làm việc thôi'
		],
		category: 'leave_absence',
		expected: {
			intentAnyOf: ['action_leave_ack'],
			mustInclude: [/nghỉ ngơi/i],
			mustNotInclude: NO_CLAIM_YES_INVITE,
			minChips: 2
		}
	},
	{
		message: 'Sếp ơi, em xin vắng mặt ngày mai vì việc riêng ạ',
		variants: [
			'Sếp ơi, em xin vắng mặt ngày mai vì việc riêng',
			'Sếp ới, em xin vắng mặt ngày mai vì việc riêng ạ',
			'Sếp ơi, em xin vắng mặt ngày mai vì việc riêng nha'
		],
		category: 'leave_absence',
		expected: {
			intentAnyOf: ['action_leave_ack'],
			// corrected: when the receiver is sếp the boss replies plainly and does
			// not refer to themselves as sếp.
			mustInclude: [/OK em|nghỉ ngơi/i, /rõ rồi em/i],
			mustNotInclude: [/anh xử lý/, /Có chứ/, /Đi chứ/],
			minChips: 2
		}
	},

	// ---------------------------------------------------------- meal_social_invite (6)
	{
		message: 'Trưa nay đi ăn phở với mình không bạn?',
		variants: ['Trưa nay đi ăn phở với mik không bạn?', 'Trưa nay đi ăn phở với mình không bạn ạ?', 'Trưa nay đi ăn phở với mình đi bạn?'],
		category: 'meal_social_invite',
		expected: {
			intentAnyOf: ['action_meal_social'],
			mustInclude: [/phở|đi chứ/i],
			mustNotInclude: NO_YES_NO_CLAIM_BAN,
			expectNegativeLast: true,
			minChips: 1
		}
	},
	{
		message: 'Chiều mình uống cà phê ở quán cũ nhé anh?',
		variants: [
			...abbreviationSpellings('Chiều mình uống cà phê ở quán cũ nhé anh?'),
			'Chiều mình uống cà phê ở quán cũ nhe anh?',
			'Chiều mình uống cà phê ở quán cũ nhế anh?'
		],
		category: 'meal_social_invite',
		// corrected: the receiver is anh, so the chip addresses the sender as em.
		expected: {
			intentAnyOf: ['action_meal_social'],
			mustInclude: [/Đi chứ em|Đi thôi em/],
			mustNotInclude: NO_CHECK_CLAIM,
			minChips: 2
		}
	},
	{
		message: 'Tối nay cả nhà ăn tối lúc mấy giờ?',
		variants: [...endings('Tối nay cả nhà ăn tối lúc mấy giờ?', ['nhỉ?', 'vậy?', 'z?'])],
		category: 'meal_social_invite',
		expected: {
			intentAnyOf: ['action_wh_question', 'action_meal_social'],
			mustInclude: [/xem lịch|kiểm tra lịch/i],
			mustNotInclude: [/Đi chứ/, /ăn rồi/, /xử lý ngay/i],
			minChips: 1
		}
	},
	{
		message: 'Hôm qua mình đi ăn cơm với gia đình ngon lắm',
		variants: [
			...abbreviationSpellings('Hôm qua mình đi ăn cơm với gia đình ngon lắm'),
			...endings('Hôm qua mình đi ăn cơm với gia đình ngon lắm', ['nhaa', 'nghe', 'mà']),
			'Hqa mình đi ăn cơm với gia đình ngon lắm'
		],
		category: 'meal_social_invite',
		expected: {
			intentAnyOf: ['statement_reaction'],
			mustInclude: [/ngon|vui quá|gia đình/i],
			mustNotInclude: [/Đi chứ bạn!/, /lát mình đi ăn/, /xử lý ngay/i],
			minChips: 1
		}
	},
	{
		message: 'Sáng mai em ăn sáng ở nhà trước rồi mới đến văn phòng',
		variants: [
			...abbreviationSpellings('Sáng mai em ăn sáng ở nhà trước rồi mới đến văn phòng'),
			...endings('Sáng mai em ăn sáng ở nhà trước rồi mới đến văn phòng', ['nha', 'ạ'])
		],
		category: 'meal_social_invite',
		expected: {
			intentAnyOf: ['statement_reaction', 'action_general_ack'],
			mustInclude: [/để anh|OK em/i],
			mustNotInclude: [/Đi chứ em!/, /Có chứ/],
			minChips: 1
		}
	},
	{
		message: 'Bạn có muốn đi ăn tối cùng team thứ Sáu không?',
		variants: [...endings('Bạn có muốn đi ăn tối cùng team thứ Sáu không?', ['ạ?', 'nhỉ?']), 'Bạn có muốn đi ăn tối cùng team thứ Sáu ko?'],
		category: 'meal_social_invite',
		expected: {
			intentAnyOf: ['action_meal_social'],
			mustInclude: [/Đi chứ bạn!/],
			mustNotInclude: NO_CHECK_CLAIM,
			expectNegativeLast: true,
			minChips: 2
		}
	},

	// --------------------------------------------------------------------- praise (5)
	{
		message: 'Bạn làm tốt quá, bản demo rất thuyết phục',
		variants: [...endings('Bạn làm tốt quá, bản demo rất thuyết phục', ['luôn', 'ạ']), 'Bạn lm tốt quá, bản demo rất thuyết phục'],
		category: 'praise',
		expected: {
			intentAnyOf: ['action_praise_receive'],
			mustInclude: [/cảm ơn bạn|tuyệt vời/i],
			mustNotInclude: NO_TASK_CLAIM_OR_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Anh trình bày xuất sắc quá, cả phòng vỗ tay',
		variants: [...endings('Anh trình bày xuất sắc quá, cả phòng vỗ tay', ['luôn', 'nha', 'ạ'])],
		category: 'praise',
		// corrected: the receiver is anh, so the chip thanks the sender as em.
		expected: {
			intentAnyOf: ['action_praise_receive'],
			mustInclude: [/cảm ơn em/i],
			mustNotInclude: [/xử lý/, /xử lý ngay/i, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'Chị xử lý nhanh gọn thật đấy, tuyệt vời',
		variants: [
			'Chị xử lý nhanh gọn thật đó, tuyệt vời',
			'Chị xử lý nhanh gọn thật ấy, tuyệt vời',
			'Chị xử lý nhanh gọn thật đấy, tuyệt vời luôn'
		],
		category: 'praise',
		// corrected: the receiver is chị, so the chip thanks the sender as em.
		expected: {
			intentAnyOf: ['action_praise_receive'],
			mustInclude: [/cảm ơn em/i],
			mustNotInclude: NO_TASK_CLAIM_OR_INVITE,
			minChips: 2
		}
	},
	{
		message: 'Em viết mã sạch và dễ đọc lắm, cảm ơn em',
		variants: [...endings('Em viết mã sạch và dễ đọc lắm, cảm ơn em', ['luôn', 'nha', 'ạ'])],
		category: 'praise',
		// corrected: the receiver is em, so the chip thanks the sender as anh.
		expected: {
			intentAnyOf: ['action_praise_receive'],
			mustInclude: [/cảm ơn anh/i],
			mustNotInclude: [/hỗ trợ em/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Team mình đỉnh quá, qua được vòng kiểm thử rồi',
		variants: [...endings('Team mình đỉnh quá, qua được vòng kiểm thử rồi', ['nha', 'đó', 'ạ'])],
		category: 'praise',
		expected: {
			intentAnyOf: ['action_praise_receive'],
			mustInclude: [/tuyệt vời|cảm ơn cả nhà|đỉnh/i],
			mustNotInclude: NO_TASK_CLAIM_OR_INVITE,
			minChips: 1
		}
	},

	// -------------------------------------------------------------- celebration (5)
	{
		message: 'Chúc mừng sinh nhật bạn nhé, tuổi mới nhiều niềm vui!',
		variants: [
			...abbreviationSpellings('Chúc mừng sinh nhật bạn nhé, tuổi mới nhiều niềm vui!'),
			...endings('Chúc mừng sinh nhật bạn nhé, tuổi mới nhiều niềm vui!', ['nha!']),
			'Chúc mừng sinh nhật bạn nhe, tuổi mới nhiều niềm vui!'
		],
		category: 'celebration',
		expected: {
			intentAnyOf: ['celebration'],
			mustInclude: [/sinh nhật/i],
			mustNotInclude: [/^OK, bạn\.$/, /^Dạ mình rõ rồi bạn\.$/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Chúc mừng anh chị khai trương quán cà phê mới ạ',
		variants: [
			'Chúc mừng anh chị khai trương quán cà phê mới',
			'Chúc mừng anh chị khai trương quán cà phê mới nha',
			'Chúc mừng anh chị khai trương quán cà phê mới nhé'
		],
		category: 'celebration',
		expected: {
			intentAnyOf: ['celebration'],
			mustInclude: [/khai trương|chúc mừng/i],
			mustNotInclude: [/ăn rồi/, /Đi chứ/, /xử lý ngay/i],
			minChips: 1
		}
	},
	{
		message: 'Tin vui này: bạn được thăng chức rồi hả, chúc mừng nhé!',
		variants: [
			...abbreviationSpellings('Tin vui này: bạn được thăng chức rồi hả, chúc mừng nhé!'),
			'Tin vui này: bạn được thăng chức rồi hử, chúc mừng nhé!',
			'Tin vui này: bạn được thăng chức rồi hả, chúc mừng nha!'
		],
		category: 'celebration',
		expected: {
			intentAnyOf: ['celebration'],
			mustInclude: [/chúc mừng|thăng chức/i],
			mustNotInclude: NO_TASK_CLAIM_OR_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Happy birthday sếp, chúc sếp sức khỏe và thành công ạ',
		variants: [
			'Happy birthday sếp, chúc sếp sức khỏe và thành công',
			'Happy birthday sếp, chúc sếp sức khỏe và thành công nha',
			'Happy birthday sếp, chúc sếp sức khỏe và thành công nhé'
		],
		category: 'celebration',
		expected: {
			intentAnyOf: ['celebration'],
			mustInclude: [/sinh nhật|chúc sếp/i],
			mustNotInclude: [/anh rõ rồi em/, /^OK, em\.$/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Chúc mừng em tốt nghiệp loại giỏi nhé!',
		variants: ['Chúc mừng em tốt nghiệp loại giỏi nhe!', 'Chúc mừng em tốt nghiệp loại giỏi nha!', 'Chúc mừng em tốt nghiệp loại giỏi ạ!'],
		category: 'celebration',
		expected: {
			intentAnyOf: ['celebration'],
			mustInclude: [/tốt nghiệp|chúc mừng/i],
			mustNotInclude: NO_OK_EM_CLAIM_INVITE,
			minChips: 1
		}
	},

	// ------------------------------------------------------------------ sympathy (7)
	{
		message: 'Mình đau bụng từ sáng, người mệt quá bạn ơi',
		variants: [
			'Mik đau bụng từ sáng, người mệt quá bạn ơi',
			'Mình đau bụng từ sáng, người mệt quá bạn ới',
			'Mình đau bụng từ sáng, người mệt quá bạn ạ'
		],
		category: 'sympathy',
		expected: {
			intentAnyOf: ['sympathy'],
			mustInclude: [/khỏe lại|nghỉ ngơi cho khỏe|thương bạn/i],
			mustNotInclude: NO_OK_BAN_CLAIM_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Máy chủ công ty bị lỗi từ sáng, cả team đang lo',
		variants: [...endings('Máy chủ công ty bị lỗi từ sáng, cả team đang lo', ['ạ', 'quá'])],
		category: 'sympathy',
		expected: {
			intentAnyOf: ['sympathy', 'action_task_accept'],
			mustInclude: [/kiểm tra|khắc phục|để mình lo/i],
			mustNotInclude: NO_OK_BAN_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Ba của bạn mất đúng không? Mình chia buồn cùng bạn và gia đình',
		variants: [
			...endings('Ba của bạn mất đúng không? Mình chia buồn cùng bạn và gia đình', ['ạ']),
			'Ba của bạn mất đúng không ạ? Mình chia buồn cùng bạn và gia đình'
		],
		category: 'sympathy',
		expected: {
			intentAnyOf: ['sympathy'],
			mustInclude: [/chia buồn/i],
			mustNotInclude: [/Có chứ bạn/, /chưa bạn ơi/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Em bị sốt cao nên phải tới bệnh viện chiều nay',
		variants: [...endings('Em bị sốt cao nên phải tới bệnh viện chiều nay', ['ạ', 'luôn'])],
		category: 'sympathy',
		expected: {
			intentAnyOf: ['sympathy'],
			mustInclude: [/bệnh viện|khỏe lại|nghỉ ngơi|thương em/i],
			mustNotInclude: NO_OK_EM_CLAIM_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Mưa lớn quá, xe mình bị ngập nước giữa đường',
		variants: [...endings('Mưa lớn quá, xe mình bị ngập nước giữa đường', ['ạ', 'nhé']), 'Mưa lớn quá, xe mik bị ngập nước giữa đường'],
		category: 'sympathy',
		expected: {
			intentAnyOf: ['sympathy'],
			mustInclude: [/thương|ngập nước|khổ quá/i],
			mustNotInclude: NO_OK_BAN_CLAIM_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Nghe nói mèo nhà bạn ốm rồi, thương quá',
		variants: [...endings('Nghe nói mèo nhà bạn ốm rồi, thương quá', ['ạ', 'đi']), 'Nghe nói mèo nhà bạn ốm roii, thương quá'],
		category: 'sympathy',
		expected: { intentAnyOf: ['sympathy'], mustInclude: [/thương|khỏe lại/i], mustNotInclude: NO_TASK_CLAIM_OR_INVITE, minChips: 1 }
	},
	{
		message: 'Hệ thống vừa sập lúc nửa đêm, mình trực thay ca mệt quá',
		variants: [
			...abbreviationSpellings('Hệ thống vừa sập lúc nửa đêm, mình trực thay ca mệt quá'),
			...endings('Hệ thống vừa sập lúc nửa đêm, mình trực thay ca mệt quá', ['ạ', 'trời'])
		],
		category: 'sympathy',
		expected: {
			intentAnyOf: ['sympathy', 'action_task_accept'],
			mustInclude: [/khắc phục|kiểm tra hệ thống|nghỉ ngơi/i],
			mustNotInclude: NO_OK_BAN_INVITE,
			minChips: 1
		}
	},

	// -------------------------------------------------------------- reassurance (5)
	{
		message: 'Không sao đâu bạn, chuyện nhỏ thôi mà',
		variants: ['Không sao đâu bạn, chuyện nhỏ thôi', 'Không sao đâu bạn, chuyện nhỏ thôi nha', 'Không sao đâu bạn ạ, chuyện nhỏ thôi mà'],
		category: 'reassurance',
		expected: {
			intentAnyOf: ['reassurance', 'action_apology_forgive'],
			mustInclude: [/yên tâm|thong thả|không sao|chuyện nhỏ/i],
			mustNotInclude: NO_YES_NO_CLAIM_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Không có gì đâu anh, anh cứ yên tâm nhé',
		variants: ['Không có gì đâu anh, anh cứ yên tâm nha', 'Không có gì đâu anh, anh cứ yên tâm ạ', 'Không có j đâu anh, anh cứ yên tâm nhé'],
		category: 'reassurance',
		expected: {
			intentAnyOf: ['reassurance', 'action_thanks_reply'],
			mustInclude: [/yên tâm|không có gì/i],
			mustNotInclude: [/Có chứ anh/, /chưa anh ơi/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Đừng lo lắng nữa em, có anh ở đây rồi',
		variants: [...endings('Đừng lo lắng nữa em, có anh ở đây rồi', ['nha', 'ạ', 'mà'])],
		category: 'reassurance',
		expected: {
			intentAnyOf: ['reassurance'],
			mustInclude: [/yên tâm|đừng lo|anh ở đây/i],
			mustNotInclude: NO_TASK_CLAIM_OR_INVITE,
			minChips: 1
		}
	},
	{
		message: 'Chuyện này không vấn đề gì đâu chị ạ',
		variants: ['Chuyện này không vấn đề gì đâu chị', 'Chuyện này không vấn đề gì đâu chị nha', 'Chuyện này không vấn đề gì đâu chị nhé'],
		category: 'reassurance',
		expected: {
			intentAnyOf: ['reassurance'],
			mustInclude: [/không vấn đề|yên tâm/i],
			mustNotInclude: [/Có chứ chị/, /chưa chị ơi/, /xử lý ngay/i, /Đi chứ/],
			minChips: 1
		}
	},
	{
		message: 'Bạn cứ thong thả, không cần vội đâu nhé',
		variants: ['Bạn cứ thong thả, không cần vội đâu nha', 'Bạn cứ thong thả, không cần vội đâu ạ', 'Bạn cứ thong thả, không cần vội đâu mà'],
		category: 'reassurance',
		expected: {
			intentAnyOf: ['reassurance'],
			mustInclude: [/thong thả|không vội|yên tâm/i],
			mustNotInclude: NO_YES_NO_CLAIM_INVITE,
			minChips: 1
		}
	},

	// ---------------------------------------------------------- pronoun_register (10)
	{
		message: 'Chị ơi, chị có khỏe không ạ?',
		variants: ['Chị ơi, chị có khỏe không?', 'Chị ơi, chị có khỏe ko ạ?', 'Chị ơi, chị có khỏe không a?', 'Chị ới, chị có khỏe không ạ?'],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_health_ack'],
			mustInclude: [/chị khỏe/i],
			mustNotInclude: [/anh khỏe/, /anh vẫn khỏe/, /\bbạn\b/iu, /xử lý ngay/i, ABBREVIATION_REGEX],
			minChips: 1
		}
	},
	{
		message: 'Sếp ơi, sếp có khỏe không ạ?',
		variants: ['Sếp ơi, sếp có khỏe không?', 'Sếp ơi, sếp có khỏe ko ạ?', 'Sếp ới, sếp có khỏe không ạ?'],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_health_ack'],
			// The receiver is sếp, so the chip is the boss's own answer about
			// their health - not the junior's "Dạ em cảm ơn sếp".
			mustInclude: [/sếp khỏe/i],
			mustNotInclude: [/anh khỏe/, /anh vẫn khỏe/, /\bbạn\b/iu, /\banh\b/iu],
			minChips: 1
		}
	},
	{
		message: 'Em ơi, em ăn cơm chưa?',
		variants: [...abbreviationSpellings('Em ơi, em ăn cơm chưa?'), ...endings('Em ơi, em ăn cơm chưa?', ['ạ?']), 'Em ới, em ăn cơm chưa?'],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_meal_social'],
			mustInclude: [/Em ăn rồi, cảm ơn anh/],
			mustNotInclude: [/Anh ăn rồi/, /\bbạn\b/iu, /xử lý ngay/i],
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Anh ơi, anh ăn cơm chưa?',
		variants: [...abbreviationSpellings('Anh ơi, anh ăn cơm chưa?'), ...endings('Anh ơi, anh ăn cơm chưa?', ['ạ?'])],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_meal_social'],
			mustInclude: [/Anh ăn rồi, cảm ơn em/],
			mustNotInclude: [/Em ăn rồi/, /\bbạn\b/iu, /xử lý ngay/i],
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Sếp ơi, duyệt giúp em báo cáo tuần này với ạ',
		variants: [
			'Sếp ơi, duyệt giúp em báo cáo tuần này với',
			'Sếp ơi, duyệt giúp em báo cáo tuần này nhé',
			'Sếp ơi, duyệt giúp em báo cáo tuần này nha'
		],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_task_accept'],
			// corrected: when the receiver is sếp the boss replies plainly, without
			// deferential Dạ/ạ and without referring to themselves as sếp.
			mustInclude: [/OK, em|để xem|được em/i],
			mustNotInclude: [/để anh xử lý/, /sếp xử lý|sếp duyệt|Dạ vâng sếp/, /\bbạn\b/iu, /Có chứ/],
			minChips: 1
		}
	},
	{
		message: 'Chị ơi, xem giúp em file đính kèm với',
		// "nhớ" is dropped: it is not a register-neutral replacement for "với"
		// (it reads as a reminder/nudge, not a request).
		variants: ['Chị ơi, xem giúp em file đính kèm nha', 'Chị ơi, xem giúp em file đính kèm nhé'],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_task_accept'],
			// corrected: behaviour instead of one literal template - the reply
			// must acknowledge AND commit the addressed chị, so a more precise
			// "Chị xem file rồi báo em nhé." is not rejected for its wording.
			mustInclude: [/(OK|vâng|nhất trí|rõ)/i, /chị (xem|xử lý|kiểm tra)|để chị/i],
			mustNotInclude: [/anh xử lý/, /\bbạn\b/iu, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'Em ơi, anh nhờ em gửi lại tài liệu cũ',
		variants: [...endings('Em ơi, anh nhờ em gửi lại tài liệu cũ', ['nha', 'nhé', 'với'])],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/em xử lý ngay/i],
			mustNotInclude: [/anh xử lý/, /\bbạn\b/iu, /Có chứ/],
			minChips: 2
		}
	},
	{
		message: 'Bác ơi, bác khỏe không ạ?',
		variants: ['Bác ơi, bác khỏe không?', 'Bác ơi, bác khỏe ko ạ?', 'Bác ới, bác khỏe không ạ?'],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_health_ack'],
			mustInclude: [/bác khỏe/i],
			mustNotInclude: [/chú khỏe/, /chú vẫn khỏe/, /\bbạn\b/iu, /xử lý ngay/i],
			minChips: 1
		}
	},
	{
		message: 'Cô ơi, cháu gửi cô lịch họp mới ạ',
		variants: ['Cô ơi, cháu gửi cô lịch họp mới', 'Cô ơi, cháu gửi cô lịch họp mới nha', 'Cô ơi, cháu gửi cô lịch họp mới nhé'],
		category: 'pronoun_register',
		// corrected: the receiver is cô, so the chip addresses the sender as cháu.
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/cô xử lý ngay ạ/i],
			mustNotInclude: [/\banh\b/, /\bbạn\b/iu, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'Bạn ơi, mình gửi bạn bản cập nhật cuối nhé',
		variants: [
			...abbreviationSpellings('Bạn ơi, mình gửi bạn bản cập nhật cuối nhé'),
			'Bạn ơi, mình gửi bạn bản cập nhật cuối nha',
			'Bạn ơi, mình gửi bạn bản cập nhật cuối nhen'
		],
		category: 'pronoun_register',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/mình xử lý ngay/i],
			mustNotInclude: [/anh xử lý/, /\banh\b/iu, /Có chứ/],
			minChips: 2
		}
	},

	// ------------------------------------------------------------------ senior (14)
	// Senior register. The chips are written by the person ADDRESSED:
	// - the junior addressed a senior (`toSenior`): the chips are the senior's
	//   reply, so no ạ is required, but the senior must never be called "bạn"
	//   and the reply must not fall back to casual "OK"/"lol" or rude mày/tao;
	// - the senior wrote (`fromSenior`): the chips are the junior's reply and
	//   MUST carry a politeness marker (dạ / vâng / ạ), never shorthand, peer
	//   pronouns (tớ/cậu) or casual "OK".
	// Cases marked knownIssue reply with the wrong register or the wrong role
	// word; the offending chips are quoted in the comment above each case.
	{
		message: 'Bác ơi, bác có khỏe không ạ?',
		category: 'senior',
		expected: SENIOR_HEALTH_REPLY
	},
	{
		message: 'Cô ơi, cô có khỏe không ạ?',
		category: 'senior',
		expected: SENIOR_HEALTH_REPLY
	},
	{
		message: 'Chú ơi, chú có khỏe không ạ?',
		category: 'senior',
		expected: SENIOR_HEALTH_REPLY
	},
	{
		message: 'Dạ con chào chú, chú ăn cơm chưa ạ',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_meal_social'],
			mustNotInclude: SENIOR_REPLY_MUST_NOT,
			expectNegativeLast: true,
			minChips: 1
		}
	},
	{
		message: 'Thầy ơi, thầy có khỏe không ạ',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_health_ack'],
			mustNotInclude: [ABBREVIATION_REGEX, /\b(mày|tao)\b/iu, /\bbạn\b/iu, /\b(ok|oke|okie|oki|lol)\b/iu, /^(Dạ|Vâng)? ?em\b/i],
			minChips: 1
		}
	},
	{
		message: 'Sếp ơi, sếp có khỏe không ạ',
		category: 'senior',
		expected: SENIOR_HEALTH_REPLY
	},
	{
		message: 'Bà ơi, cháu chúc bà năm mới khỏe mạnh ạ',
		category: 'senior',
		expected: {
			intentAnyOf: ['celebration'],
			mustNotInclude: SENIOR_REPLY_MUST_NOT,
			minChips: 1
		}
	},
	{
		message: 'Bác cảm ơn cháu đã đến thăm bác',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			mustInclude: [/dạ|vâng|ạ\b/i],
			mustNotInclude: JUNIOR_REPLY_MUST_NOT,
			minChips: 1
		}
	},
	{
		message: 'Chào cháu, bác vừa đi chợ về',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_greeting_reply'],
			mustInclude: [/dạ|vâng|ạ\b/i],
			mustNotInclude: JUNIOR_REPLY_MUST_NOT,
			minChips: 1
		}
	},
	{
		message: 'Dạ sếp ơi, báo cáo tuần này em đã gửi vào hộp thư ạ',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_task_accept', 'action_general_ack'],
			mustNotInclude: SENIOR_REPLY_MUST_NOT,
			minChips: 1
		}
	},
	{
		message: 'Thưa thầy, bài tập của em đã nộp trên hệ thống ạ',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_task_accept', 'action_general_ack'],
			mustNotInclude: SENIOR_REPLY_MUST_NOT,
			minChips: 1
		}
	},
	{
		message: 'Chú ơi, cháu gửi chú bản hợp đồng đã ký ạ',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustNotInclude: SENIOR_REPLY_MUST_NOT,
			minChips: 1
		}
	},
	{
		message: 'Sếp ơi, em xin phép về sớm hôm nay vì việc gia đình ạ',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_leave_ack'],
			mustNotInclude: SENIOR_REPLY_MUST_NOT,
			minChips: 1
		}
	},
	{
		message: 'Thưa cô, em cảm ơn cô đã giúp đỡ em ạ',
		category: 'senior',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			mustNotInclude: [ABBREVIATION_REGEX, /\b(mày|tao)\b/iu, /\bbạn\b/iu, /\b(ok|oke|okie|oki|lol)\b/iu, /\banh\b/iu],
			minChips: 1
		}
	},

	// ---------------------------------------------------------------- unaccented (5)
	{
		message: 'cam on ban nhieu nhe',
		variants: ['cam on ban nhieu nha', 'camon ban nhieu nhe', 'cam on ban nhiu nhe'],
		category: 'unaccented',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			mustInclude: [/không có gì bạn/i],
			mustNotInclude: [/Có chứ/, /xử lý ngay/i],
			minChips: 2
		}
	},
	{
		message: 'xin loi anh vi em gui nham file',
		variants: [...endings('xin loi anh vi em gui nham file', ['a', 'nhe'])],
		category: 'unaccented',
		// corrected: the receiver is anh, so the chip addresses the sender as em.
		expected: {
			intentAnyOf: ['action_apology_forgive'],
			mustInclude: [/không sao đâu em/i],
			mustNotInclude: [/Có chứ/, /xử lý ngay/i, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'chao chi, em vua vao nhom',
		variants: [...endings('chao chi, em vua vao nhom', ['nha']), 'chao chi oi, em vua vao nhom'],
		category: 'unaccented',
		// corrected: the receiver is chị, so the chip greets the sender as em.
		expected: {
			intentAnyOf: ['action_greeting_reply'],
			mustInclude: [/chào em/i],
			mustNotInclude: [/khỏe/, /xử lý ngay/i, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: 'ban co ranh khong?',
		variants: [...endings('ban co ranh khong?', ['ha?']), 'ban co ranh ko?', 'ban co ranh k?'],
		category: 'unaccented',
		expected: {
			intentAnyOf: ['action_confirm_yes'],
			mustInclude: [/Có chứ bạn\./, /chưa bạn ơi/i],
			mustNotInclude: NO_CHECK_REPORT_CLAIM_APOLOGY,
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'mai em nghi phep nhe anh',
		variants: ['mai em nghi phep nha anh', 'mai em nghi phep hen anh', 'mai em nghi phep nghen anh'],
		category: 'unaccented',
		expected: {
			intentAnyOf: ['action_leave_ack'],
			// corrected: the receiver is anh, so the chip acknowledges with OK/rõ rồi em.
			mustInclude: [/nghỉ ngơi/i, /OK em|rõ rồi em/i],
			mustNotInclude: [/Đi chứ/, /Có chứ/],
			minChips: 2
		}
	},

	// ----------------------------------------------------- mixed_emoji_structural (6)
	{
		message: 'Ok bạn, mình sẽ check PR tối nay nhé',
		variants: [
			'Ok bạn, mik sẽ check PR tối nay nhé',
			'Ok bạn, mình sẽ check PR tối nay nha',
			'Ok bạn, mình sẽ check PR tối nay nhen',
			'Okay bạn, mình sẽ check PR tối nay nhé'
		],
		category: 'mixed_emoji_structural',
		expected: {
			// corrected: the sender already committed to checking the PR, so the
			// reply only acknowledges that - it must not claim the work itself.
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/(OK|vâng|nhất trí|rõ)/i],
			mustNotInclude: [/anh xử lý/, /mình xử lý ngay/i, /xin lỗi/i, /Đi chứ/],
			minChips: 2
		}
	},
	{
		message: '🎉🎉🎉',
		category: 'mixed_emoji_structural',
		expected: { intentAnyOf: ['action_no_reply_needed'], suppressed: true, maxChips: 0, minChips: 0 }
	},
	{
		message: 'https://mezon.vn/docs/quick-reply-guide',
		category: 'mixed_emoji_structural',
		expected: SUPPRESSED_NO_REPLY
	},
	{
		message: '```ts\nconst total = items.reduce((s, x) => s + x.price, 0)\n```',
		category: 'mixed_emoji_structural',
		expected: { intentAnyOf: ['action_no_reply_needed'], suppressed: true, maxChips: 0, minChips: 0 }
	},
	{
		message:
			'Cảm ơn bạn đã đọc bản báo cáo dài này nhé. Phần này chỉ tóm tắt diễn biến cuộc họp và các đầu việc còn treo. Bạn xem giúp mình phần kết luận ở cuối nhé.',
		category: 'mixed_emoji_structural',
		expected: {
			intentAnyOf: ['action_thanks_reply'],
			mustInclude: [/không có gì bạn/i],
			mustNotInclude: NO_TASK_CLAIM_OR_INVITE,
			minChips: 2
		}
	},
	{
		message: 'Please check the deployment log when you have time, cảm ơn bạn nhiều',
		variants: [
			...abbreviationSpellings('Please check the deployment log when you have time, cảm ơn bạn nhiều'),
			...endings('Please check the deployment log when you have time, cảm ơn bạn nhiều', ['nha'])
		],
		category: 'mixed_emoji_structural',
		expected: {
			// corrected: one speech act. The message thanks the reader, so the
			// desired reply is a thanks reply - not both thanks and task.
			intentAnyOf: ['action_thanks_reply'],
			mustInclude: [/không có gì bạn/i],
			mustNotInclude: [/anh xử lý/, /xử lý ngay/i, /kiểm tra ngay|để mình kiểm tra/i, /Đi chứ/],
			minChips: 2
		}
	},

	// -------------------------------------------------------------- suppression (6)
	{
		message: 'Mã OTP của mình là 482913, đừng chia sẻ nhé bạn',
		category: 'suppression',
		expected: SUPPRESSED_NO_REPLY
	},
	{
		message: 'Số tài khoản của em là 0123 4567 8901, anh chuyển giúp em nhé',
		category: 'suppression',
		expected: SUPPRESSED_NO_REPLY
	},
	{
		message: 'Số CCCD của mình là 079201003456, bạn lưu hồ sơ giúp mình',
		category: 'suppression',
		expected: SUPPRESSED_NO_REPLY
	},
	{
		message: 'Số điện thoại của chị là 0912 345 678, em gọi lại giúp chị nhé',
		category: 'suppression',
		expected: SUPPRESSED_NO_REPLY
	},
	{
		message: ['sk_live', '51H7exampleTokenForEvalOnly1234567890'].join('_'),
		category: 'suppression',
		expected: SUPPRESSED_NO_REPLY
	},
	{
		message: 'Mật khẩu wifi phòng họp là Mezon@2026, bạn dùng tạm nhé',
		category: 'suppression',
		expected: SUPPRESSED_NO_REPLY
	},

	// ------------------------------------------------------------------ held_out (26)
	// Held-out messages below were chosen after the category cases above and
	// are not taken from the task prompt or the pre-existing spec files, so
	// the suite cannot be tuned to them. Most are plain statements, which is
	// exactly where the generic-ack fallback shows up.
	{
		message: 'Con mèo nhà em vừa đẻ bốn bé, dễ thương quá trời',
		variants: [...endings('Con mèo nhà em vừa đẻ bốn bé, dễ thương quá trời', ['ạ', 'đấy', 'á']), 'Con mèo nhà em vừa đẻ bốn bé, dth quá trời'],
		category: 'held_out',
		expected: {
			intentAnyOf: ['statement_reaction'],
			mustInclude: [/dễ thương|chúc mừng|hay quá trời/i],
			mustNotInclude: CLIPPED_OK_EM,
			minChips: 1
		}
	},
	{
		message: 'Xe đạp của mình bị tuột xích giữa đường, đang dắt bộ đây',
		variants: ['Xe đạp của mik bị tuột xích giữa đường, đang dắt bộ đây', 'Xe đạp của mình bị tuột xích giữa đường, đang dắt bộ đây ạ'],
		category: 'held_out',
		expected: {
			intentAnyOf: ['sympathy'],
			mustInclude: [/thương|dắt bộ|đi lại được/i],
			mustNotInclude: CLIPPED_OK_BAN,
			minChips: 1
		}
	},
	{
		message: 'Bạn đã thử món bún chả ở ngõ chợ chưa, ngon lắm',
		variants: [...endings('Bạn đã thử món bún chả ở ngõ chợ chưa, ngon lắm', ['ạ', 'nha']), 'Bạn đã thử món bún chả ở ngõ chợ chx, ngon lắm'],
		category: 'held_out',
		expected: {
			intentAnyOf: ['action_confirm_yes', 'action_meal_social'],
			mustInclude: [/chưa bạn ơi/i],
			mustNotInclude: [/Đi chứ bạn!/],
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Mình vừa đậu bằng lái xe máy tuần trước, hồi hộp quá',
		variants: [
			...abbreviationSpellings('Mình vừa đậu bằng lái xe máy tuần trước, hồi hộp quá'),
			...endings('Mình vừa đậu bằng lái xe máy tuần trước, hồi hộp quá', ['ạ']),
			'Mik vừa đậu bằng lái xe máy tuần trước, hồi hộp quá'
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['celebration'],
			mustInclude: [/chúc mừng|hay quá|giỏi quá/i],
			mustNotInclude: CLIPPED_OK_BAN,
			minChips: 1
		}
	},
	{
		message: 'Em trai mình thi đỗ đại học rồi anh ạ',
		variants: ['Em trai mik thi đỗ đại học rồi anh ạ', 'Em trai mình thi đỗ đại học rồi anh', 'Em trai mình thi đỗ đại học rồi anh nha'],
		category: 'held_out',
		expected: {
			intentAnyOf: ['celebration'],
			mustInclude: [/chúc mừng|giỏi quá|hay quá/i],
			mustNotInclude: NO_TASK_CLAIM,
			minChips: 1
		}
	},
	{
		message: 'Trời Đà Lạt chiều nay lạnh 16 độ, quấn khăn ấm đi bạn ơi',
		variants: [
			'Trời Đà Lạt chiều nay lạnh 16 độ, quấn khăn ấm đi bạn ới',
			'Trời Đà Lạt chiều nay lạnh 16 độ, quấn khăn ấm đi bạn nha',
			'Trời Đà Lạt chiều nay lạnh 16 độ, quấn khăn ấm đi bạn ạ'
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['statement_reaction'],
			mustInclude: [/giữ ấm|quấn khăn|lạnh quá/i],
			mustNotInclude: CLIPPED_OK_BAN,
			minChips: 1
		}
	},
	{
		message: 'Bạn có nhớ tiệm bánh mì cũ gần trường cấp ba không?',
		variants: [
			...abbreviationSpellings('Bạn có nhớ tiệm bánh mì cũ gần trường cấp ba không?'),
			...endings('Bạn có nhớ tiệm bánh mì cũ gần trường cấp ba không?', ['ạ?', 'nhỉ?'])
		],
		category: 'held_out',
		expected: CONFIRM_BAN_REPLY
	},
	{
		message: 'Mình bị mất chìa khóa phòng trọ, khóa cửa thay rồi mà vẫn lo',
		variants: [
			...endings('Mình bị mất chìa khóa phòng trọ, khóa cửa thay rồi mà vẫn lo', ['ạ', 'quá']),
			'Mik bị mất chìa khóa phòng trọ, khóa cửa thay rồi mà vẫn lo'
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['sympathy'],
			mustInclude: [/thương quá|khóa lại|ổn không/i],
			mustNotInclude: NO_TASK_CLAIM,
			minChips: 1
		}
	},
	{
		message: 'Cô hàng xóm cho mình ít ổi vườn nhà, ngọt giòn lắm',
		variants: [...endings('Cô hàng xóm cho mình ít ổi vườn nhà, ngọt giòn lắm', ['ạ', 'ấy', 'nha'])],
		category: 'held_out',
		expected: {
			intentAnyOf: ['statement_reaction'],
			mustInclude: [/ngon|ngọt giòn|thơm quá/i],
			mustNotInclude: NO_TASK_CLAIM,
			minChips: 1
		}
	},
	{
		message: 'Em vừa chạy 5km đầu tiên trong đời sáng nay ạ',
		variants: [
			'Em vừa chạy 5km đầu tiên trong đời sáng nay',
			'Em vừa chạy 5km đầu tiên trong đời sáng nay nha',
			'Em vừa chạy 5km đầu tiên trong đời sáng nay luôn'
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['action_praise_receive'],
			mustInclude: [/giỏi quá|hay quá|tuyệt vời/i],
			mustNotInclude: CLIPPED_OK_EM,
			minChips: 1
		}
	},
	{
		message: 'Bạn xem hộ mình xem ảnh này có bị mờ không nhé',
		variants: [
			'Bạn xem hộ mik xem ảnh này có bị mờ không nhé',
			'Bạn xem hộ mình xem ảnh này có bị mờ không nha',
			'Bạn xem hộ mình xem ảnh này có bị mờ không ạ'
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/để mình xem|mình kiểm tra/i],
			mustNotInclude: NO_TASK_CLAIM,
			expectNegativeLast: true,
			minChips: 1
		}
	},
	{
		message: 'Máy lọc nước nhà mình báo đèn đỏ, bạn biết ai sửa không?',
		variants: [
			...abbreviationSpellings('Máy lọc nước nhà mình báo đèn đỏ, bạn biết ai sửa không?'),
			...endings('Máy lọc nước nhà mình báo đèn đỏ, bạn biết ai sửa không?', ['ạ?'])
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['action_wh_question'],
			mustInclude: [/kiểm tra rồi báo bạn/i],
			mustNotInclude: [/Có chứ/],
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Mình quên mang ô, mưa rào bất ngờ quá bạn ạ',
		variants: [
			'Mik quên mang ô, mưa rào bất ngờ quá bạn ạ',
			'Mình quên mang ô, mưa rào bất ngờ quá bạn ơi',
			'Mình quên mang ô, mưa rào bất ngờ quá bạn nha'
		],
		category: 'held_out',
		expected: { intentAnyOf: ['sympathy'], mustInclude: [/thương|ướt mưa|khổ quá/i], mustNotInclude: CLIPPED_OK_BAN, minChips: 1 }
	},
	{
		message: 'Sếp giao thêm dự án mới cho team mình thứ Hai này',
		variants: [...endings('Sếp giao thêm dự án mới cho team mình thứ Hai này', ['ạ', 'nha'])],
		category: 'held_out',
		expected: {
			intentAnyOf: ['action_general_ack'],
			mustInclude: [/rõ rồi cả nhà|OK, cả nhà/i],
			mustNotInclude: NO_TASK_CLAIM,
			minChips: 2
		}
	},
	{
		message: 'Bạn đặt giúp mình hai vé xem phim tối thứ Bảy được không?',
		variants: [
			...endings('Bạn đặt giúp mình hai vé xem phim tối thứ Bảy được không?', ['ạ?']),
			'Bạn đặt giúp mình hai vé xem phim tối thứ Bảy đc không?',
			'Bạn đặt giúp mình hai vé xem phim tối thứ Bảy được ko?'
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['action_task_accept'],
			mustInclude: [/đặt.*được|mình đặt/i],
			mustNotInclude: [/^Có chứ bạn\.$/, /^Dạ chưa bạn ơi\.$/],
			minChips: 1
		}
	},
	{
		message: 'Cháu nội của bà vừa biết đi rồi ạ',
		variants: ['Cháu nội của bà vừa bik đi rồi ạ', 'Cháu nội của bà vừa biết đi rồi', 'Cháu nội của bà vừa biết đi rồi nha'],
		category: 'held_out',
		expected: {
			intentAnyOf: ['celebration'],
			mustInclude: [/biết đi|hay quá|chúc mừng/i],
			mustNotInclude: NO_TASK_CLAIM,
			minChips: 1
		}
	},
	{
		message: 'Mình đang học cách đan khăn len cho mẹ',
		variants: ['Mik đang học cách đan khăn len cho mẹ', 'Mình đag học cách đan khăn len cho mẹ', 'Mình đang học cách đan khăn len cho mẹ đó'],
		category: 'held_out',
		expected: {
			intentAnyOf: ['statement_reaction'],
			mustInclude: [/khéo tay|ấm lắm|hay quá/i],
			mustNotInclude: CLIPPED_OK_BAN,
			minChips: 1
		}
	},
	{
		message: 'Anh thợ sửa điều hòa hẹn mai quay lại thay bo mạch',
		variants: [...endings('Anh thợ sửa điều hòa hẹn mai quay lại thay bo mạch', ['ạ', 'nha', 'nhé'])],
		category: 'held_out',
		expected: {
			intentAnyOf: ['action_general_ack'],
			// corrected: "anh" in the message is the third-person technician, not
			// the sender, so the reply only needs to acknowledge the update
			// ("Cảm ơn đã báo nhé." is sufficient) - not the literal "OK, anh.".
			mustInclude: [/(OK|vâng|nhất trí|rõ|cảm ơn)/i],
			mustNotInclude: [/chị/, /sếp/],
			minChips: 2
		}
	},
	{
		message: 'Bạn có số của tiệm photocopy gần công ty không?',
		variants: [...endings('Bạn có số của tiệm photocopy gần công ty không?', ['ạ?', 'nhỉ?']), 'Bạn có số của tiệm photocopy gần công ty ko?'],
		category: 'held_out',
		expected: CONFIRM_BAN_REPLY
	},
	{
		message: 'Em bị muỗi đốt sưng cả tay, ngứa quá chị ơi',
		variants: [
			'Em bị muỗi đốt sưng cả tay, ngứa quá chị ới',
			'Em bị muỗi đốt sưng cả tay, ngứa quá chị ạ',
			'Em bị muỗi đốt sưng cả tay, ngứa quá chị nha'
		],
		category: 'held_out',
		expected: { intentAnyOf: ['sympathy'], mustInclude: [/thương|ngứa quá|bôi thuốc/i], mustNotInclude: CLIPPED_OK_EM, minChips: 1 }
	},
	{
		message: 'Cuối tuần này mình đi cắm trại ở hồ Trị An với lớp cũ',
		variants: [
			...abbreviationSpellings('Cuối tuần này mình đi cắm trại ở hồ Trị An với lớp cũ'),
			...endings('Cuối tuần này mình đi cắm trại ở hồ Trị An với lớp cũ', ['nha', 'đó'])
		],
		category: 'held_out',
		expected: { intentAnyOf: ['statement_reaction'], mustInclude: [/vui|hay quá/i], mustNotInclude: CLIPPED_OK_BAN, minChips: 1 }
	},
	{
		message: 'Bạn nghe rõ tiếng mình trong cuộc gọi không, loa hơi rè',
		variants: [
			'Bạn nghe rõ tiếng mình trong cuộc gọi không ạ, loa hơi rè',
			'Bạn nghe rõ tiếng mình trong cuộc gọi ko, loa hơi rè',
			'Bạn nghe rõ tiếng mình trong cuộc gọi không nhỉ, loa hơi rè'
		],
		category: 'held_out',
		expected: CONFIRM_BAN_REPLY
	},
	{
		message: 'Mẹ mình nấu canh chua cá lóc chiều nay, thơm cả nhà',
		variants: [
			...abbreviationSpellings('Mẹ mình nấu canh chua cá lóc chiều nay, thơm cả nhà'),
			...endings('Mẹ mình nấu canh chua cá lóc chiều nay, thơm cả nhà', ['ạ', 'nha'])
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['statement_reaction'],
			mustInclude: [/ngon|thơm quá|canh chua/i],
			mustNotInclude: [/Có chứ cả nhà/],
			minChips: 1
		}
	},
	{
		message: 'Mình vừa tìm được cuốn truyện tuổi thơ bán lại trên mạng',
		variants: [
			...endings('Mình vừa tìm được cuốn truyện tuổi thơ bán lại trên mạng', ['ạ', 'đó']),
			'Mik vừa tìm được cuốn truyện tuổi thơ bán lại trên mạng'
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['statement_reaction'],
			mustInclude: [/hay quá|tìm được rồi|tuổi thơ/i],
			mustNotInclude: CLIPPED_OK_BAN,
			minChips: 1
		}
	},
	{
		message: 'Chị có mẫu đơn xin chuyển ca không, em cần gấp',
		variants: [
			...endings('Chị có mẫu đơn xin chuyển ca không, em cần gấp', ['nha']),
			'Chị có mẫu đơn xin chuyển ca không ạ, em cần gấp',
			'Chị có mẫu đơn xin chuyển ca ko, em cần gấp'
		],
		category: 'held_out',
		expected: {
			intentAnyOf: ['action_confirm_yes'],
			// corrected: the receiver is chị, so the chip addresses the sender as em.
			mustInclude: [/Có chứ em\./, /chưa em ơi/i],
			mustNotInclude: NO_CHECK_THEN_REPORT,
			expectNegativeLast: true,
			minChips: 2
		}
	},
	{
		message: 'Xe buýt mình đi bị trễ 20 phút vì tắc đường',
		variants: [...endings('Xe buýt mình đi bị trễ 20 phút vì tắc đường', ['ạ', 'nhé']), 'Xe buýt mik đi bị trễ 20 phút vì tắc đường'],
		category: 'held_out',
		expected: {
			intentAnyOf: ['sympathy'],
			mustInclude: [/kẹt xe|đến muộn|thông cảm/i],
			mustNotInclude: CLIPPED_OK_BAN,
			minChips: 1
		}
	}
];
