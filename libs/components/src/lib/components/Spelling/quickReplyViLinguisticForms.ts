/**
 * Vietnamese chat surface forms: sentence-final particles and the
 * abbreviations people actually type.
 *
 * This is test data, not engine configuration: the quick-reply eval suites use
 * it to enrich EXISTING cases with natural variants (same case, same
 * expectations, more surface forms) instead of adding new cases. Keeping the
 * forms in one place also gives the specs a single regex per family:
 *
 *   ABBREVIATION_REGEX        every abbreviation users type
 *   ENDING_PARTICLE_REGEX     every sentence-final particle (anywhere)
 *   ENDING_PARTICLE_END_REGEX the same particles, only at a clause end
 *
 * `surface` records where the form is understood today:
 *   - 'grammar'    `correct()` rewrites it (TEENCODE_MAP / multi-word map);
 *   - 'quickReply' only intent detection understands it (e.g. "tk", "hem").
 */

export type AbbreviationSurface = 'grammar' | 'quickReply';

export type ViAbbreviation = {
	/** What users type. */
	typed: string;
	/** Full Vietnamese meaning. */
	means: string;
	surface: AbbreviationSurface;
	/**
	 * Other readings the same surface carries in chat. `means` is the dominant
	 * reading, not the only one: consumers must not treat an entry as an
	 * unconditional expansion when one of these is plausible in context.
	 */
	collisions?: string[];
};

