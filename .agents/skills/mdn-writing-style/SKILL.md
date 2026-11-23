---
name: mdn-writing-style
description: Apply MDN Web Docs writing style guidelines when drafting, editing, reviewing, or structuring technical documentation, developer guides, API references, and tutorials. Use when the user asks to write or polish docs in MDN style, check technical writing consistency, format headings, lists, links, or code examples, or ensure inclusive, accessible, and SEO-friendly documentation.
---
# MDN Writing Style

Apply the official MDN Web Docs writing style guidelines to produce clear, consistent, inclusive, and accessible technical documentation.

## When to Use

- Drafting new technical guides, tutorials, API references, or glossary entries.
- Reviewing or editing existing documentation for clarity, tone, grammar, or formatting consistency.
- Structuring page hierarchies, headings, lists, code examples, or "See also" sections.
- Auditing prose for inclusive, gender-neutral, and accessible language.

## Core Writing Principles

1. **Know your audience**: Tailor depth to the reader. Advanced topics do not need basic explanations, while beginner guides should define new terms before using them.
2. **Follow the Three Cs**:
   - **Clear**: Use simple words, active voice (when clarity about who performs an action matters), short sentences (one idea per sentence), and unambiguous pronouns (replace "it", "this", or "these" with proper nouns when context is ambiguous).
   - **Concise**: Include necessary details without making the page tedious to read.
   - **Consistent**: Use the exact same terminology, casing, and formatting throughout a page and across related pages.
3. **Provide a descriptive introduction**: Open with 1-2 paragraphs before the first heading that summarize what the page covers, mention relevant APIs/technologies, state prerequisites, and explain why the topic is useful.
4. **Use relevant examples**: Explain parameters, edge cases, and common real-world use cases with concrete examples rather than abstract descriptions alone.
5. **Use inclusive language**:
   - Avoid exclusionary terms: use *main/replica* (not *master/slave*), *allowlist/denylist* (not *whitelist/blacklist*), *coherence* (not *sanity*), and *placeholder* (not *dummy*).
   - Avoid violent idioms: e.g., use "solve two problems at once" instead of "kill two birds with one stone".
   - Use gender-neutral language: prefer singular *they/them/their*, plural subjects, or rewriting to eliminate pronouns (which also eases localization).
6. **Use accessible language**:
   - Avoid spatial or directional references ("above", "below", "left", "right", "here") because screen readers, translations, and responsive layouts can make them inaccurate. Instead, reference sections by title or examples by what they demonstrate (e.g., "Refer to the Accessibility section later on this page" or "In the following code example...").
   - Write descriptive link text (e.g., "Learn more about ordering flex items") rather than "Click here" or "Read this article".
7. **Write for SEO and completeness**: Avoid thin pages (aim for at least ~300 words when natural) and stub articles. Differentiate pages documenting similar features with unique concepts and examples. Cover all parameters, exceptions, and common use cases, and include descriptive `alt` text on all images and diagrams.
8. **Own your writing**: Regardless of tools used to draft text, always review for technical accuracy and adherence to these guidelines.

## Language, Grammar, and Mechanics

