# Changelog

All notable changes to this project are documented here.

## Release notes

## [1.0.0] - 2026-11-23

Initial release of SATs Quest — a gamified UK KS2 (Year 6) SATs revision app built to make daily practice feel like a game.

### Learning worlds & questions
- **Three KS2 worlds** covering **Reading**, **Grammar (GPS)**, and **Maths** with 5 difficulty levels each and over 590 questions.
- **Varied question types** including multiple choice, true/false, multi-select, and typed answers, plus a dynamic Maths question generator for extra practice.
- **Instant explanations & review** so players can learn from mistakes and revisit recent answers.

### Games, exams & motivation
- **Quick mini-games**: Speed Maths, Word Scramble, and 2× XP Boss Battles.
- **Timed Exam Mode** with Reading, Grammar, Maths, and Full Mock SATs papers, score breakdowns, and answer review.
- **Daily challenges, streaks & rewards**: earn XP, level up, keep daily 5-question streaks going, and unlock achievement badges.
- **Progress reports** highlighting strong topics, areas to practise next, recommendations, and 7-day activity history.

### Profiles, safety & polish
- **Kid-friendly profiles & PIN login** with fun avatars, a 6-digit passcode numpad, and grown-up approval for new signups.
- **Playful, accessible design** styled like an exercise book, optimised for phones and tablets, with keyboard focus, reduced-motion support, and a built-in "Report a Problem" button.
- **Security and dependency updates**, including PIN hashing, session protection, login throttling, and regular package updates.

## Commit log

## [Unreleased]

### Bug Fixes

