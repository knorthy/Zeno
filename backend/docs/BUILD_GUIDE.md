# Zeno backend: build guide

Laravel 13 + SQLite + Sanctum. Photos for scans are recognised **on the phone** and never uploaded; only post images go to storage.
Work through the parts in order. Each part ends with a **Done when** check, so you can stop and commit after any of them.

Run every command from `backend/`. Run the tests with `php artisan test`.

## What already exists

| Area | Files (all created, mostly empty stubs) |
| --- | --- |
| Models | `app/Models/{Post,Answer,Vote,Component,Tag}.php` (plus `User`) |
| Migrations | `database/migrations/*` for each model, 3 pivot tables, and `add_handle_to_users` |
| Controllers | `app/Http/Controllers/Api/{Auth,Post,Answer,Vote,Component,Scan,Me}Controller.php` |
| Resources | `app/Http/Resources/{Post,Answer,Component,User}Resource.php` |
| Form requests | `app/Http/Requests/{StorePost,StoreAnswer,Vote,Scan}Request.php` |
| Training photos | `app/Models/TrainingSample.php`, `Api/TrainingSampleController.php`, `StoreTrainingSampleRequest.php`, `app/Console/Commands/ExportTrainingSamples.php`, migration `create_training_samples_table`, `tests/Feature/TrainingSampleTest.php` |
| Other | `app/Jobs/ExtractComponentsJob.php`, `app/Services/ComponentExtractor.php`, `app/Policies/PostPolicy.php`, `database/seeders/{Component,Demo}Seeder.php` |
| Tests | `tests/Feature/{Auth,Post,Answer,Vote,Scan}Test.php`, `tests/Unit/ComponentExtractorTest.php` |
| Packages | `laravel/sanctum` (API tokens), `league/flysystem-aws-s3-v3` (S3/R2 storage) |
| Config | SQLite database, database queue, `APP_NAME=Zeno`, R2 variables in `.env.example` |

The API is mounted under `/api` (`routes/api.php`).

---

## Part 0. Run it

1. `php artisan migrate` (already run once, rerun after editing migrations with `php artisan migrate:fresh`).
2. `php artisan serve --host=0.0.0.0` serves on `http://localhost:8000`.
3. In a second terminal: `php artisan queue:work` (needed from part 7).
4. `curl http://localhost:8000/up` should answer 200.

**Known issue:** `composer audit` reports Symfony advisories. The patched releases need **PHP 8.4.1 or newer** and this machine has 8.4.0. Update PHP (Herd Lite) and run `composer update`. Production uses a current PHP image, so this only affects local.

**Done when:** `php artisan test` passes and `/up` responds.

---

## Part 1. Database schema

Edit the migrations (the generated files are empty tables with only `id` and timestamps). Keep types simple so SQLite and Postgres both work.

| Table | Columns |
| --- | --- |
| `users` (edit `add_handle_to_users`) | `handle` string unique, `bio` string nullable |
| `posts` | `user_id` FK, `title` string, `body` text, `accepted_answer_id` nullable FK to answers (add after answers exist, see below) |
| `answers` | `post_id` FK, `user_id` FK, `body` text |
| `votes` | `user_id` FK, morph `votable` (`votable_type`, `votable_id`), `value` tinyint (1 or -1), **unique** (`user_id`, `votable_type`, `votable_id`) |
| `components` | `name` string unique, `slug` string unique, `aliases` json nullable |
| `tags` | `name` string unique |
| `component_post` | `component_id`, `post_id`, composite primary key |
| `post_tag` | `post_id`, `tag_id`, composite primary key |
| `component_user` | `component_id`, `user_id`, composite primary key (the "My parts" list) |

Notes:
- Use `foreignId(...)->constrained()->cascadeOnDelete()` for foreign keys.
- Add indexes on `posts.created_at` and `answers.post_id`.
- Because `posts` and `answers` point at each other, create `accepted_answer_id` as a plain nullable unsigned big integer in the posts migration and add no constraint, or add it in a small extra migration after `answers`.
- SQLite does not enforce foreign keys unless `DB_FOREIGN_KEYS=true`, which Laravel enables by default.

**Done when:** `php artisan migrate:fresh` runs clean.

---

## Part 2. Models, factories and seed data

