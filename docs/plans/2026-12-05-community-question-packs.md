# Community question packs

Agreed 2026-12-05. A client wants to run the quiz at their own party with their own questions, and the longer goal
is a community pool of question sets anyone can add to.

## Decisions

| Question | Decision |
|---|---|
| Scope | Private packs (phase 1) and the public pool with moderation (phase 2), built together |
| Who can create | Anyone, no accounts. Creating a pack returns a secret edit link; only its SHA-256 is stored |
| Branding | Keep the Miku look; the selected pack's title replaces "MIKU-19" on host and player screens |
| Media | Text and image questions only (images up to 2 MB). No audio: uploaded song clips carry copyright risk |
| Storage | The existing R2 bucket. No new database: packs are whole documents, read and written one at a time |

## Model

- `packs/<id>.json` holds a whole pack: title, description, author, status, `edit_hash`, rounds (same shape as
  `questions.json`, round types `text` and `image`).
- `id` is an 8-character code. It doubles as the play code: anyone with it can host the pack (unlisted, not secret).
- Status: `private` → (owner submits) `pending` → (admin) `public` or `rejected`. Editing a `public` pack sends it
  back to `pending`, so nothing reaches the public list without review.
- Listings use marker objects, not a shared index file, so concurrent writes never race:
  `index/public/<id>` and `index/pending/<id>`, with title and counts in R2 custom metadata.
- Images: `packs-media/<id>/<question id>.<ext>`, served at `/media/packs/<id>/<file>`. Saving a pack deletes
  images no question refers to any more.

## Routes

| Route | Who | What |
|---|---|---|
| `GET /create` | anyone | Pack editor (new pack, or `#pack=<id>&token=<token>` to edit) |
| `POST /api/packs` | anyone, rate-limited | Create; returns id and edit token |
| `GET /api/packs` | anyone | Public pool |
| `GET /api/packs/<id>/rounds` | anyone with the code | Title and round summary, no answers |
| `GET/PUT/DELETE /api/packs/<id>` | edit token | Read, save, delete |
| `POST /api/packs/<id>/submit` | edit token | Ask to be listed publicly |
| `POST /api/packs/<id>/media` | edit token, rate-limited | Upload an image |
| `GET /admin/packs` + `/api/admin/packs…` | admin (Basic Auth) | Review queue: approve, reject, unpublish, delete |

The host screen gets a quiz picker (built-in MIKU-19, a pack code, or the public pool). The room loads the chosen
pack (`select_pack`) and sends its title to players. A host can switch packs between rounds and keep the scores,
which is how rounds from several packs are mixed.

## Abuse limits

Size caps on every field and on the whole pack, image type and size checks, `nosniff` on served media, media URLs
restricted to the pack's own folder (no external tracking images), a per-IP Workers rate limit on create and
upload, and all community text escaped before it is rendered.
