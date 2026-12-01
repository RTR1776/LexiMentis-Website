/**
 * GET /api/records?sample=<ks|mo>
 *
 * Claude's per-page extraction on the built-in synthetic packet. The code
 * steps run in the browser. Cost controls live in _lib/sampleRun.mjs.
 */
import { PACKETS } from '../src/records/packet.mjs';
import { claudeRecords } from '../src/records/claude.mjs';
import { DEFAULT_MODEL } from '../src/billreview/claude.mjs';
import { sampleRunHandler } from './_lib/sampleRun.mjs';

export default sampleRunHandler({
  name: 'records',
  samples: PACKETS,
  run: (packet, key) => claudeRecords({ packet, key, model: process.env.BILL_REVIEW_MODEL || DEFAULT_MODEL }),
});
