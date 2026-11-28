# Directory specification

## Goal and acceptance

Help Afghan women and girls find relevant services for their location and give supporters clear, safe ways to act. The opening layout gives direct access to help, donations, the directory and context. The directory covers assistance, donations, volunteering, learning, news, information and books. Each entry shows its scope, source languages or edition, official destination, review date, and a content-specific preview image. The public site provides equivalent English, Simplified Chinese, Dari, and Pashto content. Navigation and categories work without JavaScript. Search and filtering work on mobile and with a keyboard, without sending visitor input over the network.

The directory does not collect payments, volunteer applications, reports of abuse, or personal details. It provides referrals and context. It does not offer emergency response, legal advice, or guarantees of eligibility, funding, safety, availability, or access from a specific country.

## Architecture decision

Generate complete static HTML pages from the versioned catalog in `data/`. The English page is the root, with Simplified Chinese at `/zh/`, Dari at `/dari/`, and Pashto at `/pashto/`. Dari and Pashto render right to left. Publish only `docs/` from GitHub Pages. Keep output portable through relative URLs and a zero-dependency Node build. Build-time validation rejects invalid entries and missing translations. `--check` detects stale generated HTML. A small same-origin browser script progressively enhances the already-rendered directory.

A CMS would ease simultaneous nontechnical editing at the cost of accounts, hosting, and a second data store. A live aggregator would add a feed pipeline and make stale appeals, misleading eligibility claims, and unsafe sources harder to catch. Reconsider a CMS if ongoing editing requires it. Reconsider the host if there is sustained evidence that intended readers cannot reach it. The generated folder can be served by a different static host without changing the catalog.

The field guide belongs in `data/guides/`. Direct paths explain safety, asylum by location, and responsible ways to help. A separate chronology connects dated policies or enforcement records to their documented effects and links to a source per event. A monitoring section points to current first-party reports and Afghan-led reporting rather than fetching feeds. Use monitoring or legal records according to what each actually establishes. Book cards link to publishers and distinguish Afghan authors’ memoirs, fiction and anthologies. The visual previews are original illustrations of each entry’s purpose. Source screenshots would communicate layout more literally, but their reproduction rights, personalization, framing and maintenance vary. The previews are lightweight, self-hosted and redundant with the card text, so they have empty alt text and load lazily. The site serves no active publisher content or tracking pixels.

## Catalog contract

Each record has a stable unique slug, one category, a first-party HTTPS URL, a checked date in ISO format, and source language codes. A resource may have a verified same-origin `localizedUrls` entry for an official equivalent. English and Chinese define a name, summary, scope, and short link label in the catalog. Dari and Pashto supply the same fields by stable resource ID in `data/locales/`. Scope specifies geography or material eligibility. Descriptions separate the purpose of a resource from its availability. If a program's content language differs from the landing page, explain the distinction in its summary.

The check date indicates a review of the linked official page and listing details. It does not attest to outcomes or independently audit the organization. A transport check can detect failures, but a successful response alone cannot verify eligibility, current enrollment, the destination's meaning, or an appeal's purpose.

## Invariants and risks

- The application loads its own static files. Visitor searches, filter choices, and eligibility information are neither stored nor sent. Hosting requests and site visits can still leave traces outside application control. External links suppress referrers and providers set their own privacy practices.
- No links to private groups, personal contact details, unverified payment handles, or unpublished sites. Use public official information and application or donation pages. Avoid exposing learners, service recipients, or rooms and locations they use.
- Recheck time-sensitive opportunities before making claims about availability. Remove a listing where the destination changes ownership, where published guidance contradicts the listing, or where the directory would expose someone to harm.
- Use rights language anchored in documented policies and treaties. Distinguish warrants from convictions and dated indicators from real-time counts. Never tag a person in a photo with an unverified experience.
- Safety guidance is conditional on the reader's circumstances. No visa, border route, travel instruction, or resettlement guarantee. Direct readers to the relevant official country guidance, make clear when UNHCR cannot arrange relocation, and make risks and anti-fraud guidance visible before a visitor follows a migration path.
- Dari and Pashto translations may contain errors until independently reviewed by fluent local readers. Verify sensitive wording with the provider's published text and prefer official pages in the reader's language when available. Linked services may use other languages. Access from inside Afghanistan and local program operation remain independent questions.

## Verification and release

First validate the catalog, guide source links, available previews and generated pages. Verify that a user can go from the home page to a relevant safety or asylum destination, that a supporter can follow a concrete action, and that a reader can move from a timeline event to evidence and from a book to its publisher. Test every locale, including right-to-left layout and localized search, in representative mobile and keyboard flows. Verify each new official destination and its scope, inspect requests during search, and check that all four public URLs return the released content without authentication. Capture README and link previews from the actual site when the opening layout changes. Pause publication if a category lacks a reviewed entry, an assistance destination is misleading, or a privacy invariant fails. Correct a bad listing or roll back the deploying commit to restore the last verified catalog.
