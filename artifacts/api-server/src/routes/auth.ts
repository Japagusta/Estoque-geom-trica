import { Router } from "express";
import { randomUUID } from "crypto";

const router = Router();

const ADMIN_USER = "admin";
const ADMIN_PASS = "teste123";

const sessions = new Map<string, { username: string; createdAt: Date }>();

const SESSION_COOKIE = "geo_session";
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

router.post("/auth/login", (req, res) => {
  const { username, password } = req.body ?? {};

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    username.trim().toLowerCase() !== ADMIN_USER ||
    password !== ADMIN_PASS
  ) {
    res.status(401).json({ error: "Usuário ou senha inválidos" });
    return;
  }

  const token = randomUUID();
  sessions.set(token, { username: ADMIN_USER, createdAt: new Date() });

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
  });

  res.json({ success: true, username: ADMIN_USER });
});

router.get("/auth/me", (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token || !sessions.has(token)) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const session = sessions.get(token)!;
  res.json({ authenticated: true, username: session.username });
});

router.post("/auth/logout", (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    sessions.delete(token);
  }
  res.clearCookie(SESSION_COOKIE);
  res.json({ status: "ok" });
});

export function requireAuth(req: any, res: any, next: any) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token || !sessions.has(token)) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  next();
}

export default router;
