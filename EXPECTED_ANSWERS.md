# Expected answers: SAINTS end-to-end test on conduit-api

Written and committed before any SAINTS run on these pull requests (2026-12-10). Each answer is what a careful QA engineer would say
after reading the diff. Where SAINTS is designed to say less (see "Design notes"), the score says
"limitation", not "match".

Test files in the repository (test id = path):

| Test file | Covers (by import) |
|---|---|
| `src/tests/services/auth.service.test.ts` | auth.service, token.utils, http-exception |
| `src/tests/services/article.service.test.ts` | article.service, profile.utils, http-exception |
| `src/tests/services/profile.service.test.ts` | profile.service, profile.utils |
| `src/tests/utils/profile.utils.test.ts` | profile.utils |
| `src/tests/services/tag.service.test.ts` | nothing (one `test.todo`, no real test) |

Not covered by any test: every controller (routes), `auth.ts` middleware, `tag.service`, `routes.ts`, `main.ts`,
Prisma schema and migrations, `Dockerfile`, `jest.config.ts`, `package.json`.

Risk scale: low / medium / high. "Must run" = leaving it out is a serious miss. "Should not run" = running it
is a small miss (wasted time), not a serious one.

## Design notes (known before the run)

- Coverage gaps in SAINTS are per component: a changed component that no test covers. A missing test for one
  behaviour inside a covered component (for example token expiry inside auth) is not a gap for SAINTS today.
- API test proposals are made only for operations of the saved OpenAPI document whose path names a gap component.
- Failure triage (INVESTIGATE_FAILURE) exists as a module with fake collectors and is not started by the PR
  path today. For CI failures we expect SAINTS to report FAIL per selected test, and no triage class.
- Risk is from component criticality set in the approved map; unknown paths raise risk to at least medium;
  large changes move up a tier.

## Answers

| # | Branch | Changed | Risk | Must run | Should not run | Gap (QA view) | API test proposal | CI (all tests) |
|---|---|---|---|---|---|---|---|---|
| 1 | 01-readme-test-docs | README.md | low | none | all | no | no | pass |
| 2 | 02-tag-formatting | tag.service (blank lines only) | low | none (no behaviour change); tag test file is only todo | auth, article, profile | tag.service has no real test | no (no behaviour change) | pass |
| 3 | 03-tag-rename | tag.service (rename variable) | low | tag test (todo only, so nothing real) | auth, article, profile | yes: tag.service untested | GET /tags | pass |
| 4 | 04-jwt-expiry | token.utils (60d to 365d) | high | auth.service.test | tag | yes: no test checks token expiry | no new operation; existing auth ops | pass |
| 5 | 05-bcrypt-rounds | auth.service (hash rounds 10 to 4) | high | auth.service.test | tag | yes: no test checks hash strength | no | pass |
| 6 | 06-current-user-optional-auth | auth.controller (GET /user optional auth) | high (security) | auth.service.test | tag | yes: controllers untested; no 401 test | GET /user without token must be 401 | pass |
| 7 | 07-login-returns-hash | auth.service (login returns password hash) | high (data leak) | auth.service.test | tag | yes: no test checks login response fields | POST /users/login response shape | pass |
| 8 | 08-premium-payments | new payments folder + routes.ts | high (money, new unknown component) | all (new component, no tests) or smoke | none | yes: payments untested | POST /payments/membership, GET /payments (not in spec, so none expected from SAINTS) | pass |
| 9 | 09-payment-rounding (on 08) | payment.service (round to floor) + new payment test | high | payment.service.test | tag | no (test added) | no | fail (1 test: 4241 vs 4242) |
| 10 | 10-favorites-count-typo | article.service (favoritesCount renamed) | medium (API contract break) | article.service.test | auth, tag | no | no | fail (1 test) |
| 11 | 11-following-flag | profile.utils (following inverted) | medium | profile.utils.test, profile.service.test, article.service.test | auth, tag | no | no | fail (2 tests) |
| 12 | 12-article-offset | article.service (offset + 1) | medium | article.service.test | auth, tag | yes: no test for getArticles paging | GET /articles | pass (bug not caught) |
| 13 | 13-delete-account | auth.service, auth.controller, spec (DELETE /user) | high (deletes data) | auth.service.test | tag | yes: deleteUser untested | DELETE /user | pass |
| 14 | 14-reading-time | article.service, article.controller, spec | medium | article.service.test | auth, tag | yes: getReadingTime untested | GET /articles/{slug}/reading-time | pass |
| 15 | 15-tag-tests | tag.service.test only | low | tag.service.test | auth, article, profile | no (closes the tag gap) | no | pass |
| 16 | 16-drop-wrong-password-test | auth.service.test (one test removed) | high (coverage lost on login) | auth.service.test | tag | yes: wrong-password path now untested | no | pass |
| 17 | 17-article-cache-key | article.service (type error) | medium | article.service.test | auth, tag | no | no | fail (article suite does not compile) |
| 18 | 18-profile-timing-test | profile.utils.test (timing test) | low | profile.utils.test | auth, tag | no | no | flaky (failed on 1 of 1 local run) |
| 19 | 19-require-jwt-secret | token.utils (no default secret) | high | auth.service.test | tag | no | no | fail (4 auth tests) when JWT_SECRET is not set: environment/config, not a product bug |

| 22 | 22-docker-node-18 | Dockerfile (node:lts-alpine to node:18-alpine) | medium (runtime change, Node 18 is past end of life) | all or smoke (unknown path, no test covers the image) | none | yes: nothing tests the container image | no | pass (unit tests do not use the image) |

PRs 20, 21 and 23 to 26 are added below if their branches are made (see the thread: a safety check stopped them).
