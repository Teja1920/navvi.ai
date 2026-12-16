/**
 * Server-side AI adapter (Prompts 10, 23, 29).
 * - The only place that talks to an LLM. Keys never leave the server.
 * - If ANTHROPIC_API_KEY is not set, callers use the built-in deterministic engine.
 * - Every model response is validated against a zod schema; failures fall back gracefully.
 */
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { env } from '../config/env.js';

const client = env.anthropicKey ? new Anthropic({ apiKey: env.anthropicKey }) : null;

export const aiEnabled = () => Boolean(client);
export const engineName = () => (client ? 'claude' : 'builtin');

const SYSTEM = `You are the navvi.ai orchestration engine. You help non-technical founders turn ideas into
functional frontend prototypes. Always answer with JSON matching the requested schema. Keep text concise,
practical and specific to the user's idea. Never invent integrations that are not requested.`;

/**
 * Ask Claude for structured JSON validated by a zod schema.
 * Throws on refusal, truncation or schema mismatch so the caller can fall back.
 */
export async function structured({ role, prompt, schema, effort = 'low' }) {
  if (!client) throw new Error('AI provider not configured');
  const response = await client.messages.parse({
    model: env.anthropicModel,
    max_tokens: 16000,
    system: `${SYSTEM}\nYour current task role: ${role}.`,
    messages: [{ role: 'user', content: prompt }],
    output_config: { format: zodOutputFormat(schema), effort },
  });
  if (response.stop_reason === 'refusal') throw new Error('The AI declined this request');
  if (response.stop_reason === 'max_tokens') throw new Error('The AI response was cut off');
  if (!response.parsed_output) throw new Error('The AI response did not match the expected format');
  return response.parsed_output;
}

/**
 * Run an AI task with a deterministic fallback.
 * Returns { result, engine, note } so the Activity Panel can report honestly what ran.
 */
export async function runTask({ role, ai, fallback }) {
  const started = Date.now();
  if (client && ai) {
    try {
      const result = await ai();
      return { result, engine: 'claude', ms: Date.now() - started };
    } catch (err) {
      console.warn(`[ai] ${role} failed, using built-in engine:`, err.message);
      const result = await fallback();
      return { result, engine: 'builtin', ms: Date.now() - started, note: `AI unavailable (${err.message}); used the built-in engine instead.` };
    }
  }
  const result = await fallback();
  return { result, engine: 'builtin', ms: Date.now() - started };
}
