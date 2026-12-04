/**
 * GET /api/contract-review?sample=<key>
 *
 * Claude's judgment calls on one of the built-in sample agreements. Code
 * checks run in the browser. Cost controls live in _lib/sampleRun.mjs.
 *
 * Env: ANTHROPIC_API_KEY (required for live runs), BILL_REVIEW_MODEL (optional, shared).
 */
import { CONTRACTS } from '../src/contracts/samples.mjs';
import { claudeContractReview } from '../src/contracts/claude.mjs';
import { DEFAULT_MODEL } from '../src/billreview/claude.mjs';
import { sampleRunHandler } from './_lib/sampleRun.mjs';

export default sampleRunHandler({
  name: 'contract-review',
  samples: CONTRACTS,
  run: (contract, key) => claudeContractReview({ contract, key, model: process.env.BILL_REVIEW_MODEL || DEFAULT_MODEL }),
});
