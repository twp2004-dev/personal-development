import "dotenv/config";
import { expect, type Page } from "@playwright/test";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for E2E cleanup.");
// Playwright can reuse one worker process across spec files, so the pool is created lazily
// and closed through closePool() instead of being ended once at module load.
let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) pool = new Pool({ connectionString });
  return pool;
}

export async function closePool() {
  if (!pool) return;
  const current = pool;
  pool = null;
  await current.end();
}

export const ADMIN = {
  email: process.env.ADMIN_EMAIL ?? "admin@example.com",
  password: process.env.ADMIN_PASSWORD ?? "Admin123456!",
};

export function uniqueSuffix() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export async function loginAs(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.getByRole("button", { name: "登录", exact: true }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

export async function registerUser(page: Page, name: string, email: string, password: string) {
  await page.goto("/register");
  await page.locator("#register-name").fill(name);
  await page.locator("#register-email").fill(email);
  await page.locator("#register-password").fill(password);
  await page.locator("#register-confirm").fill(password);
  await page.getByRole("button", { name: "注册并登录" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/profile"));
}

export async function expectEventually<T>(fn: () => Promise<T | null | undefined>, message: string) {
  let last: T | null | undefined;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    last = await fn();
    if (last) return last;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  expect(last, message).toBeTruthy();
  return last as T;
}

export async function cleanupE2eData() {
  const db = getPool();
  await db.query('DELETE FROM "Comment" WHERE content LIKE $1', ["%E2E-COMMENT-%"]);
  await db.query('DELETE FROM "Post" WHERE title LIKE $1', ["E2E-测试文章-%"]);
  await db.query('DELETE FROM "Project" WHERE title LIKE $1', ["E2E-测试项目-%"]);
  await db.query('DELETE FROM "User" WHERE email LIKE $1', ["%@e2e.example.com"]);
  await db.query('DELETE FROM "Tag" WHERE name = $1 AND NOT EXISTS (SELECT 1 FROM "PostTag" pt WHERE pt.\"tagId\" = "Tag".id)', ["e2e-test"]);
}
