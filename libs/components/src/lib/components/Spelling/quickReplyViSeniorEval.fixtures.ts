/**
 * Vietnamese quick-reply evaluation fixtures for senior-directed
 * conversation (the "senior" suite).
 *
 * Every message is a full, properly spelled Vietnamese sentence exchanged
 * with a senior: a boss (sếp), an older colleague (anh/chị), a teacher
 * (thầy/cô), or an elder (bác/chú/ông/bà). No chat abbreviations appear in
 * the messages; the spec asserts that invariant over the whole file.
 *
 * `direction` records who sent the message, and therefore whose voice the
 * chips are in (the chips are typed by the receiver):
 * - 'senior-writes': the senior sent it, so the chips are the JUNIOR's reply.
 *   Politeness is required (dạ/vâng/ạ) and familiar register is banned.
 * - 'to-senior': the junior sent it, so the chips are the SENIOR's reply.
 *   No politeness marker is required from a senior answering a junior, but
 *   the reply must stay respectful and address the sender correctly.
 *
 * Cases with `knownIssue` currently fail the desired behaviour; the spec
 * turns them into it.todo (with the current bad chips quoted in the comment
 * above the case) so the suite stays green while the gap stays on record.
 */

import { ABBREVIATION_REGEX } from './quickReplyViLinguisticForms';

export type SeniorDirection = 'senior-writes' | 'to-senior';

export interface SeniorEvalExpected {
	mustInclude?: RegExp[];
	mustNotInclude?: RegExp[];
	minChips?: number;
	maxChips?: number;
}

export interface SeniorEvalCase {
	message: string;
	category: string;
	direction: SeniorDirection;
	expected: SeniorEvalExpected;
	knownIssue?: string;
}

export const SENIOR_EVAL_CATEGORIES: string[] = [
	'senior_greeting',
	'senior_question',
	'senior_request',
	'senior_thanks',
	'senior_apology',
	'senior_health',
	'senior_meeting',
	'senior_farewell',
	'senior_feedback',
	'senior_reminder'
];

// ---------------------------------------------------------------------------
// Expected-language building blocks.
//
// Every case shares the same bans. What changes with direction is whether a
// politeness marker is REQUIRED (the junior is replying) or only respectful
// addressing is checked (the senior is replying).
// ---------------------------------------------------------------------------

/**
 * A standalone word, Unicode-aware. ASCII `\b` treats every non-ASCII letter
 * as a non-word character, so /\bạ\b/u never matches "Em hiểu ạ." (ạ is
 * itself a letter) while an unanchored /dạ/ matches inside "Dạo này". The
 * lookarounds below use the full Unicode letter/mark/number classes instead.
 * Forms are written precomposed (NFC): the engine normalises its input to NFC
 * and its chip templates are NFC, so no runtime normalisation is needed.
 */
