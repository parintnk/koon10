import 'dotenv/config'
import type { APIRequestContext } from '@playwright/test'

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
  const init = await (await request.get('/api/users/init')).json()
  if (!init.initialized) await ok(await request.post('/api/users/first-register', { data: { email, password } }), 'first-register')
  await ok(await request.post('/api/users/login', { data: { email, password } }), 'admin login')
}

/** Creates (or reuses) an editor through the admin session on `adminRequest`, then logs `request` in as it. */
export async function editorSession(adminRequest: APIRequestContext, request: APIRequestContext) {
  const email = 'e2e-editor@k10.test'
  const password = 'e2e-editor-pw-' + creds().password.length
  const found = await (await adminRequest.get(`/api/users?where[email][equals]=${encodeURIComponent(email)}`)).json()
  if (!found.docs?.length)
    await ok(await adminRequest.post('/api/users', { data: { email, password, role: 'editor' } }), 'create editor')
  await ok(await request.post('/api/users/login', { data: { email, password } }), 'editor login')
}
