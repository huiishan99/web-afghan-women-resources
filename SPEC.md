# Directory specification

## Goal and acceptance

Help people supporting Afghan women and girls find a relevant action, and help people seeking services identify the official provider for their location. The public site must work without a sign-in and provide equivalent English and Simplified Chinese descriptions of resources for assistance, donations, volunteering, news, information, and learning. Each entry must show the intended scope, source languages, an official destination, and the date its listing was checked. The directory must remain readable with JavaScript disabled. Search and filtering must work on mobile and with a keyboard, and search must never send visitor input over the network.

The directory does not collect payments, volunteer applications, reports of abuse, or personal details. It provides referrals and context. It does not offer emergency response, legal advice, or guarantees of eligibility, funding, safety, availability, or access from a specific country.

## Architecture decision

Generate two complete static HTML pages from the versioned bilingual catalog in `data/`. The English page is the root and Chinese is at `/zh/`. Publish only `docs/` from GitHub Pages. Keep output portable through relative URLs and a zero-dependency Node build. Build-time validation rejects invalid entries and `--check` detects stale generated HTML. A small same-origin browser script progressively enhances the already-rendered directory.

A CMS would ease simultaneous nontechnical editing at the cost of accounts, hosting, and a second data store. A live aggregator would add a feed pipeline and make stale appeals, misleading eligibility claims, and unsafe sources harder to catch. Reconsider a CMS if ongoing editing requires it. Reconsider the host if there is sustained evidence that intended readers cannot reach it. The generated folder can be served by a different static host without changing the catalog.

## Catalog contract

Each record has a stable unique slug, one category, a first-party HTTPS URL, a checked date in ISO format, and source language codes. English and Chinese each define a name, a summary, scope, and a short link label. Scope specifies geography or material eligibility. Descriptions separate the purpose of a resource from its availability. If a program's content language differs from the landing page, explain the distinction in its summary.

The check date indicates a review of the linked official page and listing details. It does not attest to outcomes or independently audit the organization. A transport check can detect failures, but a successful response alone cannot verify eligibility, current enrollment, the destination's meaning, or an appeal's purpose.

## Invariants and risks

- The application loads its own static files. Visitor searches, filter choices, and eligibility information are neither stored nor sent. Hosting requests and site visits can still leave traces outside application control. External links suppress referrers and providers set their own privacy practices.
- No links to private groups, personal contact details, unverified payment handles, or unpublished sites. Use public official information and application or donation pages. Avoid exposing learners, service recipients, or rooms and locations they use.
- Recheck time-sensitive opportunities before making claims about availability. Remove a listing where the destination changes ownership, where published guidance contradicts the listing, or where the directory would expose someone to harm.
- Website copy uses English and Simplified Chinese. Linked services may use other languages. Access from inside Afghanistan and local program operation remain independent questions.

## Verification and release

First validate the catalog and generated pages, then test both languages and representative mobile and keyboard flows. Verify each official destination and its scope, inspect requests during search, and check that both public URLs return the released content without authentication. Pause publication if a category lacks a reviewed entry, an assistance destination is misleading, or a privacy invariant fails. Correct a bad listing or roll back the deploying commit to restore the last verified catalog.
