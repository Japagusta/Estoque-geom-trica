---
name: Vite proxy + cookie auth
description: How to make cookie-based auth work in a Vite frontend calling a separate Express backend
---

**Rule:** For cookie-based session auth to work in a Vite dev server hitting a separate Express API:

1. Add a Vite proxy in `vite.config.ts` so `/api` requests go to the API server port (not the Vite port):
```ts
server: {
  proxy: {
    "/api": { target: "http://localhost:8080", changeOrigin: true, secure: false }
  }
}
```

2. The generated `customFetch` must include `credentials: "include"` so cookies are sent:
```ts
const response = await fetch(input, { ...init, method, headers, credentials: "include" });
```

3. The Express API needs `cookie-parser` middleware AND `cors({ origin: true, credentials: true })`:
```ts
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
```

**Why:** Without the Vite proxy, `/api/` requests hit the Vite server (not the API), so they 404. Without `credentials: "include"`, cookies aren't sent cross-origin. Without `cookie-parser`, `req.cookies` is always undefined.
