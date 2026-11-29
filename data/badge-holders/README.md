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

`public-work-reviews.json` records an initial public-source lookup for every roster entry. This pass checked public web results, attributable GitHub portfolios and relevant Devcon records, with individual checks of published papers, maintained projects and other cited work for the displayed matches. A GitHub or conference handle must be linked by a public identity record or the roster. An empty match list can reflect incomplete work coverage, an identity that could not be confirmed, or an unavailable source.

To continue, update the holder's existing record. Retain one normalized key per roster entry, using the X handle or `name:` followed by the normalized name for holders without an X handle. A match needs an attributable public work URL, an identity source, a specific proposal phrase and a plain-language explanation of what they share. Use separate entries when distinct past work relates to the same initiative. The site groups those entries in one card. Keep the check date current and omit contact details, inferred affiliations and voting preferences.

The site serves the checked-in records and matches the typed name in the browser. Atlas can hold a versioned backup in `ethsecurity_intelligence.badge_holder_public_work`. Keep the repo and backup on the same revision when updating the research. The unit test `tests/unit/public-work.test.ts` checks all 200 keys and the proposal text behind each match.
