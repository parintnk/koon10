import { describe, expect, it } from 'vitest'
import { assertSecret } from '@/lib/secret'

describe('assertSecret', () => {
  it('rejects weak secrets in production', () => {
    expect(() => assertSecret('change-me', 'production')).toThrow()
    expect(() => assertSecret('short', 'production')).toThrow()
    expect(() => assertSecret(undefined, 'production')).toThrow()
  })
  it('accepts a long secret in production and anything in development', () => {
    expect(() => assertSecret('x'.repeat(32), 'production')).not.toThrow()
    expect(() => assertSecret('change-me', 'development')).not.toThrow()
  })
})