export const VI_ABBREVIATIONS: ViAbbreviation[] = [
	// thanks
	{ typed: 'tks', means: 'cảm ơn', surface: 'grammar' },
	{ typed: 'tk', means: 'cảm ơn', surface: 'quickReply', collisions: ['tài khoản'] },
	{ typed: 'thks', means: 'cảm ơn', surface: 'grammar' },
	{ typed: 'thx', means: 'cảm ơn', surface: 'grammar' },
	{ typed: 'thank', means: 'cảm ơn', surface: 'quickReply' },
	{ typed: 'thanks', means: 'cảm ơn', surface: 'quickReply' },
	{ typed: 'cmon', means: 'cảm ơn', surface: 'grammar' },
	{ typed: 'camon', means: 'cảm ơn', surface: 'grammar' },
	{ typed: 'cmơn', means: 'cảm ơn', surface: 'grammar' },
	{ typed: 'mơn', means: 'cảm ơn', surface: 'grammar' },
	// không
	{ typed: 'k', means: 'không', surface: 'grammar' },
	{ typed: 'ko', means: 'không', surface: 'grammar' },
	{ typed: 'kh', means: 'không', surface: 'grammar', collisions: ['khách hàng'] },
	{ typed: 'khum', means: 'không', surface: 'grammar' },
	{ typed: 'hok', means: 'không', surface: 'grammar' },
	{ typed: 'hông', means: 'không', surface: 'quickReply' },
	{ typed: 'hem', means: 'không', surface: 'quickReply' },
	// không có gì
	{ typed: 'kcj', means: 'không có gì', surface: 'grammar' },
	{ typed: 'kcg', means: 'không có gì', surface: 'grammar' },
	// không biết ("kb" is protected as kilobyte by correct(), expanded by intent detection)
	{ typed: 'kb', means: 'không biết', surface: 'quickReply', collisions: ['kilobyte'] },
	{ typed: 'kbit', means: 'không biết', surface: 'grammar' },
	{ typed: 'kbiet', means: 'không biết', surface: 'grammar' },
	// wh words
	{ typed: 'j', means: 'gì', surface: 'grammar' },
	{ typed: 'ji', means: 'gì', surface: 'grammar' },
	{ typed: 'z', means: 'vậy', surface: 'grammar' },
	{ typed: 'dz', means: 'vậy', surface: 'quickReply' },
	{ typed: 'dị', means: 'vậy', surface: 'grammar' },
	{ typed: 'ntn', means: 'như thế nào', surface: 'grammar' },
	{ typed: 'nvay', means: 'như vậy', surface: 'grammar' },
	{ typed: 'như v', means: 'như vậy', surface: 'grammar' },
	{ typed: 'saoo', means: 'sao', surface: 'grammar' },
	// pronouns / people
	{ typed: 'mik', means: 'mình', surface: 'grammar' },
	{ typed: 'mềnh', means: 'mình', surface: 'grammar' },
	{ typed: 'mn', means: 'mọi người', surface: 'grammar' },
	{ typed: 'mng', means: 'mọi người', surface: 'grammar' },
	{ typed: 'ng', means: 'người', surface: 'grammar' },
	{ typed: 'ngta', means: 'người ta', surface: 'grammar' },
	{ typed: 'cban', means: 'các bạn', surface: 'grammar' },
	// time
	{ typed: 'hnay', means: 'hôm nay', surface: 'grammar' },
	{ typed: 'hqa', means: 'hôm qua', surface: 'grammar' },
	{ typed: 'bi h', means: 'bây giờ', surface: 'grammar' },
	{ typed: 'bây h', means: 'bây giờ', surface: 'grammar' },
	{ typed: 'bh', means: 'bây giờ', surface: 'grammar', collisions: ['bảo hiểm'] },
	{ typed: 'bjo', means: 'bây giờ', surface: 'grammar' },
	// everyday words
	{ typed: 'đc', means: 'được', surface: 'grammar' },
	{ typed: 'dc', means: 'được', surface: 'grammar', collisions: ['địa chỉ'] },
	{ typed: 'nhìu', means: 'nhiều', surface: 'grammar' },
	{ typed: 'nhiu', means: 'nhiều', surface: 'grammar' },
	{ typed: 'lun', means: 'luôn', surface: 'grammar' },
	{ typed: 'cx', means: 'cũng', surface: 'grammar' },
	{ typed: 'cug', means: 'cũng', surface: 'grammar' },
	{ typed: 'roii', means: 'rồi', surface: 'grammar' },
	{ typed: 'vs', means: 'với', surface: 'grammar', collisions: ['versus', 'vậy'] },
	{ typed: 'lm', means: 'làm', surface: 'grammar' },
	{ typed: 'ns', means: 'nói', surface: 'grammar' },
	{ typed: 'bik', means: 'biết', surface: 'grammar' },
	{ typed: 'thik', means: 'thích', surface: 'grammar' },
	{ typed: 'iu', means: 'yêu', surface: 'grammar' },
	{ typed: 'zui', means: 'vui', surface: 'grammar' },
	{ typed: 'wa', means: 'quá', surface: 'grammar' },
	{ typed: 'lem', means: 'lắm', surface: 'grammar' },
	{ typed: 'chx', means: 'chưa', surface: 'grammar' },
	{ typed: 'đag', means: 'đang', surface: 'grammar' },
	{ typed: 'dag', means: 'đang', surface: 'grammar' },
	{ typed: 'trc', means: 'trước', surface: 'grammar' },
	{ typed: 'trog', means: 'trong', surface: 'grammar' },
	{ typed: 'bth', means: 'bình thường', surface: 'grammar' },
	{ typed: 'bthg', means: 'bình thường', surface: 'grammar' },
	{ typed: 'nma', means: 'nhưng mà', surface: 'grammar' },
	{ typed: 'ktra', means: 'kiểm tra', surface: 'grammar' },
	{ typed: 'ib', means: 'inbox', surface: 'grammar' },
	{ typed: 'rep', means: 'reply', surface: 'grammar' },
	{ typed: 'dth', means: 'dễ thương', surface: 'grammar' },
	{ typed: 'ck', means: 'chồng', surface: 'grammar', collisions: ['chuyển khoản'] },
	{ typed: 'vk', means: 'vợ', surface: 'grammar' },
	{ typed: 'gđ', means: 'gia đình', surface: 'grammar', collisions: ['giám đốc'] },
	{ typed: 'stt', means: 'status', surface: 'grammar', collisions: ['số thứ tự'] },
	// apology / farewell (intent detection only: correct() leaves them as-is)
	{ typed: 'sr', means: 'xin lỗi', surface: 'quickReply' },
	{ typed: 'sry', means: 'xin lỗi', surface: 'quickReply' },
	{ typed: 'pp', means: 'tạm biệt', surface: 'quickReply' },
	// interjections
	{ typed: 'hẻ', means: 'hả', surface: 'grammar' },
	{ typed: 'ak', means: 'à', surface: 'grammar' },
	{ typed: 'ah', means: 'à', surface: 'grammar' },
	{ typed: 'uh', means: 'ừ', surface: 'grammar' },
	{ typed: 'uk', means: 'ừ', surface: 'grammar' },
	{ typed: 'uhm', means: 'ừm', surface: 'grammar' },
	{ typed: 'um', means: 'ừm', surface: 'grammar', collisions: ['um tùm'] }
	// Not added on purpose:
	//   hk, hqua, mk, nhma, ms, nc, nt, r, rùi, v, xl
	// None of them is understood by the engine today: correct() returns the
	// token unchanged and intent detection has no mapping for it. (hqua is
	// covered by hqa, nhma by nma; mk is mình, mật khẩu or mark; r is rồi, gì
	// or vậy; v is vậy, với or vợ.) A global expansion would be wrong more
	// often than right, so they are left out until the engine owns them.
	//   a, e, c
	// Deliberately NOT added as address shorthand for anh/em/chị: as standalone
	// letters they occur everywhere (English "a", vocative "a", the particle
	// "á"), so a global entry would turn ABBREVIATION_REGEX into a
	// false-positive machine. The pronoun extractor already resolves them from
	// position when they really address someone.
];