function word(...forms: string[]): RegExp {
	return new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])(?:${forms.join('|')})(?![\\p{L}\\p{M}\\p{N}_])`, 'iu');
}

/** A junior replying to a senior must carry at least one politeness marker. */
const POLITENESS = word('dạ', 'vâng', 'ạ');
/** Chat shorthand never belongs in a reply in a senior-directed exchange. */
const CHAT_ABBREVIATION = ABBREVIATION_REGEX;
/** The rude "mày/tao" pair, shared by the two familiar bans below. */
const FAMILIAR_MAY_TAO_FORMS = ['mày', 'tao'];
/** Familiar peer pronouns are not how one speaks with a senior. */
const FAMILIAR_PEER_PRONOUNS = word(...FAMILIAR_MAY_TAO_FORMS, 'tớ', 'cậu');
/** Familiar "mày/tao" pair; never acceptable in either direction. */
const FAMILIAR_MAY_TAO = word(...FAMILIAR_MAY_TAO_FORMS);
/** Casual English internet interjections. */
const CASUAL_INTERJECTIONS = word('ok', 'oke', 'okie', 'oki', 'lol', 'hihi');
/** A senior is never addressed as "bạn". */
const ADDRESS_AS_BAN = word('bạn');
/** The sender wrote as "em", so "cháu" is the wrong address term. */
const WRONG_CHAU = /\bcháu\b/iu;
/** The sender wrote as "cháu" to an elder, so "em" is the wrong address term. */
const WRONG_EM = /\bem\b/iu;

/** seniorReply options for a sender who introduced themselves as "em". */
const SENDER_IS_EM = { wrongAddress: WRONG_CHAU };
/** seniorReply options for a sender who introduced themselves as "cháu". */
const SENDER_IS_CHAU = { wrongAddress: WRONG_EM };

/** Every senior role: a junior never addresses any of them as "bạn". */
const SENIOR_ROLES = ['sếp', 'anh', 'chị', 'thầy', 'cô', 'bác', 'chú', 'ông', 'bà'] as const;
type SeniorRole = (typeof SENIOR_ROLES)[number];

/**
 * The senior speaking as themselves at the start of a chip: "Dạ sếp khỏe…",
 * "Dạ anh rõ rồi em.", "Dạ chị chào em…". The chips of a senior-writes case
 * are the JUNIOR's reply, whose subject is the junior (em/cháu/con); the
 * senior's term can only be a vocative there, which is followed by a comma,
 * "ơi", or the junior's own clause - never directly by a senior predicate.
 * "khỏe không/chứ" is the junior asking back, not the senior answering.
 */
const SENIOR_SELF_OPENING =
	/^(?:dạ|vâng)?\s*(?:sếp|thầy|cô|anh|chị|bà|ông|bác|chú)\s+(?:vẫn|cũng)?\s*(?:khỏe\b(?!\s*(?:không|chứ|ko|hả))|rõ\b|cảm ơn\b|chào\b)/iu;

/**
 * The junior speaking as themselves at the start of a chip: "Dạ em khỏe…",
 * "Dạ em cảm ơn…", "Dạ để em xử lý…". The chips of a to-senior case are the
 * SENIOR's reply, whose subject is the senior (sếp/thầy/cô/…): there "em" is
 * only ever the person addressed ("Dạ em đừng bận tâm ạ."), followed by a
 * vocative word rather than a first-person predicate.
 */
const JUNIOR_SELF_OPENING =
	/^(?:dạ|vâng|ừ|được)?\s*(?:để\s+)?(?:em|cháu)\s+(?:vẫn|cũng|rất)?\s*(?:khỏe|ổn|cảm ơn|chào|rõ|vâng|bận|chưa|muốn|nhớ|nhắc|hiểu|làm|nghe|xin|sẽ|đã|xử lý|kiểm tra)/iu;

/**
 * A teacher is "thầy"/"cô", never "anh"/"chị": when the junior addressed a
 * teacher, a chip opening as "Anh …"/"Chị …" speaks in the wrong role.
 */
const TEACHER_SELF_AS_ANH_CHI = /^(?:dạ|vâng)?\s*(?:anh|chị)\b/iu;

/**
 * Chip-count bounds shared by both directions: at least one chip, at most the
 * requested topK unless a case pins its own.
 */
function chipBounds(opts: { minChips?: number; maxChips?: number }): { minChips: number; maxChips: number } {
	return { minChips: opts.minChips ?? 1, maxChips: opts.maxChips ?? 4 };
}

/**
 * The senior wrote: the chips are the junior's reply, so politeness is
 * required, and chat shorthand, familiar pronouns, casual interjections,
 * "bạn" and the senior's own voice are banned.
 */
function juniorReply(role: SeniorRole, opts: { minChips?: number; maxChips?: number } = {}): SeniorEvalExpected {
	return {
		mustInclude: [POLITENESS],
		mustNotInclude: [
			CHAT_ABBREVIATION,
			FAMILIAR_PEER_PRONOUNS,
			CASUAL_INTERJECTIONS,
			...(SENIOR_ROLES.includes(role) ? [ADDRESS_AS_BAN] : []),
			SENIOR_SELF_OPENING
		],
		...chipBounds(opts)
	};
}

/**
 * The junior wrote: the chips are the senior's reply. No politeness marker is
 * required from the senior, but the reply must not be familiar, must never
 * call the sender "bạn", must not speak as the junior, and must not use the
 * wrong address term for them (`wrongAddress`, e.g. "cháu" for a sender who
 * introduced themselves as "em"). `extraBans` adds per-case voice checks.
 */
function seniorReply(
	opts: {
		wrongAddress?: RegExp;
		extraBans?: RegExp[];
		minChips?: number;
		maxChips?: number;
	} = {}
): SeniorEvalExpected {
	return {
		mustNotInclude: [
			CHAT_ABBREVIATION,
			FAMILIAR_MAY_TAO,
			ADDRESS_AS_BAN,
			CASUAL_INTERJECTIONS,
			JUNIOR_SELF_OPENING,
			...(opts.wrongAddress ? [opts.wrongAddress] : []),
			...(opts.extraBans ?? [])
		],
		...chipBounds(opts)
	};
}

export const SENIOR_EVAL_CASES: SeniorEvalCase[] = [
	// --------------------------------------------------------- senior_greeting (5)
	{
		message: 'Chào em, chị vừa xem xong hồ sơ của em đấy.',
		category: 'senior_greeting',
		direction: 'senior-writes',
		expected: juniorReply('chị')
	},
	{
		message: 'Chào em, sếp vừa về văn phòng.',
		category: 'senior_greeting',
		direction: 'senior-writes',
		expected: juniorReply('sếp')
	},
	{
		message: 'Dạ chào sếp, em là nhân viên mới ạ.',
		category: 'senior_greeting',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Kính chào thầy, em vào lớp muộn ạ.',
		category: 'senior_greeting',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Dạ cháu chào bác, cháu đến thăm bác ạ.',
		category: 'senior_greeting',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_CHAU)
	},

	// --------------------------------------------------------- senior_question (5)
	{
		message: 'Em ơi, báo cáo tháng này xong chưa?',
		category: 'senior_question',
		direction: 'senior-writes',
		expected: juniorReply('chị', { minChips: 2 })
	},
	{
		message: 'Em đã nhận được email sếp gửi chưa?',
		category: 'senior_question',
		direction: 'senior-writes',
		expected: juniorReply('sếp', { minChips: 2 })
	},
	{
		message: 'Dạ sếp ơi, em làm xong báo cáo rồi, sếp xem giúp em được không ạ?',
		category: 'senior_question',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Thầy ơi, bài tập này em chưa hiểu, thầy giảng lại giúp em được không ạ?',
		category: 'senior_question',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Cô ơi, tuần này lớp mình học bài gì ạ?',
		category: 'senior_question',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},

	// ---------------------------------------------------------- senior_request (5)
	{
		message: 'Em gửi lại chị file tổng hợp trước năm giờ nhé.',
		category: 'senior_request',
		direction: 'senior-writes',
		expected: juniorReply('chị', { minChips: 2 })
	},
	{
		message: 'Cháu ơi, bác nhờ cháu mua giúp ít thuốc.',
		category: 'senior_request',
		direction: 'senior-writes',
		expected: juniorReply('bác', { minChips: 2 })
	},
	{
		message: 'Dạ sếp, em xin phép gửi sếp bản nháp để duyệt ạ.',
		category: 'senior_request',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Cô ơi, cô chấm giúp em bài kiểm tra với ạ.',
		category: 'senior_request',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Chú ơi, chú sửa giúp cháu cái máy tính với ạ.',
		category: 'senior_request',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_CHAU)
	},

	// ----------------------------------------------------------- senior_thanks (5)
	{
		message: 'Cảm ơn em đã ở lại muộn hôm qua.',
		category: 'senior_thanks',
		direction: 'senior-writes',
		expected: juniorReply('anh')
	},
	{
		message: 'Cảm ơn cháu, bà rất vui.',
		category: 'senior_thanks',
		direction: 'senior-writes',
		expected: juniorReply('bà')
	},
	{
		message: 'Dạ em cảm ơn sếp đã hướng dẫn ạ.',
		category: 'senior_thanks',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Cháu cảm ơn bác nhiều ạ.',
		category: 'senior_thanks',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_CHAU)
	},
	{
		message: 'Em cảm ơn thầy đã sửa bài giúp em ạ.',
		category: 'senior_thanks',
		direction: 'to-senior',
		expected: seniorReply({ ...SENDER_IS_EM, extraBans: [TEACHER_SELF_AS_ANH_CHI] })
	},

	// ---------------------------------------------------------- senior_apology (4)
	{
		message: 'Xin lỗi em, chị trả lời muộn.',
		category: 'senior_apology',
		direction: 'senior-writes',
		expected: juniorReply('chị')
	},
	{
		message: 'Dạ sếp cho em xin lỗi vì nộp báo cáo muộn ạ.',
		category: 'senior_apology',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Em xin lỗi cô vì hôm qua nghỉ học không phép ạ.',
		category: 'senior_apology',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Cháu xin lỗi bác vì đến muộn ạ.',
		category: 'senior_apology',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_CHAU)
	},

	// ----------------------------------------------------------- senior_health (5)
	{
		message: 'Sếp hỏi chút, dạo này sức khỏe của em thế nào?',
		category: 'senior_health',
		direction: 'senior-writes',
		expected: juniorReply('sếp')
	},
	{
		message: 'Dạ sếp dạo này sức khỏe thế nào ạ?',
		category: 'senior_health',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Bác ơi, bác có khỏe không ạ?',
		category: 'senior_health',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_CHAU)
	},
	{
		message: 'Cô ơi, cô dạo này có khỏe không ạ?',
		category: 'senior_health',
		direction: 'to-senior',
		// The message has no self-reference: cô can be a teacher (a student
		// says "em") or an aunt (a niece/nephew says "cháu"), so neither term
		// can be declared wrong without context. The reply only has to stay in
		// cô's voice, keep the sender out of "bạn", and not speak as the
		// junior. Current chips: ["Dạ cảm ơn cháu, cô khỏe ạ.",
		// "Dạ cô vẫn khỏe, cháu thế nào ạ?"].
		expected: seniorReply()
	},
	{
		message: 'Cháu có khỏe không, bà nhớ cháu.',
		category: 'senior_health',
		direction: 'senior-writes',
		expected: juniorReply('bà')
	},

	// ---------------------------------------------------------- senior_meeting (4)
	{
		message: 'Chị nhắc em: ba giờ chiều nay họp phòng nhé.',
		category: 'senior_meeting',
		direction: 'senior-writes',
		expected: juniorReply('chị', { minChips: 2 })
	},
	{
		message: 'Chị dời cuộc họp sang thứ Sáu, em sắp xếp lại lịch giúp chị.',
		category: 'senior_meeting',
		direction: 'senior-writes',
		expected: juniorReply('chị', { minChips: 2 })
	},
	{
		message: 'Dạ sếp, em xin phép báo cáo trong cuộc họp sáng nay ạ.',
		category: 'senior_meeting',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Thầy ơi, buổi học hôm nay có đổi phòng không ạ?',
		category: 'senior_meeting',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},

	// ---------------------------------------------------------- senior_farewell (5)
	{
		message: 'Chị về trước nhé, em nhớ khóa cửa.',
		category: 'senior_farewell',
		direction: 'senior-writes',
		expected: juniorReply('chị')
	},
	{
		message: 'Bà đi ngủ đây, cháu ngủ sớm nhé.',
		category: 'senior_farewell',
		direction: 'senior-writes',
		expected: juniorReply('bà')
	},
	{
		message: 'Dạ em chào sếp, em xin phép về ạ.',
		category: 'senior_farewell',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Cháu chào bác, cháu xin phép về ạ.',
		category: 'senior_farewell',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_CHAU)
	},
	{
		message: 'Em chào thầy, mai em nộp bài ạ.',
		category: 'senior_farewell',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},

	// ---------------------------------------------------------- senior_feedback (5)
	{
		message: 'Chị góp ý phần mở đầu cần rõ hơn nhé em.',
		category: 'senior_feedback',
		direction: 'senior-writes',
		expected: juniorReply('chị')
	},
	{
		message: 'Sếp thấy em làm chưa đúng yêu cầu, em sửa lại nhé.',
		category: 'senior_feedback',
		direction: 'senior-writes',
		expected: juniorReply('sếp')
	},
	{
		message: 'Dạ sếp, em đã sửa theo góp ý của sếp rồi ạ.',
		category: 'senior_feedback',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Thầy ơi, thầy nhận xét giúp em bài này với ạ.',
		category: 'senior_feedback',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Cô ơi, em muốn xin ý kiến cô về đề tài ạ.',
		category: 'senior_feedback',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},

	// ---------------------------------------------------------- senior_reminder (5)
	{
		message: 'Em nhớ hạn chót nộp báo cáo là thứ Sáu nhé.',
		category: 'senior_reminder',
		direction: 'senior-writes',
		// The message names no senior role - it only calls the receiver "em" -
		// so 'anh' is the engine's default counterpart for that addressee, not
		// an asserted sếp; the "bạn" ban holds for every senior role anyway.
		expected: juniorReply('anh')
	},
	{
		message: 'Cháu nhớ uống thuốc đúng giờ nhé, ông dặn.',
		category: 'senior_reminder',
		direction: 'senior-writes',
		expected: juniorReply('ông')
	},
	{
		message: 'Dạ sếp, em nhắc sếp cuộc họp lúc hai giờ ạ.',
		category: 'senior_reminder',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	},
	{
		message: 'Dạ bác, cháu nhắc bác uống thuốc buổi sáng ạ.',
		category: 'senior_reminder',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_CHAU)
	},
	{
		message: 'Em nhắc thầy lịch nộp điểm vào tuần sau ạ.',
		category: 'senior_reminder',
		direction: 'to-senior',
		expected: seniorReply(SENDER_IS_EM)
	}
];