1. In each model set `$fillable` and the relationships:
   - `User`: `posts`, `answers`, `components` (belongsToMany). Add the `Laravel\Sanctum\HasApiTokens` trait.
   - `Post`: `author` (belongsTo User), `answers`, `components`, `tags`, `votes` (morphMany), `acceptedAnswer`.
   - `Answer`: `post`, `author`, `votes`.
   - `Vote`: `votable` (morphTo), `user`.
2. Fill the factories (`PostFactory`, `AnswerFactory`, `ComponentFactory`, `TagFactory`) with realistic fake data.
3. `ComponentSeeder`: insert the canonical part list with aliases. Start from the list in the app (`zeno/src/data/posts.tsx`, the `KNOWN` array) and add aliases, for example `ESP32` with `esp-32`, `esp32 devkit`.
4. `DemoSeeder`: copy the four sample posts and their answers from the same file, and create the users `maker_jo`, `solder_sam`, `volt_vera` and so on. Call both seeders from `DatabaseSeeder`.

**Done when:** `php artisan migrate:fresh --seed` fills the database. Check with `php artisan tinker` and `Post::with('components')->first()`.

---

## Part 3. Auth (Sanctum tokens)

Endpoints:

```
POST /api/auth/register   { handle, email, password }  -> { token, user }
POST /api/auth/login      { email, password }          -> { token, user }
POST /api/auth/logout     (auth)                       -> 204
GET  /api/me              (auth)                       -> user
```

Steps:
1. Implement `AuthController` with `register`, `login`, `logout`. Validate input, hash the password, and return `$user->createToken('mobile')->plainTextToken`.
2. Return the same error shape for a wrong password as for an unknown email, so accounts cannot be probed.
3. Fill `UserResource` (`id`, `handle`, `bio`; never the email in public responses).
4. Register the routes in `routes/api.php`. Put protected ones in a `Route::middleware('auth:sanctum')` group.
5. Throttle the auth routes: `->middleware('throttle:10,1')`.

**Done when:** `AuthTest` covers register, login, bad password (422 or 401), logout, and `/api/me` with and without a token.

---

## Part 4. Reading posts

Endpoints (public, no token needed):

```
GET /api/posts?filter=open|solved|all&q=esp32&components[]=ESP32&page=1
GET /api/posts/{id}
```

Steps:
1. `PostResource` should match what the app already uses: `id`, `title`, `body`, `author` (handle), `created_at` (ISO string; the app will format "2 hours ago" itself), `votes` (sum of vote values), `solved` (`accepted_answer_id !== null`), `tags` (names), `components` (names), `answers_count`. Add `answers` only on the single-post response.
2. `AnswerResource`: `id`, `author`, `created_at`, `body`, `votes`.
3. In `PostController@index`:
   - Eager load `author`, `tags`, `components` and use `withCount('answers')` and `withSum('votes', 'value')` to avoid N+1 queries.
   - `filter`: `solved` means `whereNotNull('accepted_answer_id')`, `open` the opposite, `all` no filter. Default `open`.
   - `q`: match title, tag name or component name with `LIKE`.
   - `components[]`: the post must have **all** of them (one `whereHas` per name).
   - Order newest first and `paginate(20)`.
4. Remove the generated `store`, `update`, `destroy` stubs for now, or leave them for part 5.

**Done when:** `PostTest` seeds a few posts and checks the filter, the search and the component filter, and that the list does not run one query per post.

---

## Part 5. Writing posts and answers

```
POST  /api/posts                        (auth) { title, body, tags[] } -> 201 post
DELETE /api/posts/{id}                  (auth, owner only)
POST  /api/posts/{id}/answers           (auth) { body } -> 201 answer
POST  /api/posts/{id}/accept/{answer}   (auth, post owner only) -> post
```

Steps:
1. `StorePostRequest`: title 5 to 150 characters, body 10 to 10000, tags max 5 items, each lowercase, 2 to 30 characters.
2. `PostController@store`: create the post for the current user, `firstOrCreate` each tag, attach them. Components are added by the job in part 7.
3. `PostPolicy`: only the author may delete, and only the post's author may accept an answer. The answer must belong to that post.
4. `StoreAnswerRequest` (body 2 to 10000) and `AnswerController@store`.
5. Throttle the write routes, for example `throttle:30,1`.

