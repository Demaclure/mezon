import { describe, expect, it } from '@jest/globals';
import { isNegativeButSuitableReply } from './mezon_grammar';
import { isTestNegative, isTestPoliteness, orderingViolations, politenessDemotions } from './quickReplyViLinguisticForms';

/**
 * Hand-labelled golden examples locking the quick-reply polarity
 * classification. Each list is a human judgement, not a snapshot of the code:
 * a change that flips one of them is a change in behaviour and must be
 * reviewed here.
 */

// No / not yet / can't / already done / deferral: still a suitable reply, but
// it answers against what the sender proposed.
const NEGATIVE = [
	'Dạ chưa anh ơi.',
	'Chưa bạn ơi, đi ăn cùng không?',
	'Dạ mai em bận rồi anh ơi.',
	'Mình ăn rồi, cảm ơn bạn.',
	'Dạ anh chưa rõ, anh hỏi lại rồi báo em ạ.',
	'Để em xem lại đã nhé anh.',
	'Không đi được đâu.',
	// Accentless spellings users actually type.
	'da chua anh oi',
	'minh an roi cam on ban'
];

// Formulas that open with a negation but mean "no problem".
const POLITENESS = ['Không có gì đâu bạn!', 'Dạ không sao đâu anh!', 'Không vấn đề gì đâu anh ạ.', 'Đừng lo nhé.', 'Chuyện nhỏ mà.'];

// Politeness formulas and plain positives.
const POSITIVE = [...POLITENESS, 'Có chứ bạn.', 'Đi thôi bạn ơi!', 'Nhất trí anh.', 'Nhất trí chị nhé!'];

// Examples whose classification is unambiguous: the engine and the oracle
// must agree on all of them.
// They may differ on context-dependent deferrals ("lát", "mai"): the engine
// treats "Để lát em báo" as a deferral because "lát" postpones the answer,
// while the oracle only recognises explicit deferrals ("xem lại", "hỏi lại",
// "đã nhé", ...). The oracle leaves "lát"/"mai" out by design: without the
// engine's defer cluster every invitation that mentions tomorrow would be
// marked negative. Such examples are therefore not locked here.
const AGREEMENT: Array<[string, boolean]> = [
	['Dạ chưa anh ơi.', true],
	['Mình ăn rồi, cảm ơn bạn.', true],
	['Dạ mai em bận rồi anh ơi.', true],
	['Không có gì đâu bạn!', false],
	['Dạ không sao đâu anh!', false]
];

describe('quickReplyViLinguisticForms oracle', () => {
	describe('isTestNegative', () => {
		it.each(NEGATIVE)('negative: %s', (text) => expect(isTestNegative(text)).toBe(true));
		it.each(POSITIVE)('not negative: %s', (text) => expect(isTestNegative(text)).toBe(false));
	});

	describe('isTestPoliteness', () => {
		it.each(POLITENESS)('politeness formula: %s', (text) => expect(isTestPoliteness(text)).toBe(true));
		it('not politeness for a plain negative', () => {
			expect(isTestPoliteness('Dạ chưa anh ơi.')).toBe(false);
		});
	});

	describe('orderingViolations', () => {
		it('accepts positives before the reserved negative slot', () => {
			expect(orderingViolations(['Có chứ bạn.', 'Đi chứ bạn!', 'Dạ chưa bạn ơi.'])).toEqual([]);
		});
		it('flags a positive after a negative', () => {
			expect(orderingViolations(['Dạ chưa bạn ơi.', 'Có chứ bạn.']).length).toBeGreaterThan(0);
		});
	});

	describe('politenessDemotions', () => {
		it('keeps politeness formulas that precede the negative slot', () => {
			expect(politenessDemotions(['Không sao đâu anh!', 'Dạ chưa anh ơi.'])).toEqual([]);
		});
		it('demotes a politeness formula placed after a negative', () => {
			expect(politenessDemotions(['Dạ chưa anh ơi.', 'Không sao đâu anh!'])).toContain('Không sao đâu anh!');
		});
	});

	describe('engine isNegativeButSuitableReply vs oracle isTestNegative', () => {
		it.each(AGREEMENT)('%s -> %s', (text, expected) => {
			expect(isNegativeButSuitableReply(text)).toBe(expected);
			expect(isTestNegative(text)).toBe(expected);
		});
	});
});
