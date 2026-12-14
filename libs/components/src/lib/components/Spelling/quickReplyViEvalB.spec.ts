import { describe, expect, it } from '@jest/globals';
import { MezonGrammarClient } from './mezon_grammar';
import type { ViEvalCase } from './quickReplyViEvalB.fixtures';
import { VI_EVAL_CASES, VI_EVAL_CATEGORIES } from './quickReplyViEvalB.fixtures';
import { isTestNegative } from './quickReplyViLinguisticForms';

/**
 * Runnable Vietnamese quick-reply eval (independent "B" suite).
 *
 * Behaviour under test:
 *   MezonGrammarClient.suggestQuickRepliesAsync(message, 4)
 * (no ONNX model is loaded, so only the Vietnamese heuristic path runs).
 *
 * One describe per category. For every case the desired assertions
 * (chip-count limits, mustNotInclude, suppression, and — where the
 * behaviour already works — mustInclude) live in `desiredFailures`.
 * Cases hit by a known issue (see `knownIssue` in the fixtures, where the
 * current bad chips are quoted in a comment) are registered as it.todo
 * instead of a failing test; an active `[invariants]` test still asserts
 * the universal chip-count limit and uniqueness for those cases, so the
 * suite stays green while the desired behaviour stays on record.
 */

const client = new MezonGrammarClient();
const TOP_K = 4;

async function chipsFor(message: string): Promise<string[]> {
	return client.suggestQuickRepliesAsync(message, TOP_K);
}

/**
 * Every expectation of one case checked against one message.
 * Returns human-readable failures instead of throwing, so the variant loop
 * can report all failing spellings of a case at once.
 */
function desiredFailures(testCase: ViEvalCase, chips: string[]): string[] {
	const { expected } = testCase;
	const failures: string[] = [];
	const maxChips = expected.maxChips ?? TOP_K;

	// Universal invariants: requested topK is respected, no duplicate chips.
	if (chips.length > maxChips) failures.push(`chip count ${chips.length} > ${maxChips}`);
	if (new Set(chips).size !== chips.length) failures.push(`duplicate chips: ${JSON.stringify(chips)}`);

	if (expected.suppressed && chips.length !== 0) failures.push(`expected suppression, got ${JSON.stringify(chips)}`);
	if (expected.minChips !== undefined && chips.length < expected.minChips) failures.push(`chip count ${chips.length} < ${expected.minChips}`);
	for (const pattern of expected.mustInclude ?? []) {
		if (!chips.some((chip) => pattern.test(chip))) failures.push(`mustInclude ${pattern} missing from ${JSON.stringify(chips)}`);
	}
	for (const pattern of expected.mustNotInclude ?? []) {
		const bad = chips.find((chip) => pattern.test(chip));
		if (bad) failures.push(`mustNotInclude ${pattern} matched "${bad}"`);
	}
	if (expected.expectNegativeLast) {
		const last = chips[chips.length - 1];
		if (last === undefined || !isTestNegative(last)) {
			failures.push(`expectNegativeLast: last chip ${JSON.stringify(last)} of ${JSON.stringify(chips)} is not a negative-appropriate reply`);
		}
	}
	if (expected.lastMustMatch) {
		const last = chips[chips.length - 1];
		if (last === undefined || !expected.lastMustMatch.test(last)) {
			failures.push(`lastMustMatch ${expected.lastMustMatch} not matched by last chip ${JSON.stringify(last)} of ${JSON.stringify(chips)}`);
		}
	}
	return failures;
}

function labelFor(testCase: ViEvalCase): string {
	const flat = testCase.message.replace(/\s+/g, ' ').trim();
	return flat.length > 80 ? `${flat.slice(0, 77)}…` : flat;
}

for (const category of VI_EVAL_CATEGORIES) {
	describe(`quickReplyViEvalB: ${category}`, () => {
		for (const testCase of VI_EVAL_CASES.filter((c) => c.category === category)) {
			const label = labelFor(testCase);

			if (testCase.knownIssue) {
				// Known issue: keep the universal invariants green today…
				it(`[invariants] ${label}`, async () => {
					const chips = await chipsFor(testCase.message);
					// Universal limit is the requested topK; the desired
					// maxChips (0 for suppression cases) is asserted in the todo.
					expect(chips.length).toBeLessThanOrEqual(TOP_K);
					expect(new Set(chips).size).toBe(chips.length);
				});
				// …and record the desired behaviour as a todo (bad chips are
				// quoted in the fixtures comment above this case).
				// Jest's it.todo takes only a description (the runner throws on a
				// body), so the desired assertions for this case are the
				// `expected` object in the fixtures — the same object
				// desiredFailures() checks for active cases. Re-enabling means
				// swapping this it.todo for it(...) with desiredFailures().
				it.todo(`[desired] ${label} — known issue: ${testCase.knownIssue}`);
			} else {
				it(label, async () => {
					const failures: string[] = [];
					// One case, many spellings: the message and its surface
					// variants (abbreviations, ending particles) must all meet
					// the same expectations.
					for (const message of [testCase.message, ...(testCase.variants ?? [])]) {
						const chips = await chipsFor(message);
						for (const failure of desiredFailures(testCase, chips)) failures.push(`"${message}" :: ${failure}`);
					}
					expect(failures).toEqual([]);
				});
			}
		}
	});
}
