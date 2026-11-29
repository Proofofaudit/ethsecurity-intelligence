# Badge-holder list for Home name search

Home offers a name search that runs only in the visitor's browser. It reads one public CSV:

`data/badge-holders/badge-holders.csv`

The file is shipped. Each row is a person TheDAO named in a public post, with that post's URL. Home shows "Name search is not loaded yet" only when the file is missing. Do not invent holders.

## Schema

Header row required. Column names are lowercase. Order does not matter.

| Column | Required | Meaning |
| --- | --- | --- |
| `name` | yes | Public name as the holder publishes it. |
| `organisation` | no | Organization the holder publicly lists. Used to find initiatives that name the same organization. |
| `x_handle` | no | X handle, with or without `@`. A full x.com or twitter.com URL is also accepted. |
| `website` | no | Public website. Its host is compared with the websites listed for initiatives. |
| `github` | no | GitHub user or organization name, or its URL. Used to find public repositories of initiatives owned by that account. |
| `aliases` | no | Other names the holder uses, separated by semicolons. Searched like `name`. |
| `membership_source` | no | Public URL that names this person as a badge holder. |
| `checked_on` | no | Date that URL was checked, `YYYY-MM-DD`. |

## Rules

- Public fields only. Never add emails, phone numbers, Telegram handles, wallet addresses or anything the holder has not published.
- Any column that is not listed above (including `linkedin`, which is never searched or shown) is dropped when the file is read, so an `email` column cannot reach the page, the search index or the browser. Remove such a column from the file anyway before you commit it.
- Quote a field that contains a comma. Use `""` for a quote inside a quoted field.
- Rows without a `name` are skipped. The reader accepts up to 5000 rows.
- Tests use fictional holders only (Alex Example, @example_alex) from `tests/fixtures/badge-holders.csv`. Never copy real names into tests, docs or screenshots.

## Privacy

The list is read on the server and sent with the Home page, trimmed to the fields matching uses (name, aliases, organisation, X handle, website, GitHub). Matching happens in the browser. What a visitor types is never sent, logged, stored or placed in a URL; there is no form, analytics or beacon on this path. `tests/unit/name-search.test.ts` (the parser drops email and other non-public columns) and `tests/e2e/name-search.spec.ts` (no non-GET requests, no storage writes) check this.

## Published-work matches

The standards authorship file records a narrow first pass. It compares the Ethereum EIP and ERC author records for the standards referenced by the 55 ballot proposals with public GitHub identities on the roster. An identity link from a public record can establish an account missing from the CSV.

The page shows an overlap only when it can link the authorship record and locate the standard in the initiative title, summary or proposal text. Match reasons report the section where the standard appears. Results are alphabetical. They document shared subject matter, and a missing match leaves the topic picker available.

## Public work review

The current worksheet of the supplied badge-holder directory has 200 entries. Each matched exactly one public roster row by X handle or full name. The previous-holders worksheet contained only headers. The directory was used to locate public sources. The workbook and its contact columns are excluded from the repository and database.

`public-work-reviews.json` has one record per roster entry. Counts on 29 Nov 2026, recomputed by `tests/unit/public-work.test.ts` through `lib/search/coverage.ts` and shown in the Home data-status area:

| Measure | Listings |
| --- | --- |
| Listings | 200 |
| Checked at least one source beyond the badge announcement | 182 |
| Badge announcement only (recorded lookup, no professional source confirmed) | 18 |
| Related initiatives based on public work (past-work records or standard authorship) | 59 |
| Topics from the public profile | 150 |
| Topic records that yield named initiative suggestions | 149 |
| At least one named initiative (connection, public-work match or topic suggestion) | 179 without team research; Home counts team research too |

A record has three kinds of content:

- **Sources.** The badge announcement, plus each public source checked: the holder's own X profile (bio and linked website), GitHub accounts, professional sites, Devcon speaker records and EIP author lists. A GitHub or conference handle counts only when a public identity record or the roster links it to the listing.
- **Matches.** Each needs an attributable public work URL, an identity source, a phrase present in the published proposal (`proposalAnchor`) and a plain-language reason. The site links the phrase as a passage of the official proposal. An affiliation the holder lists on their own profile (for example SEAL) can support a match with the organization's own proposal, and the reason says so. Use separate entries when distinct work relates to the same initiative; the site groups them in one item.
- **Topics.** Official categories that cover the kind of work the public profile describes, with that description (`basis`), its source and `keywords`, terms that appear in that profile. `lib/search/suggestions.ts` turns them into named initiatives: those in the topic categories whose official title or summary uses a profile term, or, when none does, a research-mode keyword the Methodology page lists for the category. Each item quotes the official text. Topics are a browsing aid, never a match. A record without a profile that describes professional work has no topics.

Documented connections are computed, not stored: the same organization, the same GitHub account, an organization named in a proposal's "The team" section, or a name, handle or pledge record. Organizations and websites in the CSV come from the holder's own public profile.

To continue, update the holder's existing record. Retain one normalized key per roster entry, using the X handle or `name:` followed by the normalized name for holders without an X handle. Keep the check date current and omit contact details, inferred affiliations and voting preferences.

The site serves the checked-in records and matches the typed name in the browser. `npm run db:public-work` backs up the file to `ethsecurity_intelligence.badge_holder_public_work` in MongoDB, one document per holder under a content revision, and reads the revision back to verify it. Re-running with unchanged records writes nothing. Keep the repo and backup on the same revision when updating the research.
