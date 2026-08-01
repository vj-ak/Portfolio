import type { Post } from '@/lib/types';

export const groundingLlms: Post = {
  id: 5,
  slug: 'grounding-llms-in-production',
  title: 'Grounding LLMs: What Actually Stops Hallucination in Production',
  excerpt:
    'The prompt is the easy part. Shipping an assistant people trust is about retrieval, citations, access control, and honest evaluation.',
  date: 'Apr 09, 2026',
  isoDate: '2026-04-09T09:00:00.000Z',
  pinned: false,
  tags: ['Applied AI', 'Architecture', 'Azure OpenAI'],
  image: '/assets/blogs/grounding-llms.webp',
  content: `<p class="blog-intro">Everyone can get a language model to sound right. The hard part is getting it to <span class="blog-highlight">be right</span> — repeatedly, on your data, in front of real users.</p>

<p>I built an internal assistant that answered from company documents. The prompt was maybe five percent of the work. Here is where the other ninety-five went.</p>

<h3><span class="blog-serial">01.</span> Retrieve first, generate second</h3>
<p>A model answering from memory will confidently invent. Ground it: search your own content, pass the top passages as context, and if nothing relevant comes back, say so. No source, no answer.</p>
<pre><code>// Retrieve first, then generate — never generate blind
var chunks = await store.Search(question, topK: 6);
if (chunks.Count == 0)
    return "I don't have a source for that yet.";

var answer = await llm.Complete(prompt, context: chunks);
return answer.WithCitations(chunks);</code></pre>

<h3><span class="blog-serial">02.</span> Citations are a feature, not decoration</h3>
<p>Show people where an answer came from. Citations do two jobs: they let users verify instead of trust, and they expose retrieval failures you would otherwise never see. If the cited source does not support the claim, you have a bug you can actually chase.</p>

<h3><span class="blog-serial">03.</span> Retrieval quality beats model choice</h3>
<p>Most "hallucinations" in production are really retrieval misses — the right passage was never fetched. Spend your time on <span class="blog-highlight">chunking, indexing, and ranking</span> before you spend it swapping models. Clean content in beats a bigger model every time.</p>

<h3><span class="blog-serial">04.</span> The model must respect who is asking</h3>
<p>If a document is restricted, retrieval has to know that. Access control belongs in the retrieval layer, not the prompt — you cannot ask a model nicely to forget something you just handed it. Filter by permission before context ever reaches the model.</p>

<h3><span class="blog-serial">05.</span> Evaluate with questions, not vibes</h3>
<p>Keep a set of real questions with known-good answers and run them on every change. "It felt better" is not a release criterion. A small, honest evaluation set catches regressions a live demo never will.</p>

<blockquote>The interesting problems in applied AI are rarely about the model. They are about content quality, access, and evaluation — the same unglamorous engineering as everything else.</blockquote>`,
};