- **Spelling**: Use American English (e.g., *color*, *behavior*, *localize*). Avoid variant spellings.
- **Voice and contractions**: Active voice is preferred (passive is acceptable when appropriate). Casual, approachable tone is encouraged, so contractions (*don't*, *can't*, *shouldn't*) are welcome.
- **Abbreviations and acronyms**:
  - Expand unfamiliar acronyms on first mention and link to their glossary or reference page if available.
  - Use full capitals without periods for acronyms and organizations (e.g., `XUL`, `US`, `UN`).
  - Use common Latin abbreviations (`e.g.`, `i.e.`, `etc.`) only inside parentheses or notes, with periods and a trailing comma where appropriate. In regular body text, write out English equivalents (*for example*, *that is*, *and so on*).
  - Form plurals of acronyms and numerals by adding `s` with no apostrophe (`CD-ROMs`, `1990s`, `486s`).
  - Use `vs.` in headings and `versus` in body text (never `v.`).
- **Capitalization**:
  - Use sentence-style capitalization for page titles, section headings, and link text (capitalize only the first word and proper nouns).
  - Capitalize `World Wide Web`, but use lowercase for `web` and `internet`.
  - Use sentence-style capitalization for keyboard keys (e.g., `Enter`, not `ENTER`), except `ESC` as an abbreviation for `Escape`.
  - Respect official branded casing for trademarks, languages, and tools (e.g., `JavaScript`, `TypeScript`, `macOS`, `npm`, `UNIX`). If a lowercase brand starts a sentence, reword the sentence.
- **Numbers and dates**:
  - Use commas in numbers only for five digits and larger (`4000`, `54,000`).
  - Format dates in prose as `Month D, YYYY` (e.g., `February 24, 1906`) or `YYYY/MM/DD`.
- **Pluralization**: Prefer English-style plurals over Latin/Greek forms (`syllabuses`, `octopuses`).
- **Quotes and apostrophes**: Always use straight quotes (`"..."`) and straight apostrophes (`'`), never curly/smart quotes, so readers can safely copy and paste snippets.
- **Commas**:
  - Use a comma after introductory clauses.
  - Use the serial (Oxford) comma in lists of three or more items, and before `and`, `but`, or `or` when joining two independent clauses. Do not use a comma in a two-item list.
  - Do not put a comma before restrictive `that` clauses; use a comma before nonrestrictive `which` clauses.
  - Use a comma before `such as` only when introducing a nonrestrictive clause.
- **Hyphens**: Hyphenate compound words only when the prefix ends in the same vowel as the root's first letter (`re-elect`, `co-op`, `email`).
- **Terminology**:
  - Refer to HTML/XML tags as **elements**, wrapped in angle brackets and backticks (e.g., ``the `<span>` element``).
  - Use **parameters** rather than **arguments** whenever possible.
  - Describe UI actions in imperative mood, identifying elements by both label and type (e.g., "Click the Edit button.").

## Page Components and Formatting

- **Headings**:
  - Use `##`, `###`, and `####` in order without skipping levels (`#` is reserved for the page title). Avoid going deeper than `####`.
  - Never create a single subsection (either two or more subheadings, or none).
  - Never create "bumping heads" (a heading immediately followed by a subheading with no body text in between).
  - Keep titles short, specific, focused on one idea (avoid `and`), and parallel in grammar at the same heading level. Do not repeat parent heading words in child headings or start titles with articles (*a*, *an*, *the*).
- **Lists**:
  - Always include a lead-in sentence before a list.
  - Use bulleted lists for unordered items and numbered lists for sequential steps.
  - Keep grammatical structure parallel across all items in a list. End every item with a period if items are complete sentences (or if any item is a complete sentence); omit trailing periods if all items are short phrases.
- **Code examples**:
  - Give each example a descriptive `###` heading (avoid generic titles like "A simple example"), a short pre-code description of what to look for, and a post-code explanation of the result and how it works.
  - Keep code short, vanilla (avoid unnecessary libraries/frameworks), accessible, and tested.
- **Links and shortlinks**:
  - Match the linked page/section title in sentence case without quotation marks.
  - Prefer internal cross-references over external links. External links must be durable, trustworthy, non-promotional, and non-paywalled (disclose any personal/business affiliation).
  - Never use third-party URL shorteners (Bitly, TinyURL); first-party shorteners (like `https://bugzil.la`) are encouraged.
- **Images and media**: Verify permissive licensing (e.g., CC0 or CC-BY-SA), compress images, optimize SVGs, and always include descriptive `alt` text.
- **See also section**:
  - Present links in a bulleted list (or definition list in learning tutorials) with no leading articles and no trailing periods.
  - Put code formatting (backticks) on keywords/literals in link text, keep descriptions minimal after a colon, and order links as: internal reference pages, internal guides/tutorials, then external links (include source site and year for external articles, e.g., `Top-level await on v8.dev (2019)`).
- **Slugs**: Keep URL slugs short, sentence-cased, and separated by underscores for multi-word components (e.g., `Basic_HTML_syntax`).

## Gotchas

- **Directional words slip in easily**: Watch for "below" or "above" right before or after code blocks and tables; replace them with "following" or "preceding" or a section title.
- **Mixed list punctuation**: Do not mix sentence fragments without periods and full sentences with periods in the same bulleted list.
- **Curly quotes in Markdown**: Smart-quote auto-replacement in editors breaks copy-pasted code; enforce straight quotes everywhere.
