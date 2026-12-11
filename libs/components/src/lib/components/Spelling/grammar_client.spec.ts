import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { getGrammarClient as GetGrammarClient } from './grammar_client';

const mockLoadModel = jest.fn<(url: string, ort: unknown) => Promise<void>>();

jest.mock('onnxruntime-web', () => ({ env: { wasm: {} } }));
jest.mock(
	'./mezon_grammar.js',
	() => ({
		MezonGrammarClient: jest.fn().mockImplementation(() => ({
			loadModel: mockLoadModel,
			isModelLoaded: () => false
		}))
	}),
	{ virtual: true }
);

describe('getGrammarClient', () => {
	const originalModelUrl = process.env.NX_MODEL_ONNX;

	beforeEach(() => {
		jest.resetModules();
		mockLoadModel.mockReset();
	});

	afterEach(() => {
		if (originalModelUrl === undefined) {
			delete process.env.NX_MODEL_ONNX;
		} else {
			process.env.NX_MODEL_ONNX = originalModelUrl;
		}
	});

	it('remembers a failed model load so the next call does not retry the download', async () => {
		process.env.NX_MODEL_ONNX = 'https://cdn.example.test/model.onnx';
		mockLoadModel.mockRejectedValue(new Error('network down'));
		const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);

		let getGrammarClient!: typeof GetGrammarClient;
		await jest.isolateModulesAsync(async () => {
			({ getGrammarClient } = await import('./grammar_client'));
		});

		await expect(getGrammarClient()).rejects.toThrow('Không thể tải intent model');
		await expect(getGrammarClient()).rejects.toThrow('Intent model is unavailable');

		expect(mockLoadModel).toHaveBeenCalledTimes(1);
		expect(consoleError).toHaveBeenCalledTimes(1);
		consoleError.mockRestore();
	});
});
