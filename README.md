# hope chest

for fabric stashes and sewing projects &lt;3

The screens are the Vite app. The chest itself is saved by the Spring Boot API in `api/`.

```bash
npm install
npm run api
npm run dev
```

Then open http://127.0.0.1:5173/

The API listens on http://127.0.0.1:8080 and stores the chest in `api/data/`. Vite proxies `/api` to that server.
