import type { Post } from '@/lib/types';

export const designingRbac: Post = {
  id: 4,
  slug: 'designing-rbac-that-survives',
  title: 'Designing RBAC That Survives Real Teams',
  excerpt:
    'Role-based access control looks simple on a whiteboard and gets messy in production. Here is how to model permissions that scale without turning into a tangle.',
  date: 'Feb 18, 2026',
  isoDate: '2026-02-18T09:00:00.000Z',
  pinned: false,
  tags: ['Architecture', 'Security', '.NET'],
  image: '/assets/blogs/designing-rbac.webp',
  content: `<p class="blog-intro">Role-based access control looks trivial on a whiteboard — a few roles, a few checkboxes. Then a second team arrives, a compliance review lands, and your neat model turns into a thicket of special cases.</p>

<p>I built an RBAC system for an internal platform that grew from one team to several. Here is what I would tell my past self before writing the first migration.</p>

<h3><span class="blog-serial">01.</span> Model permissions, not roles</h3>
<p>Roles are just <span class="blog-highlight">bundles of permissions</span>. If you hard-code checks against role names, every new exception forces a new role. Instead, define atomic permissions — <em>invoices:approve</em>, <em>users:invite</em> — and let roles group them. Your code checks permissions; your admin screen composes roles.</p>

<h3><span class="blog-serial">02.</span> Deny by default</h3>
<p>Every gate should be closed until something explicitly opens it. A single missing check should fail safe, not leak access. In ASP.NET Core that means a fallback policy that requires authentication, and named policies for anything sensitive.</p>
<pre><code>// Deny by default, then open specific policies
services.AddAuthorization(options =>
{
    options.FallbackPolicy = new AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build();

    options.AddPolicy("Invoices.Approve", policy =>
        policy.RequireClaim("perm", "invoices:approve"));
});</code></pre>

<h3><span class="blog-serial">03.</span> Fight role explosion early</h3>
<p>When you start seeing roles like <em>Manager_Region2_ReadOnly</em>, the model is leaking dimensions it cannot express. That is usually a sign you need <span class="blog-highlight">attributes</span> — region, ownership, status — evaluated as policy, not another role. Keep roles coarse and push the fine-grained decisions into policy handlers.</p>

<h3><span class="blog-serial">04.</span> Make access a testable unit</h3>
<p>Authorization is business logic. Treat it like it. Pull the decision into handlers you can unit test with a fake user and a fake resource, so "who can approve what" is covered by tests instead of tribal knowledge.</p>

<h3><span class="blog-serial">05.</span> Plan for drift</h3>
<p>Permissions rot. People change teams, features get deprecated, temporary access quietly becomes permanent. Give yourself one source of truth for the permission catalogue, an audit trail for grants, and a way to answer "who can do X?" without reading code.</p>

<blockquote>Good access control is boring on purpose. If your RBAC needs a diagram to explain a single request, it is already too clever.</blockquote>

<p>None of this is exotic. It is just the difference between a model that survives its second year and one that quietly gets rewritten.</p>`,
};
