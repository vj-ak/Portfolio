import type { ContentType, Difficulty } from './enums';

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  'technical-article': 'Technical article',
  tutorial: 'Tutorial',
  'case-study': 'Case study',
  architecture: 'Architecture breakdown',
  'engineering-notes': 'Engineering notes',
  'thought-leadership': 'Thought leadership',
  research: 'Research',
  'series-article': 'Series article',
};

export const CONTENT_TYPE_HINTS: Record<ContentType, string> = {
  'technical-article': 'Explain a concept and show how it is built.',
  tutorial: 'Walk the reader through steps they can follow.',
  'case-study': 'Tell how a real project went, from problem to results.',
  architecture: 'Break a system into components, flows and decisions.',
  'engineering-notes': 'A short observation and what it taught you.',
  'thought-leadership': 'An argued point of view on how software is made.',
  research: 'An experiment: its question, method and findings.',
  'series-article': 'One part of a multi-part series.',
};

// Starting outlines (SRS 13). Applied only to an empty article, never over existing content.
export const TEMPLATE_SECTIONS: Record<ContentType, readonly string[]> = {
  'technical-article': ['Introduction', 'Concepts', 'Implementation', 'Conclusion'],
  tutorial: ['Prerequisites', 'Steps', 'Code', 'Testing', 'Summary'],
  'case-study': ['Problem', 'Challenges', 'Solution', 'Architecture', 'Results'],
  architecture: ['Overview', 'Components', 'Data flow', 'Decisions', 'Trade-offs'],
  'engineering-notes': ['Context', 'Observation', 'Explanation', 'Takeaways'],
  'thought-leadership': [],
  research: ['Objective', 'Methodology', 'Findings', 'Discussion', 'References'],
  'series-article': ['Introduction', 'Concepts', 'Implementation', 'Conclusion'],
};

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function templateHtml(type: ContentType): string {
  return TEMPLATE_SECTIONS[type].map((section) => `<h2>${escapeHtml(section)}</h2><p></p>`).join('');
}

// What each outline section holds, shown in its empty paragraph until the writer starts it.
export const SECTION_PROMPTS: Readonly<Record<string, string>> = {
  Introduction: 'Set out the problem and why it matters to the reader.',
  Concepts: 'Explain the ideas a reader needs before the build.',
  Implementation: 'Show how it is built, step by step.',
  Conclusion: 'Say what the reader can now do, and what comes next.',
  Prerequisites: 'List what the reader needs before starting.',
  Steps: 'Walk through each step in the order to follow it.',
  Code: 'Show the complete, working code.',
  Testing: 'Show how to check that it works.',
  Summary: 'Recap what was built and how.',
  Problem: 'Describe the problem and who had it.',
  Challenges: 'Name what made it hard.',
  Solution: 'Explain what you built and why that way.',
  Architecture: 'Show how the parts fit together.',
  Results: 'Report what changed, with numbers where you have them.',
  Overview: 'Describe the system in a paragraph.',
  Components: 'Give each part and its job.',
  'Data flow': 'Trace how data moves through the system.',
  Decisions: 'Record the choices made and the reasons.',
  'Trade-offs': 'Say what each choice cost.',
  Context: 'Say where this came up.',
  Observation: 'Describe what you noticed.',
  Explanation: 'Explain why it happens.',
  Takeaways: 'Note what to remember.',
  Objective: 'State the question you set out to answer.',
  Methodology: 'Describe how you tested it.',
  Findings: 'Report what you found.',
  Discussion: 'Weigh what it means and where it stops applying.',
  References: 'List the sources you relied on.',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const LANGUAGES: readonly { code: string; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'de', label: 'German' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
];