**Done when:** `PostTest` and `AnswerTest` check creating, validation errors, 401 without a token, 403 for the wrong user, and accepting an answer flips `solved` to true.

---

## Part 6. Votes

```
POST /api/posts/{id}/vote      (auth) { value: 1 | -1 | 0 }
POST /api/answers/{id}/vote    (auth) { value: 1 | -1 | 0 }
```

1. `VoteRequest`: `value` must be one of 1, -1, 0.
2. `VoteController`: `updateOrCreate` on (`user_id`, votable) so a user has one vote per item. Value 0 deletes the vote. Block voting on your own post or answer.
3. Return the new total so the app can update the counter immediately.

**Done when:** `VoteTest` checks that voting twice does not double count, that changing a vote works, that value 0 removes it, and that self-voting is rejected.

---

## Part 7. Component extraction

This replaces the keyword matcher in the app. It is a plain dictionary match at first, so it costs nothing.

1. `app/Services/ComponentExtractor.php`: add `extract(string $text): Collection`.
   - Load all components once (cache them with `Cache::remember`, clear the cache in the seeder and when components change).
   - Lowercase the text. For each component, check its name and every alias as a whole word (use a regex with `\b`, and escape the name with `preg_quote`).
   - Return the matching `Component` models.
   - Later you can add fuzzy matching with `levenshtein()` for typos.
2. `ExtractComponentsJob(Post $post)`: run the extractor on `title . ' ' . body` and `$post->components()->sync($ids)`.
3. Dispatch the job from `PostController@store` after the post is created.
4. Write `tests/Unit/ComponentExtractorTest.php` first: "ESP32 and a dht22" finds both, an alias works, "ESP3" does not match.

**Done when:** the unit test passes, and creating a post through the API with "ESP32" in the body, with `queue:work` running, attaches that component.

---

## Part 8. Components and "My parts"

```
GET /api/components                  -> [{ id, name }]  (feeds the Explore chips)
GET /api/me/components               (auth)
PUT /api/me/components               (auth) { component_ids: [...] } -> sync
```

1. `ComponentResource` returns `id` and `name`.
2. `ComponentController@index` returns all components ordered by name. Cache the result.
3. `MeController@components` and `updateComponents` use `$user->components()->sync(...)`. Validate that every id exists.

**Done when:** the three calls work and the ids you do not own are rejected.

---

## Part 9. Scan suggestions

The phone's on-device model detects the parts. The backend only suggests projects.

```
POST /api/scan   { components: ["ESP32", "DHT22"] } -> { detected: [...], projects: [...] }
```

