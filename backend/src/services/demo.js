/**
 * CampusConnect golden-path demo (Prompt 11).
 */
import { Project } from '../models/Project.js';
import { builtinBrief } from './briefEngine.js';
import { mergeTemplates, proposeBlend } from './blendEngine.js';
import { buildApp, GENERATION_STAGES } from './generator.js';
import { logActivity } from './usage.js';

export const DEMO_IDEA = 'I want to build a college event management platform where students can discover events and register online.';

export async function createDemoProject(user, { built = true } = {}) {
  const project = new Project({
    owner: user._id,
    name: 'CampusConnect Student Event Management',
    idea: DEMO_IDEA,
    metadata: { targetUsers: 'Students, club organizers, campus admins', platformGoal: 'Web app prototype for a college' },
    isDemo: true,
  });
  project.brief = builtinBrief(DEMO_IDEA, project.metadata);
  project.briefConfirmed = built;
  project.status = 'Brief';
  logActivity(project, 'Planner', 'Product brief generated', [`${project.brief.pages.length} pages`, `${project.brief.roles.length} roles`]);
  if (built) {
    const ids = ['event-management', 'saas-dashboard'];
    const proposal = proposeBlend(ids);
    const merged = mergeTemplates(ids, proposal.resolutions, []);
    project.selectedTemplates = ids;
    project.blend = { templateIds: ids, resolutions: proposal.resolutions, excludedRoutes: [], sitemap: merged.sitemap, appliedAt: new Date() };
    project.app = buildApp({ project, merged, useSampleData: true });
    project.status = 'Built';
    logActivity(project, 'UI Builder', 'Blended Event Management + SaaS Dashboard', merged.sitemap.map((s) => `${s.name} (${s.route})`));
    for (const s of GENERATION_STAGES) logActivity(project, s.role, s.title);
  }
  await project.save();
  return project;
}
