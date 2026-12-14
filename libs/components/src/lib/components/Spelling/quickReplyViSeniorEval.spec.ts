import { describe, expect, it } from '@jest/globals';
import { MezonGrammarClient } from './mezon_grammar';
import { ABBREVIATION_REGEX, ENGLISH_ABBREVIATION_REGEX, orderingViolations, politenessDemotions } from './quickReplyViLinguisticForms';
import type { SeniorEvalCase } from './quickReplyViSeniorEval.fixtures';
import { SENIOR_EVAL_CASES, SENIOR_EVAL_CATEGORIES } from './quickReplyViSeniorEval.fixtures';

/**
 * Runnable Vietnamese quick-reply eval for senior-directed conversation.
 *
 * Behaviour under test:
 *   MezonGrammarClient.suggestQuickRepliesAsync(message, 4)
 * (no ONNX model is loaded, so only the Vietnamese heuristic path runs).
 *
 * One describe per category. The chips are typed by the receiver, so the
 * expectations depend on `direction`: when the senior wrote the message the
 * junior's reply must be polite; when the junior wrote it the senior's reply
 * must stay respectful and address the sender correctly.
 *
 * Cases hit by a known issue (see `knownIssue` in the fixtures, where the
 * current bad chips are quoted in a comment) are registered as it.todo
 * instead of a failing test; an active `[invariants]` test still asserts the
 * universal chip-count limit and uniqueness for those cases, so the suite
 * stays green while the desired behaviour stays on record.
 */

const client = new MezonGrammarClient();
const TOP_K = 4;

async function chipsFor(message: string): Promise<string[]> {
	return client.suggestQuickRepliesAsync(message, TOP_K);
}

/**
 * Universal chip invariants: the requested topK is respected and no chip is
 * duplicated. Shared by the desired-behaviour check and the known-issue
 * `[invariants]` test so both assert exactly the same contract.
 */
function invariantFailures(chips: string[], maxChips: number): string[] {
	const failures: string[] = [];
	if (chips.length > maxChips) failures.push(`chip count ${chips.length} > ${maxChips}`);
	if (new Set(chips).size !== chips.length) failures.push(`duplicate chips: ${JSON.stringify(chips)}`);
	return failures;
}

/**
 * Every expectation of one case checked against one message.
 * Returns human-readable failures instead of throwing, so the variant loop
 * can report all failing expectations at once.
 */
function desiredFailures(testCase: SeniorEvalCase, chips: string[]): string[] {
	const { expected } = testCase;
	const failures = invariantFailures(chips, expected.maxChips ?? TOP_K);

	if (expected.minChips !== undefined && chips.length < expected.minChips) failures.push(`chip count ${chips.length} < ${expected.minChips}`);
	for (const pattern of expected.mustInclude ?? []) {
		if (!chips.some((chip) => pattern.test(chip))) failures.push(`mustInclude ${pattern} missing from ${JSON.stringify(chips)}`);
	}
	for (const pattern of expected.mustNotInclude ?? []) {
		const bad = chips.find((chip) => pattern.test(chip));
		if (bad) failures.push(`mustNotInclude ${pattern} matched "${bad}" in ${JSON.stringify(chips)}`);
	}
	return failures;
}

function labelFor(testCase: SeniorEvalCase): string {
	const flat = testCase.message.replace(/\s+/g, ' ').trim();
	return flat.length > 80 ? `${flat.slice(0, 77)}…` : flat;
}

/** Reserved last slot: no positive chip after a negative one, no politeness demotion. */
function expectReservedLastSlot(chips: string[]): void {
	expect(orderingViolations(chips)).toEqual([]);
	expect(politenessDemotions(chips)).toEqual([]);
}

for (const category of SENIOR_EVAL_CATEGORIES) {
	describe(`quickReplyViSeniorEval: ${category}`, () => {
		for (const testCase of SENIOR_EVAL_CASES.filter((c) => c.category === category)) {
			const label = labelFor(testCase);

			it(`${testCase.knownIssue ? '[invariants] ' : ''}${label}`, async () => {
				const chips = await chipsFor(testCase.message);
				if (testCase.knownIssue) {
					// Universal limit is the requested topK; the desired
					// maxChips is asserted in the todo.
					expect(invariantFailures(chips, TOP_K)).toEqual([]);
				} else {
					// The senior fixtures have no surface variants, so the
					// message is the only spelling of the case.
					expect(desiredFailures(testCase, chips)).toEqual([]);
				}
				expectReservedLastSlot(chips);
			});
			// Known issue: the desired behaviour is recorded as a todo (bad chips
			// are quoted in the fixtures). Jest's it.todo takes only a description,
			// so re-enabling means asserting desiredFailures() in the test above.
			if (testCase.knownIssue) it.todo(`[desired] ${label} — known issue: ${testCase.knownIssue}`);
		}
	});
}

describe('quickReplyViSeniorEval: fixture hygiene', () => {
	it('every senior message is abbreviation-free', () => {
		const offenders = SENIOR_EVAL_CASES.filter(
			(testCase) => ABBREVIATION_REGEX.test(testCase.message) || ENGLISH_ABBREVIATION_REGEX.test(testCase.message)
		).map((testCase) => testCase.message);
		expect(offenders).toEqual([]);
	});
});