1. `ScanRequest`: `components` required, array 1 to 20 items, each string up to 50 characters.
2. `ScanController`: map the names to known components (use the extractor's alias matching so "esp-32" works), then query posts that have at least one of them. Order by the number of matching components, then by votes. Limit to 20.
3. Return the matched component names as `detected` and the posts as `projects` (use `PostResource`).
4. Throttle it.

**Done when:** `ScanTest` checks that a post matching two parts ranks above a post matching one, and unknown names are ignored.

---

## Part 10. Post images and storage

Photos for scans are never stored. This part is only for images attached to posts.

1. `php artisan make:model PostImage -m`: columns `post_id`, `path`, `width`, `height`.
2. Endpoint `POST /api/posts/{id}/images` (auth, post owner only), with multipart `image`.
3. Validate: `image`, `mimes:jpg,jpeg,png,webp`, `max:512` (KB), and a maximum of 4 images per post. The app compresses to about 150 KB before upload, and the server limit is the safety net.
4. Store with `Storage::disk(config('filesystems.default'))->putFile('posts', $file)`. Return a URL with `Storage::url($path)`.
5. Development uses the `local` disk (`php artisan storage:link`). Production sets `FILESYSTEM_DISK=s3` and the R2 variables from `.env.example`, with no code changes.
6. Delete the stored files when the post is deleted.

**Done when:** an upload works on the `local` disk, a file over the size limit is rejected, and `Storage::fake()` is used in the test.

---

## Part 11. Hardening

1. Pagination and `throttle` on every route, tighter on writes.
2. CORS: `config/cors.php`, allow only your app and web origins in production.
3. Errors: the API already returns JSON on `/api/*` (`bootstrap/app.php`). Confirm a 404 and a validation error both give JSON.
4. Never return emails or tokens in resources other than the login response.
5. `APP_DEBUG=false` and a real `APP_KEY` in production.
6. Run `composer audit` after updating PHP and fix what it reports.
7. Add an index on `votes (votable_type, votable_id)` if you see slow queries.

**Done when:** a quick pass with `php artisan route:list` shows every write route behind `auth:sanctum` and a throttle.

---

## Part 12. Connect the app

In `zeno/`:
1. Add `EXPO_PUBLIC_API_URL`. Android emulator reaches your computer at `http://10.0.2.2:8000/api`; a real phone needs your computer's LAN IP.
2. `npx expo install @tanstack/react-query`, then replace `PostsProvider` in `src/data/posts.tsx` with query hooks that call the API: `usePosts(filter, q, components)`, `usePost(id)`, `useCreatePost`, `useCreateAnswer`, `useVote`.
3. Store the token with `expo-secure-store` and add a login/register screen.
4. Format `created_at` as "2 hours ago" in the app.
5. Delete the sample data and the keyword matcher from the app. Keep `src/components/*` as they are.

**Done when:** posting from the phone shows up in `GET /api/posts`.

---

## Part 13. Deploy for ($0 plus a domain)

1. Add a `Dockerfile` (PHP 8.4 CLI/FPM with `pdo_sqlite`) and a `compose.yaml` with three services from the same image: web, `queue:work`, and a scheduler (`schedule:work`).
2. Put the SQLite file and the `storage/` folder on a mounted volume.
3. Run it on a home server (Raspberry Pi or old PC) behind a Cloudflare Tunnel. A stable tunnel needs a domain.
4. Backups: a nightly command that copies `database/database.sqlite` (use `sqlite3 .backup`, not a plain copy while it is in use) to an external drive or a free bucket.
5. Set `APP_ENV=production`, `APP_DEBUG=false`, `php artisan config:cache`, `route:cache`.

**Done when:** the app on your phone works over the tunnel URL and a restore from a backup succeeds on a second machine.

---

## Part 14. Collecting training photos

The app lets a user opt in to send a photo with the parts they ticked (`zeno/src/ml/training-samples.ts`). This part receives them. Do it after parts 3 (auth) and 10 (storage). Background and rules are in `../ml/README.md`.

```
POST   /api/training-samples      (auth) multipart: image, parts[]  -> 201
GET    /api/me/training-samples   (auth)                            -> the user's own samples
DELETE /api/training-samples/{id} (auth, owner only)                -> 204
```

1. Migration: `user_id` FK (cascade on delete), `path` string, `parts` json, `reviewed` boolean default false, timestamps. Cast `parts` to `array` in the model.
2. `StoreTrainingSampleRequest`: `image` must be an image (`jpg,jpeg,png,webp`), max 1024 KB. `parts` is an array of 1 to 10 items, and each must exist in `components.name` (`Rule::exists('components', 'name')`).
3. `TrainingSampleController@store`: save the file on a **private** disk, never `public`. Add a `private` disk in `config/filesystems.php` rooted at `storage/app/private`, so these files are never served by URL. Store the path and the parts.
4. Limit abuse: `throttle:20,60` (20 per hour) and a cap of, say, 200 samples per user.
5. `destroy` deletes the file and the row. `ComponentExtractor` is not involved here.
6. `php artisan samples:export {--reviewed}`: copy the images to `storage/app/dataset/images/<id>.jpg` and write `labels.csv` with `id,parts` (parts joined with `|`). Only export `reviewed = true` rows by default. Reviewing means you look at the photo and mark it good or delete it. A simple way to start is `php artisan tinker` and `TrainingSample::find(...)->update(['reviewed' => true])`; build a small admin page later if there are many.
7. Add `ml/classes.txt` consistency: the export should fail if a sample contains a part that is not in `components`.

**Done when:** `TrainingSampleTest` checks an upload succeeds and stores a private file, an unknown part name is rejected (422), an oversized file is rejected, a user cannot delete another user's sample (403), and the export command writes a matching `labels.csv`. Then set `EXPO_PUBLIC_API_URL` in the app and send a photo from the Scan screen.
