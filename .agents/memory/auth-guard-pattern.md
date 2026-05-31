---
name: Auth guard pattern
description: Safe pattern for auth-gated routing in React+wouter to avoid infinite re-render loops
---

**Rule:** Do NOT use `<Redirect>` inside a render function for auth guards in wouter — it causes infinite re-render loops that flood the API with requests.

**Why:** `<Redirect>` triggers location changes, which re-render the guard, which re-checks auth, which triggers the query again (even with `retry: false`, the component remounts can cause refetches).

**Safe pattern:** Use `useState` for auth state + `useEffect` + imperative `navigate()`:

```tsx
const [authState, setAuthState] = useState<"loading"|"authenticated"|"unauthenticated">("loading");
const [location, navigate] = useLocation();
const checkedRef = useRef(false);

useEffect(() => {
  if (checkedRef.current) return;
  checkedRef.current = true;
  checkAuth().then(ok => setAuthState(ok ? "authenticated" : "unauthenticated"));
}, []);

useEffect(() => {
  if (authState === "loading") return;
  if (authState === "unauthenticated" && location !== "/login") navigate("/login", { replace: true });
  if (authState === "authenticated" && location === "/login") navigate("/dashboard", { replace: true });
}, [authState, location]);
```

The `checkedRef` prevents double-checking on StrictMode double-invocation. Pass `{ replace: true }` to avoid history buildup.
