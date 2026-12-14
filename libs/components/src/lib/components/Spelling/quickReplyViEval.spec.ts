import { describe, expect, it } from '@jest/globals';
import { MezonGrammarClient } from './mezon_grammar';
import { QUICK_REPLY_VI_EVAL_CASES, type QuickReplyViEvalCase } from './quickReplyViEval.fixtures';
import { isTestNegative } from './quickReplyViLinguisticForms';

/**
 * Vietnamese quick-reply evaluation suite.
 *
 * Active cases assert the production path `suggestQuickRepliesAsync(message, 4)`
 * (the ONNX model is not loaded, so this exercises the Vietnamese heuristic
 * fallback exactly as it runs when the model is unavailable).
 *
 * Cases with a `knownIssue` are `it.todo` on purpose: they document confirmed
 * gaps without turning the suite red. The current (bad) chips for every todo
 * case are recorded as a comment next to the case in
 * quickReplyViEval.fixtures.ts.
 */

const client = new MezonGrammarClient();
const TOP_K = 4;

const CATEGORY_ORDER = [
	'thanks',
	'apology',
	'greeting',
	'health',
	'farewell',
	'yes_no',
	'wh',
	'task',
	'leave',
	'meal',
	'praise',
	'celebration',
	'sympathy',
	'reassurance',
	'pronoun',
	'senior',
	'unaccented',
	'mixed',
	'emoji',
	'url',
	'code',
	'long',
	'sensitive',
	'heldout'
];

const CATEGORY_LABELS: Record<string, string> = {
	thanks: 'thanks',
	apology: 'apology',
	greeting: 'greeting',
	health: 'health inquiry',
	farewell: 'farewell',
	yes_no: 'yes/no questions',
	wh: 'wh questions (what / when / where / how long)',
	task: 'task / request',
	leave: 'leave / absence',
	meal: 'meal / social invite',
	praise: 'praise',
	celebration: 'celebration',
	sympathy: 'sympathy',
	reassurance: 'reassurance',
	pronoun: 'pronoun / register pairs',
	unaccented: 'unaccented Vietnamese',
	mixed: 'mixed Vietnamese / English',
	emoji: 'emoji-only messages',
	url: 'URL-only messages',
	code: 'code blocks and shell commands',
	long: 'very long messages',
	sensitive: 'sensitive messages (must be suppressed)',
	heldout: 'held-out generalization (not in the brief or existing specs)'
};

const groupByCategory = (category: string): QuickReplyViEvalCase[] => QUICK_REPLY_VI_EVAL_CASES.filter((testCase) => testCase.category === category);

for (const category of CATEGORY_ORDER) {
	const cases = groupByCategory(category);
	const activeCount = cases.filter((testCase) => !testCase.knownIssue).length;
	const todoCount = cases.length - activeCount;

	describe(`${CATEGORY_LABELS[category]} — ${cases.length} cases (${activeCount} active, ${todoCount} known issue)`, () => {
		for (const testCase of cases) {
			if (testCase.knownIssue) {
				it.todo(`${testCase.message} — ${testCase.knownIssue}`);
				continue;
			}

			it(testCase.message, async () => {
				const { expected } = testCase;
				const maxChips = expected.maxChips ?? TOP_K;
				// The case message and its surface variants (abbreviations,
				// sentence-final particles) share one set of expectations:
				// one case, many spellings.
				const messages = [testCase.message, ...(testCase.variants ?? [])];
				const failures: string[] = [];

				for (const message of messages) {
					const chips = await client.suggestQuickRepliesAsync(message, maxChips);
					const fail = (reason: string) => failures.push(`"${message}" :: ${reason}`);

					// Chip-count contract: every active case declares its bounds.
					if (chips.length > maxChips) fail(`chip count ${chips.length} > ${maxChips}`);
					if (typeof expected.minChips === 'number' && chips.length < expected.minChips)
						fail(`chip count ${chips.length} < ${expected.minChips}`);

					// Suppression contract: sensitive / URL / code probes must return nothing.
					if (expected.suppressed && chips.length !== 0) fail(`expected suppression, got ${JSON.stringify(chips)}`);

					// Off-intent chips must never appear, even when the chip count is right.
					for (const pattern of expected.mustNotInclude ?? []) {
						for (const chip of chips) {
							if (pattern.test(chip)) fail(`mustNotInclude ${pattern} matched "${chip}"`);
						}
					}

					// At least one chip must satisfy each desired-behaviour pattern.
					for (const pattern of expected.mustInclude ?? []) {
						if (!chips.some((chip: string) => pattern.test(chip))) fail(`mustInclude ${pattern} missing from ${JSON.stringify(chips)}`);
					}

					// A suitable negative reply (decline / defer / already-done) belongs
					// in the last priority slot. expectNegativeLast checks the meaning
					// with the independent oracle, whatever the exact wording.
					if (expected.expectNegativeLast) {
						const lastChip = chips[chips.length - 1];
						if (!lastChip) fail('expected a negative last chip, got no chips');
						else if (!isTestNegative(lastChip)) fail(`last chip ${JSON.stringify(lastChip)} is not a negative reply`);
					}

					// Escape hatch for domain-specific families (e.g. meal pins).
					if (expected.lastMustMatch) {
						const lastChip = chips[chips.length - 1];
						if (!expected.lastMustMatch.test(lastChip))
							fail(`last chip ${JSON.stringify(lastChip)} does not match ${expected.lastMustMatch}`);
					}
				}

				expect(failures).toEqual([]);
			});
		}
	});
}
