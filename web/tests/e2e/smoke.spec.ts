import { test, expect } from '@playwright/test'

test('admin responds', async ({ request }) => {
  const res = await request.get('/admin')
  expect(res.status()).toBeLessThan(400)
})

test('home responds', async ({ request }) => {
  const res = await request.get('/')
  expect(res.status()).toBe(200)
})
