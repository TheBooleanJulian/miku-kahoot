# Handover

## Main menu (2026-12-24, v1.0.0)

- [ ] On a real phone: join a game, press ☰ during a question, and check the volume of a song round
- [ ] After the PR into `dev`, release with a PR `dev` → `master`, then `npx wrangler deploy` (it also writes `build.js`, the commit shown in the menu)

## Community quiz packs (2026-12-05)

Built on `feature/question-packs` → [PR #3](https://github.com/TheBooleanJulian/miku-kahoot/pull/3) into `dev`.
Design: [docs/plans/2026-12-05-community-question-packs.md](docs/plans/2026-12-05-community-question-packs.md).

Next steps for Julian:

- [ ] Review and merge [PR #3](https://github.com/TheBooleanJulian/miku-kahoot/pull/3) into `dev`
- [ ] Click through `/admin/packs` and the host's **Change quiz** picker once (`npx wrangler dev`, then [localhost:8787/create](http://localhost:8787/create)); only HTTP checks and screenshots were done for these
- [ ] Promote `dev` → `master` via PR, then `npx wrangler deploy` (adds the `WRITE_LIMIT` rate-limit binding; no new secrets)
- [ ] Send the client [miku-kahoot.thebooleanjulian.dev/create](https://miku-kahoot.thebooleanjulian.dev/create): they save, keep the edit link, and enter the quiz code under **Change quiz** on `/host` (or open `/host?pack=<code>`)
- [ ] Optional: the client's quiz stays private unless they press **Share with the community**; approve those at [/admin/packs](https://miku-kahoot.thebooleanjulian.dev/admin/packs)