export type EndingRole = 'softener' | 'politeness' | 'question' | 'vocative' | 'emphasis' | 'request';

export type EndingFit = 'statement' | 'question' | 'request' | 'thanks' | 'apology' | 'greeting' | 'invitation' | 'concern' | 'praise';

export type ViEndingParticle = {
	/** Canonical spelling. */
	form: string;
	/** Other spellings users type for the same particle. */
	aliases: string[];
	role: EndingRole;
	/** Sentence shapes where the particle sounds natural. */
	fits: EndingFit[];
};

export const VI_ENDING_PARTICLES: ViEndingParticle[] = [
	{ form: 'nha', aliases: ['nhá', 'nhaa'], role: 'softener', fits: ['statement', 'request', 'thanks', 'invitation'] },
	{ form: 'nhé', aliases: ['nhe', 'nhế'], role: 'softener', fits: ['request', 'invitation', 'thanks'] },
	{ form: 'nhen', aliases: ['nghen', 'nghe', 'hen'], role: 'softener', fits: ['statement', 'request', 'invitation'] },
	{ form: 'nhoa', aliases: ['nhó', 'nhak'], role: 'softener', fits: ['statement', 'thanks'] },
	{ form: 'nè', aliases: ['ne'], role: 'softener', fits: ['statement', 'request', 'invitation'] },
	// ạ is the deferential particle. a/á is informal surprise ("Thật á?",
	// "Đi á?") and must not be labelled politeness.
	{ form: 'ạ', aliases: [], role: 'politeness', fits: ['question', 'statement', 'thanks', 'apology', 'greeting'] },
	{ form: 'a', aliases: ['á'], role: 'question', fits: ['question', 'statement'] },
	{ form: 'ơi', aliases: ['ới', 'oi'], role: 'vocative', fits: ['greeting', 'request', 'concern'] },
	{ form: 'nhỉ', aliases: ['nhì'], role: 'question', fits: ['question'] },
	{ form: 'nhở', aliases: [], role: 'question', fits: ['question'] },
	{ form: 'hả', aliases: ['hử'], role: 'question', fits: ['question'] },
	{ form: 'ha', aliases: ['há'], role: 'question', fits: ['question', 'statement'] },
	{ form: 'hở', aliases: [], role: 'question', fits: ['question'] },
	{ form: 'ư', aliases: [], role: 'question', fits: ['question'] },
	{ form: 'ý', aliases: ['í'], role: 'question', fits: ['question', 'statement'] },
	{ form: 'à', aliases: [], role: 'question', fits: ['question'] },
	{ form: 'chứ', aliases: [], role: 'question', fits: ['question'] },
	{ form: 'thôi', aliases: ['thui'], role: 'emphasis', fits: ['statement', 'request'] },
	{ form: 'luôn', aliases: [], role: 'emphasis', fits: ['statement', 'praise'] },
	{ form: 'rồi', aliases: [], role: 'emphasis', fits: ['statement'] },
	{ form: 'đó', aliases: ['đấy', 'ấy'], role: 'emphasis', fits: ['statement'] },
	{ form: 'vậy', aliases: ['vầy', 'thế'], role: 'question', fits: ['question', 'statement'] },
	{ form: 'đi', aliases: [], role: 'request', fits: ['request', 'invitation'] },
	{ form: 'mà', aliases: [], role: 'emphasis', fits: ['statement'] },
	{ form: 'với', aliases: [], role: 'request', fits: ['request'] },
	{ form: 'nhớ', aliases: [], role: 'request', fits: ['request'] },
	{ form: 'cơ', aliases: [], role: 'emphasis', fits: ['statement'] },
	{ form: 'này', aliases: [], role: 'emphasis', fits: ['statement', 'request'] },
	{ form: 'kìa', aliases: [], role: 'emphasis', fits: ['statement', 'question'] },
	// Stacked endings (particle + particle, or particle + address term) are
	// their own entries because a stack is not a spelling variant of one
	// particle. The list is representative, not exhaustive.
	{ form: 'nhé ạ', aliases: ['nhe a'], role: 'politeness', fits: ['request', 'thanks'] },
	{ form: 'hả chị', aliases: [], role: 'question', fits: ['question'] }
];

