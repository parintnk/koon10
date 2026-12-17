import 'dotenv/config'
import { mkdirSync, rmdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { APIRequestContext } from '@playwright/test'

// Payload keeps a user's sessions in one array: two workers logging in as the same user at once can drop a
// session (later requests then get 403). Logins therefore take turns across workers through a lock directory.
const LOCK = join(tmpdir(), 'k10-e2e-login.lock')
const STALE_MS = 60_000
async function oneAtATime<T>(f: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try { mkdirSync(LOCK); break } catch {
      // a crashed worker's lock is taken over only once it is clearly stale (a login takes well under a second)
      try { if (Date.now() - statSync(LOCK).mtimeMs > STALE_MS) { rmdirSync(LOCK); continue } } catch { continue }
      if (i > 2400) throw new Error('e2e login lock: still held after 2 minutes')
      await new Promise((r) => setTimeout(r, 50))
    }
  }
  try { return await f() } finally { rmdirSync(LOCK) }
}

const creds = () => {
  const email = process.env.LOCAL_ADMIN_EMAIL
  const password = process.env.LOCAL_ADMIN_PASSWORD
  if (!email || !password) throw new Error('LOCAL_ADMIN_EMAIL / LOCAL_ADMIN_PASSWORD missing from .env')
  return { email, password }
}

async function ok(res: Awaited<ReturnType<APIRequestContext['get']>>, what: string) {
  if (!res.ok()) throw new Error(`${what}: ${res.status()} ${await res.text()}`)
  return res
}

/** Logs `request` in as the local admin (registering it as the first user on an empty DB). Cookies stay on the context. */
export async function adminSession(request: APIRequestContext) {
  const { email, password } = creds()
  await oneAtATime(async () => {
    // read inside the lock: two workers on an empty DB must not both register the first user
    const init = await (await request.get('/api/users/init')).json()
    if (!init.initialized) await ok(await request.post('/api/users/first-register', { data: { email, password } }), 'first-register')
    await ok(await request.post('/api/users/login', { data: { email, password } }), 'admin login')
  })
}

/** Creates (or reuses) an editor through the admin session on `adminRequest`, then logs `request` in as it. */
export async function editorSession(adminRequest: APIRequestContext, request: APIRequestContext) {
  const email = 'e2e-editor@k10.test'
  const password = 'e2e-editor-pw-' + creds().password.length
  const found = await (await adminRequest.get(`/api/users?where[email][equals]=${encodeURIComponent(email)}`)).json()
  if (!found.docs?.length)
    await ok(await adminRequest.post('/api/users', { data: { email, password, role: 'editor' } }), 'create editor')
  await oneAtATime(async () => ok(await request.post('/api/users/login', { data: { email, password } }), 'editor login'))
}