- Close the 22 Oct security audit findings (#16)
- Deploy via npx wrangler — avoids pnpm blocking workerd postinstall
- Add pnpm/node setup so wrangler-action can install wrangler
- **validate**: Remove pnpm cache from setup-node
- Migrate to pnpm v11, add lint, and clean up unused deps
- Correct pnpm typo in corepack workflow
- Use corepack instead of pnpm/action-setup for v11 compatibility
- Remove --frozen-lockfile for pnpm v11 compatibility
- Migrate CI from npm/bun to pnpm
- Correct pnpm-workspace.yaml format for v11
- Remove build step from CI (plain JS), add env for Convex deploy
- Use specific convex version to avoid CDN issues
- Add migration for local data, improve convex loading
- Remove leftover old auth code causing syntax error

### CI/CD

- Make SARIF upload non-blocking when Code Scanning is disabled
- Add OSV Scanner workflow for dependency vulnerability scanning
- Add automatic changelog workflow
- Add automatic changelog workflow
- Add automatic changelog workflow

### Changes

- Add CI deploy to Cloudflare Pages + reproducible dist build

Generated with [Devin](https://devin.ai)

Co-Authored-By: Devin <158243242+devin-ai-integration[bot]@users.noreply.github.com>
- Rebuild for broader KS2 SATs use: content expansion, security hardening, Cloudflare migration

Content: expanded banks to 592 questions (195 reading / 201 grammar / 196 maths)
covering modal verbs, sentence types, Roman numerals, data interpretation,
formal/informal register, spelling-list words and more; fixed all audited
errors (ambiguous fractions, wrong ratio answer, dual-answer traps); validator
enforces structure, bounds, duplicates and numeric equivalence.

Frontend: eliminated stored-XSS paths (textContent/esc everywhere), unified
exam grading via isExamAnswerCorrect, fixed mini-game timer leaks, replaced
alert/confirm with a summary modal and two-step finish, added aria-labels,
focus-visible rings, skip link, reduced-motion support and semantic <button>
cards. New "exercise-book blocks" design (Baloo 2 + Comic Neue, blue/gold).

Backend: SHA-256 PINs with legacy plaintext auto-upgrade, server-side XP and
correctness re-derivation, input validation, login lockout throttling,
getAllPlayers trimmed to name+avatar, open seed mutation removed.

Cloudflare: /api/report as a Pages Function (Resend via fetch, HTML-escaped),
_headers with strict CSP/security headers, SRI on the Convex bundle, Netlify
artifacts removed.

Generated with [Devin](https://devin.ai)

Co-Authored-By: Devin <158243242+devin-ai-integration[bot]@users.noreply.github.com>
- Migrate to pnpm
- Merge pull request #4 from antonio59/dependabot/npm_and_yarn/minor-patch-c39889ec24

chore(deps): bump esbuild from 0.27.7 to 0.28.0 in the minor-patch group
- Major update: 490 questions, new question types, mini-games, achievements, dynamic generator

- Expanded content from 264 to 490 questions across Reading, Grammar, Maths
- Added text-input, true-false, multi-select question types
- Implemented Word Scramble and Boss Battle mini-games
- Added 8 achievement badges with auto-unlock and toast notifications
- Built dynamic maths question generator for infinite replayability
- Fixed frontend/backend level/XP mismatch (standardized to 5 levels, 400 XP)
- Fixed duplicated landing page copy
- Updated exam mode to support all new question types
- Added comprehensive CSS for new features
- Await loadNextQuestion on Next button
- Await async getQuestion
- Debug getQuestion, fix hashStr crash
- Use Convex IDs for questions, pass streak to submitAnswer
- Use ConvexClient with new per Convex docs
- Fix Convex CDN version: 1.33.1 -> 1.3.1
- Merge pull request #3 from antonio59/feat/profile-pin-login

feat: profile selection + PIN numpad login
- Add CI workflow, dependency review, and Dependabot config
- Merge pull request #1 from antonio59/dependabot/npm_and_yarn/esbuild-0.27.4

Bump esbuild from 0.25.12 to 0.27.4
- Bump esbuild from 0.25.12 to 0.27.4

Bumps [esbuild](https://github.com/evanw/esbuild) from 0.25.12 to 0.27.4.
- [Release notes](https://github.com/evanw/esbuild/releases)
- [Changelog](https://github.com/evanw/esbuild/blob/main/CHANGELOG.md)
- [Commits](https://github.com/evanw/esbuild/compare/v0.25.12...v0.27.4)

---
updated-dependencies:
- dependency-name: esbuild
  dependency-version: 0.27.4
  dependency-type: direct:production
  update-type: version-update:semver-minor
...

Signed-off-by: dependabot[bot] <support@github.com>
- Fix SAT → SATs everywhere + add Open Graph metadata
- Add Dependabot, validation workflow, fix PIN to DDMMYYYY

- Dependabot for weekly npm dependency checks
- Validate workflow: JS syntax, HTML structure, secret scanning
- PIN format changed to DDMMYYYY (UK format) from MMDDYYYY
- Fix domain to sats-quest.antoniosmith.xyz
- Setup Resend email for bug reports + update domain to sats.antoniosmith.xyz

- Netlify Function at /api/report sends email via Resend
- Report button now calls API instead of mailto
- Pre-fills player name, level, XP, screen, browser, timestamp
- Emails sent to problem.antoniosmith.excavator193@passmail.com
- Updated all references to sats.antoniosmith.xyz
- API key goes in Netlify env vars as RESEND_API_KEY
- Add Report a Problem button + update email for Isabella

- 🐛 Bug report button in dashboard nav
- Modal with description field, auto-includes screen context + browser info
- Opens email client to ant@antoniosmith.xyz with pre-filled subject/body
- Updated email-draft.md with full Isabella letter explaining the site
- Fix world cards HTML structure and spacing

- Fixed duplicate text in all 3 world descriptions
- Added proper world-progress wrapper divs
- Fixed extra closing divs breaking card structure
- Improved section spacing with margin-top on titles
- Reduced section gaps for cleaner layout
- All 3 world cards now match visually
- Fix UI issues and mobile optimization

- Improved text contrast (--text-dim: #aaaacc, --text-muted: #777799)
- Fixed duplicate words in world descriptions
- Consistent card borders (subtle border on all cards)
- Better progress bar sizing (8px, more visible)
- Mobile responsive: stats, cards, exams all stack properly
- Fixed scrolling on all screens (overflow-y: auto)
- Proper 100dvh support for mobile browsers
- Larger touch targets on mobile
- Reduced padding on small screens to prevent truncation
- Maths bank expanded to 99 questions

All levels covered: 13 L1, 18 L2, 17 L3, 13 L4, 38 L5
Topics: place value, four operations, fractions/decimals/percentages,
ratio & proportion, algebra, measurement, geometry, statistics, reasoning
- Add Exam Simulation Mode 📝

4 exam papers:
- Reading: 15 questions, 30 min
- Grammar: 20 questions, 20 min
- Maths: 20 questions, 30 min
- Full Mock SATs: 30 questions, 45 min

Features:
- Live countdown timer (red when running out)
- Question navigation dots (click to jump)
- Back/Next navigation
- Finish confirmation dialog
- Score results screen with percentage, breakdown, time taken
- Review all answers with explanations
- Retry button
- XP rewards (15 XP per correct answer)

Convex URL updated to combative-viper-883
- Fix repo URL to sats-quest
- Fix broken questions.js — all content in separate world files

questions.js is now just an empty merge point. All 185 questions live in:
- questions-reading.js (37)
- questions-grammar.js (92)
- questions-maths.js (56)
- Question bank complete — 185 questions across all 3 KS2 worlds

- Reading: 37 questions (inference, vocabulary, retrieval, summarising)
- Grammar/GPS: 92 questions (word classes, tenses, punctuation, spelling)
- Maths: 56 questions (fractions, algebra, geometry, statistics)
- Fixed syntax error in reading questions (truncated multiline string)

All 3 worlds cover the full KS2 SATs curriculum at levels 1-5.
- Add 56 Maths questions — full KS2 coverage

Topics: place value, four operations, fractions, decimals, percentages,
ratio & proportion, algebra (substitution, equations, sequences, nth term),
measurement (unit conversions, perimeter, area, volume), geometry (angles,
coordinates), statistics (mean).

Level distribution across levels 1-4.
- Add 92 GPS/Grammar questions — full KS2 coverage

Covers all 37 topic tags:
- Word classes (nouns, verbs, adjectives, etc.)
- Verb tenses (past, present, progressive, perfect)
- Active/passive voice, subjunctive form
- Relative clauses, fronted adverbials
- Punctuation (colons, semicolons, dashes, ellipsis)
- Spelling (silent letters, prefixes, suffixes, homophones, -tion/-sion, -able/-ible, double consonants)
- Commonly misspelled words

Level distribution: 7 L1, 29 L2, 34 L3, 19 L4, 3 L5
- Add Reports Dashboard

- 📊 Reports screen with 3 sections: excelling / OK / focus areas
- Per-tag accuracy tracking across all questions
- Per-world breakdown with accuracy bars and XP
- Smart recommendations based on weak topics, streaks, daily goals
- 7-day activity heatmap
- Nav button (📊) in dashboard header
- Reports auto-compute from answer history
- Comprehensive KS2 question bank — 3 dedicated agents building 120+ questions

- Reading: 40+ questions covering all KS2 content domains (2a-2h)
- Grammar (GPS): 40+ questions on spelling, punctuation, grammar rules
- Maths: 40+ questions on number, fractions, geometry, algebra, stats
- Separate files per world (questions-reading/grammar/maths.js)
- Auto-merged into QuestionBank on load
- Covers: inference, vocab, fronted adverbials, fractions, percentages, algebra, etc.
- Pivot to UK KS2 SATs (Year 6) for Isabella

- Updated all branding: 'Writing' → 'Grammar (GPS)', 'Math' → 'Maths'
- 5 difficulty levels (KS2 range), not 10
- Updated world descriptions to match UK curriculum
- Rewrote email draft and README
- Sub-agent building KS2-specific question bank (reading, GPS, maths)
- Curriculum: inference, punctuation, fractions, geometry etc.
- Add mini-games, expand question bank, draft email for Isabella

- Added Speed Math mini-game with 60-second timer
- Added mini-games section to dashboard
- Created mini-games.js for game data
- Draft email for Isabella (email-draft.md)
- Sub-agent building 45+ question expansion
- SAT Quest — initial build

Gamified SAT prep with 3 worlds (Reading, Writing, Math), 10 levels each.
- Landing page with space theme
- Auth (name + birthday PIN)
- Dashboard with XP, streaks, daily challenges
- Question engine with immediate feedback and explanations
- Review screen for past answers
- Convex backend ready
- Netlify deployment config
- GitHub Actions for Convex deploy
- Dependabot for dependency updates

### Chores

- **deps-dev**: Bump globals (#26)
- **deps**: Bump the minor-patch group with 2 updates (#25)
- **deps**: Bump convex from 1.51.1 to 1.51.2 in the minor-patch group (#24)
- **deps**: Bump the minor-patch group with 3 updates (#23)
- **deps**: Bump the minor-patch group with 2 updates (#20)
- **deps**: Bump convex from 1.49.0 to 1.50.0 in the minor-patch group (#19)
- **deps**: Bump the minor-patch group with 3 updates (#18)
- **deps**: Bump the minor-patch group with 2 updates (#17)
- **deps**: Bump convex from 1.46.0 to 1.47.0 in the minor-patch group (#15)
- **deps-dev**: Bump eslint (#14)
- **deps-dev**: Bump globals (#13)
- **deps-dev**: Bump eslint in the minor-patch group (#12)
- **deps**: Bump convex from 1.45.0 to 1.46.0 in the minor-patch group (#11)
- **deps-dev**: Bump eslint in the minor-patch group (#10)
- **deps-dev**: Bump globals in the minor-patch group (#9)
- **deps**: Bump the minor-patch group with 3 updates (#8)
- **deps**: Bump the minor-patch group across 1 directory with 3 updates (#7)
- Migrate to pnpm v11
- **deps**: Bump esbuild from 0.27.7 to 0.28.0 in the minor-patch group
- Add git-cliff config for changelog generation
- Add git-cliff config for changelog generation
- Add git-cliff config for changelog generation

### Documentation

- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- **release**: Versioning from package.json, release notes and version in the app (#21)
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update setup instructions from bun to pnpm
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]
- Update changelog [skip ci]

### Features

- Require owner approval for new signups
- 15 levels, faster XP, streak bonuses, 57 questions seeded, daily challenges, best streak tracking
- Change to 6-digit passcode, redirect to signup if no profiles
- Profile selection + PIN numpad login (music-request-v2 style)


