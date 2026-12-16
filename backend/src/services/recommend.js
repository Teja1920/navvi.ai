/**
 * Smart Template Discovery (Prompt 4): match templates to the confirmed brief.
 * Scoring is transparent so the UI can show "Why this fits".
 */
import { TEMPLATES, toCard } from '../data/templates.js';

const words = (s) => (s || '').toLowerCase().match(/[a-z]{3,}/g) || [];

export function recommendTemplates(brief, idea = '') {
  const briefPages = (brief?.pages || []).map((p) => ({ name: p.name.toLowerCase(), route: p.route }));
  const vocab = new Set([
    ...words(idea),
    ...words(brief?.overview),
    ...(brief?.features || []).flatMap((f) => words(f.name)),
    ...(brief?.roles || []).flatMap((r) => words(r.name)),
    ...briefPages.flatMap((p) => words(p.name)),
  ]);

  return TEMPLATES.map((t) => {
    const matchedPages = t.pages
      .filter((tp) => briefPages.some((bp) => bp.route === tp.route || bp.name === tp.name.toLowerCase()))
      .map((tp) => tp.name);
    const matchedTags = t.tags.filter((tag) => vocab.has(tag) || [...vocab].some((v) => v.startsWith(tag.slice(0, 5))));
    const matchedFeatures = t.features.filter((f) => words(f).some((w) => vocab.has(w)));
    const pageScore = matchedPages.length / t.pages.length;
    const tagScore = Math.min(1, matchedTags.length / 3);
    const featureScore = matchedFeatures.length / t.features.length;
    const score = Math.round((pageScore * 0.4 + tagScore * 0.35 + featureScore * 0.25) * 100);
    return {
      ...toCard(t),
      match: {
        score,
        matchedPages,
        matchedFeatures,
        matchedTags,
        reason: matchedPages.length || matchedTags.length
          ? `Covers ${matchedPages.length} of your pages${matchedTags.length ? ` and fits "${matchedTags.slice(0, 3).join(', ')}"` : ''}.`
          : 'Low overlap with your brief, but useful as a building block.',
      },
    };
  }).sort((a, b) => b.match.score - a.match.score);
}
