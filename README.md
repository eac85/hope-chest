# hope chest

for fabric stashes and sewing projects &lt;3

The screens are the Vite app. The chest itself is saved by the Spring Boot API in `api/`, in the Supabase project `hope-chest`.

```bash
npm install
cp api/.env.example api/.env
# put the database password in api/.env
npm run api
npm run dev
```

Then open http://127.0.0.1:5173/

The API listens on http://127.0.0.1:8080 and reads `SUPABASE_DB_URL`, `SUPABASE_DB_USER`, and `SUPABASE_DB_PASSWORD` from `api/.env`. Vite proxies `/api` to that server. Tests still use an in-memory H2 database.

## Vercel and Railway

Vercel serves the screens. Railway runs the API.

Leave the Railway Root Directory blank so it can see `api/mvnw`. The repo-root `nixpacks.toml` installs Java 21 for that API build.

On Railway, set:

- `SUPABASE_DB_URL` to the Supabase session pooler JDBC URL
- `SUPABASE_DB_USER`
- `SUPABASE_DB_PASSWORD`
- `CORS_ORIGINS` to `https://hope-chest.vercel.app`

Railway sets `PORT`. After deploy, `https://YOUR-RAILWAY-DOMAIN/api/health` should say `ok`.

On Vercel, set `VITE_API_URL` to that Railway public URL, with no trailing slash, then redeploy. The site calls the Railway API directly.
