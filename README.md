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
