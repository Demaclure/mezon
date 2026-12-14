import { describe, expect, it } from '@jest/globals';
import { selectDiverseReplies } from './mezon_grammar';

const negativeLast = { negativeLast: true };

/** Two negatives among the positives: the head must still take positives first. */
const mixedPool = ['Có chứ bạn.', 'Dạ chưa bạn ơi.', 'Đi chứ bạn!', 'Mình ăn rồi, cảm ơn bạn.', 'Được bạn.'];

const lastChip = (chips: string[]): string | undefined => chips[chips.length - 1];

describe('selectDiverseReplies with negativeLast', () => {
	it('leaves a pool without a negative chip unchanged', () => {
		const pool = ['Có chứ bạn.', 'Đi chứ bạn!'];
		expect(selectDiverseReplies(pool, 4, negativeLast)).toEqual(['Có chứ bạn.', 'Đi chứ bạn!']);
	});

	it('reserves the last slot for the negative chip', () => {
		// The head takes positives first (from the selection, then the pool), so
		// only the reserved slot holds a negative even though the pool has two.
		expect(selectDiverseReplies(mixedPool, 4, negativeLast)).toEqual(['Có chứ bạn.', 'Đi chứ bạn!', 'Được bạn.', 'Dạ chưa bạn ơi.']);
	});

	it('keeps the negative last when topK is smaller than the pool', () => {
		expect(selectDiverseReplies(mixedPool, 2, negativeLast)).toEqual(['Có chứ bạn.', 'Dạ chưa bạn ơi.']);
	});

	it('ranks an explicit no above a deferral and an already-done decline', () => {
		const pool = ['Mình ăn rồi, cảm ơn bạn.', 'Dạ để em xem lại nhé.', 'Dạ chưa bạn ơi.', 'Đi chứ bạn!'];
		const result = selectDiverseReplies(pool, 2, negativeLast);
		expect(result).toEqual(['Đi chứ bạn!', 'Dạ chưa bạn ơi.']);
		expect(lastChip(result)).toBe('Dạ chưa bạn ơi.');
	});

	it('treats a politeness formula as positive', () => {
		const pool = ['Không sao đâu bạn!', 'Dạ chưa bạn ơi.', 'Có chứ bạn.'];
		const result = selectDiverseReplies(pool, 3, negativeLast);
		expect(result).toEqual(['Không sao đâu bạn!', 'Có chứ bạn.', 'Dạ chưa bạn ơi.']);
		expect(result[0]).toBe('Không sao đâu bạn!');
		expect(lastChip(result)).toBe('Dạ chưa bạn ơi.');
	});

	it('keeps both polarities and the negative last when combined with polarity', () => {
		const pool = ['Có chứ anh.', 'Dạ chưa anh ơi.'];
		const result = selectDiverseReplies(pool, 2, { polarity: true, pool, negativeLast: true });
		expect(result).toEqual(['Có chứ anh.', 'Dạ chưa anh ơi.']);
		expect(result).toContain('Có chứ anh.');
		expect(result).toContain('Dạ chưa anh ơi.');
		expect(lastChip(result)).toBe('Dạ chưa anh ơi.');
	});

	it('never duplicates chips and never exceeds topK', () => {
		const result = selectDiverseReplies(['Có chứ bạn.', 'Có chứ bạn.', 'Dạ chưa bạn ơi.'], 3, negativeLast);
		expect(result).toEqual(['Có chứ bạn.', 'Dạ chưa bạn ơi.']);
		expect(new Set(result).size).toBe(result.length);
		expect(result.length).toBeLessThanOrEqual(3);
	});
});
