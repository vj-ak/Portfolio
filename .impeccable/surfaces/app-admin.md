---
version: 1
slug: "app-admin"
primary_target: "app/admin"
related_targets: ["components/admin"]
---

# Blog Studio (/admin)

Scope: the owner-only CMS at /admin, redesigned as Blog Studio from VijayAkash_Blog_Studio_Requirements_v1.0 (the SRS). This round is the Studio foundation: shell and navigation, the Desk (dashboard), article management, an editor workspace around the existing TipTap editor, full article metadata, the seven-status workflow with server-checked transitions, series, SEO Studio fields with checks and previews, edit-conflict protection, slug redirects, an activity log, a publishing calendar, blog settings, and the public article updates these need (redirects, series navigation, references, SEO metadata). Next round: the hybrid block editor (SRS 7.2-7.5 and 14).

Mode: Operate.

Audience: the site owner working alone. Single admin; permissions are keyed by capability so Editor and Author roles can be added later.

Job: draft, check, schedule and publish technical articles, and keep portfolio content current. Sessions are occasional and focused; mobile is for quick checks and small edits.

Constraints: Next.js server actions, SQLite and Drizzle migrations at boot (backed up first), no new runtime services. Preserve published URLs and the six existing posts. The owner pinned the button palette: Button Red #FF1E27, Lamplit Ink labels #ECEAE3, Proof Red hover #DC143C.

Assumed (owner unavailable when asked): scope is the Studio foundation; single admin; portfolio editing stays in the Studio.

## Direction contract

THESIS: The Studio is a manuscript desk: every article is a page being proofed, and its margin does the work. It refuses the category default of a grey admin whose settings drawer is a wall of unexplained fields.

OWN-WORLD: The monograph's own materials. A Pitch Black rail in both themes beside Warm Paper or Night Paper work areas; Fraunces for page titles and where the article itself speaks (its title and the manuscript); Geist for navigation, fields and running text; Geist Mono in DESIGN.md's Label type for buttons, labels and data, the button voice the owner pinned for the whole site; hairline ledgers instead of cards; Button Red for the single primary action on each screen; Gold Foil for pending work and advisory marks; Proof Red marks for anything that blocks publication.

STORY: The owner opens the Desk, sees which articles carry blocking proof marks and what is scheduled, opens one as a manuscript, clears the margin's marks one by one, and publishes or schedules it knowing a newer save can never be silently overwritten.

FIRST VIEWPORT: /admin at 1440x900. Black rail with the Studio wordmark and Desk, Articles, Calendar, Series, Categories, Tags, Media, a Portfolio group, Activity and Settings. Top bar with article search and a Button Red "New article" at the right. The Desk title with today's date (and, when a draft is open, a quiet "Continue" link to it), then one hairline ledger line of Geist Mono status counts (Drafts, In review, Ready, Scheduled, Published) that each open the filtered article list. Below, two columns: "Proofs to clear" (articles listed with their red and gold mark counts) and "On the press" (the scheduled queue by date, then recently published), with recently updated articles and recent activity beneath. Primary action: New article, top right.

FORM: Manuscript with a working margin: a centred manuscript canvas and a right margin holding publishing, proof marks, details, SEO, references and history, inside a standard side-rail shell; position 5 of 7; seed:243d1fc15c32f116. Signature move: proof marks. Checks render as red (blocking) and gold (advisory) marks in the margin and beside the passage they concern in the manuscript; choosing a mark jumps to that field or passage and marks it briefly.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions

- Hybrid block editor, block library and public block renderer (next round).
- Editor and Author accounts (structure ready, not enabled).
- Editable, versioned templates; analytics; AI assistance.
