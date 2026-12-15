// Curated case-study → related article links, read both ways for internal linking.
export const relatedReading: Record<string, { slug: string; title: string }> = {
  'ai-wiki-assistant': {
    slug: 'grounding-llms-in-production',
    title: 'Grounding LLMs: What Actually Stops Hallucination in Production',
  },
  'enterprise-management-dashboard': {
    slug: 'designing-rbac-that-survives',
    title: 'Designing RBAC That Survives Real Teams',
  },
  'devops-issue-insights': {
    slug: 'pragmatic-cicd-release-cycles',
    title: 'Cutting Release Cycles by 30%: A Pragmatic CI/CD Story',
  },
};

/** The case study an article was written alongside, if any. */
export function caseStudyForPost(postSlug: string): string | undefined {
  return Object.keys(relatedReading).find((project) => relatedReading[project].slug === postSlug);
}