/** Escape a form so it can be embedded in a RegExp alternation. */
function escapeForm(form: string): string {
	return form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** One alternation of every form, escaped. */
function formAlternation(forms: string[]): string {
	return forms.map(escapeForm).join('|');
}

// A form is a whole word: it must not be glued to another letter or digit.
const WORD_BOUNDARY_START = '(?<![\\p{L}\\p{N}])';
const WORD_BOUNDARY_END = '(?![\\p{L}\\p{N}])';

function boundedAlternation(forms: string[]): string {
	return `${WORD_BOUNDARY_START}(?:${formAlternation(forms)})${WORD_BOUNDARY_END}`;
}

/** All spellings of all abbreviations, e.g. /(?<![\p{L}\p{N}])(?:tks|tk|...)(?![\p{L}\p{N}])/u */
export const ABBREVIATION_REGEX = new RegExp(boundedAlternation(VI_ABBREVIATIONS.map((entry) => entry.typed)), 'iu');

/** Every spelling of every particle, ready to embed in an alternation. */
const ENDING_PARTICLE_PATTERN = formAlternation(VI_ENDING_PARTICLES.flatMap((entry) => [entry.form, ...entry.aliases]));

/**
 * All spellings of all sentence-final particles, anywhere in the text.
 * Kept unanchored for detection: it also matches a particle mid-sentence
 * ("đi làm", "nhớ nhà"), which is exactly what "is there a particle here?"
 * needs.
 */
export const ENDING_PARTICLE_REGEX = new RegExp(`${WORD_BOUNDARY_START}(?:${ENDING_PARTICLE_PATTERN})${WORD_BOUNDARY_END}`, 'iu');

/**
 * Sentence-final variant: the particle must close the clause, i.e. be
 * followed only by whitespace and then clause punctuation or the end of the
 * text. Whitespace alone is not enough - that is the mid-sentence false
 * positive ("đi làm", "nhớ nhà") this variant exists to exclude.
 */
export const ENDING_PARTICLE_END_REGEX = new RegExp(`${WORD_BOUNDARY_START}(?:${ENDING_PARTICLE_PATTERN})(?=\\s*(?:[.!?…,;:]|$))`, 'iu');

/**
 * English chat shorthand as it appears inside mixed Vietnamese/English
 * messages, with the full word a careful writer would use instead.
 * Used to add "same case, spelled out" variants to existing eval cases.
 */
export type EnglishChatAbbreviation = {
	/** Shorthand users type. */
	typed: string;
	/** Full, non-abbreviated English wording. */
	full: string;
	/** Other readings the same surface carries (often a Vietnamese word). */
	collisions?: string[];
};

export const ENGLISH_CHAT_ABBREVIATIONS: EnglishChatAbbreviation[] = [
	{ typed: 'tks', full: 'thanks' },
	{ typed: 'thx', full: 'thank you' },
	{ typed: 'ty', full: 'thank you', collisions: ['công ty', 'tỷ'] },
	{ typed: 'pls', full: 'please' },
	{ typed: 'plz', full: 'please' },
	{ typed: 'asap', full: 'as soon as possible' },
	{ typed: 'fyi', full: 'for your information' },
	{ typed: 'btw', full: 'by the way' },
	{ typed: 'idk', full: "I don't know" },
	{ typed: 'imo', full: 'in my opinion' },
	{ typed: 'np', full: 'no problem' },
	{ typed: 'yw', full: "you're welcome" },
	{ typed: 'gm', full: 'good morning' },
	{ typed: 'gn', full: 'good night' },
	{ typed: 'brb', full: 'be right back' },
	{ typed: 'bbl', full: 'be back later' },
	{ typed: 'omg', full: 'oh my god' },
	{ typed: 'msg', full: 'message' },
	{ typed: 'u', full: 'you' },
	{ typed: 'ur', full: 'your' },
	{ typed: 'r', full: 'are' },
	{ typed: 'w/', full: 'with' },
	{ typed: 'b4', full: 'before' },
	{ typed: 'ok', full: 'okay' }
];

/** All English shorthand spellings above. */
export const ENGLISH_ABBREVIATION_REGEX = new RegExp(boundedAlternation(ENGLISH_CHAT_ABBREVIATIONS.map((entry) => entry.typed)), 'iu');

/**
 * Independent oracle for the "negative-but-suitable" ranking, used by the eval
 * specs. Deliberately NOT the engine's classifier: a shared implementation
 * would agree with the engine even when the engine is wrong and hide the bug.
 * Keep this small and readable; lock the real classification in
 * quickReplyViLinguisticForms.spec.ts with hand-labelled golden examples.
 */
const ORACLE_POLITENESS = /^(da )?([a-z]+ )?(khong (co gi|sao|van de)|dung (lo|ban tam)|chuyen nho)\b/u;
// "lát"/"mai" are left out on purpose: without the engine's defer cluster they
// would mark every invitation that mentions tomorrow as negative.
const ORACLE_DEFER = /\b(xem lai|hoi lai|da nhe|tinh sau|sau nhe|de sau)\b/u;
const ORACLE_ALREADY_DONE = /^(da )?([a-z]+ )?(an|uong) roi\b/u;
const ORACLE_NEGATION_OPEN = /^(da )?([a-z]+ ){0,2}(khong|chua|hong|hem|hok|ko|k)\b/u;
const ORACLE_DECLINE_ACCENTED = /\b(bận|tiếc|không kịp|chưa kịp|không thể)\b/u;

function oraclePlain(text: string): string {
	return String(text ?? '')
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/[^a-z0-9 ]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** True when a chip means "no / not yet / can't / already done". */
export function isTestNegative(text: string): boolean {
	const raw = String(text ?? '').toLowerCase();
	const plain = oraclePlain(raw);
	if (ORACLE_POLITENESS.test(plain)) return false;
	if (ORACLE_DECLINE_ACCENTED.test(raw)) return true;
	return ORACLE_NEGATION_OPEN.test(plain) || ORACLE_DEFER.test(plain) || ORACLE_ALREADY_DONE.test(plain);
}

/** True when a chip is a politeness formula ("không có gì", "đừng lo"). */
export function isTestPoliteness(text: string): boolean {
	return ORACLE_POLITENESS.test(oraclePlain(String(text ?? '')));
}

/**
 * Ordering invariant of the reserved last slot: no positive chip may follow a
 * negative one.
 */
export function orderingViolations(chips: string[]): string[] {
	const violations: string[] = [];
	let firstNegative = -1;
	chips.forEach((chip, index) => {
		if (isTestNegative(chip)) {
			if (firstNegative < 0) firstNegative = index;
		} else if (firstNegative >= 0) {
			violations.push(`positive "${chip}" at ${index} follows negative "${chips[firstNegative]}" at ${firstNegative}`);
		}
	});
	return violations;
}

/** Politeness formulas that were wrongly placed after a true negative. */
export function politenessDemotions(chips: string[]): string[] {
	const firstNegative = chips.findIndex((chip) => isTestNegative(chip));
	if (firstNegative < 0) return [];
	return chips.filter((chip, index) => index > firstNegative && isTestPoliteness(chip));
}

/**
 * The same message with each ending spelling appended - one call instead of a
 * hand-written list: endings('Chào bạn', ['nha', 'ạ']).
 */
export function endings(message: string, forms: string[]): string[] {
	const base = message.replace(/[.!?…\s]+$/u, '');
	return forms.map((form) => `${base} ${form}`);
}

/** Replace each [from, to] pair once and collect the distinct results. */
function replaceSpellings(message: string, pairs: Array<[string, string]>): string[] {
	const out: string[] = [];
	for (const [from, to] of pairs) {
		const pattern = new RegExp(`${WORD_BOUNDARY_START}${escapeForm(from)}${WORD_BOUNDARY_END}`, 'iu');
		if (!pattern.test(message)) continue;
		const variant = message.replace(pattern, to);
		if (!out.includes(variant)) out.push(variant);
	}
	return out;
}

/**
 * Every single-token abbreviation spelling of a message's full words, one
 * variant per catalog entry: abbreviationSpellings('Mình không biết').
 */
export function abbreviationSpellings(message: string): string[] {
	return replaceSpellings(
		message,
		VI_ABBREVIATIONS.filter((entry) => entry.typed !== entry.means).map((entry): [string, string] => [entry.means, entry.typed])
	);
}

/** Full English wording for every shorthand the message contains. */
export function englishWordSpellings(message: string): string[] {
	return replaceSpellings(
		message,
		ENGLISH_CHAT_ABBREVIATIONS.map((entry): [string, string] => [entry.typed, entry.full])
	);
}
