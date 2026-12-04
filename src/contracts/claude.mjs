/**
 * Claude half of the contract review: one structured-output call per
 * agreement covering the judgment positions. Server-side only.
 */
import { callClaude, costOf, DEFAULT_MODEL } from '../billreview/claude.mjs';
import { PLAYBOOKS, contractSchema, contractSystemPrompt, contractUserMessage } from './engine.mjs';

export async function claudeContractReview({ contract, key, model = DEFAULT_MODEL, effort = 'medium' }) {
  const playbook = PLAYBOOKS[contract.playbook];
  const t0 = Date.now();
  const res = await callClaude({
    system: contractSystemPrompt(playbook),
    user: contractUserMessage(contract),
    schema: contractSchema(playbook.positions),
    model,
    effort,
    key,
  });
  const ai = new Set(playbook.positions.filter((p) => p.kind === 'ai').map((p) => p.id));
  const findings = (res.parsed.findings || []).filter((f) => ai.has(f.position_id)).map((f) => ({ ...f, sources: ['claude'] }));
  return {
    model: res.model,
    claude: { findings, summary: res.parsed.summary || '', calls: 1, elapsedS: (Date.now() - t0) / 1000 },
    cost: costOf(res.usage, model),
  };
}
