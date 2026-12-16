/** Refuse to start production with a missing, default or short PAYLOAD_SECRET (it signs sessions and hashes lead IPs). */
export function assertSecret(secret: string | undefined, env = process.env.NODE_ENV) {
  if (env === 'production' && (!secret || secret === 'change-me' || secret.length < 32))
    throw new Error('PAYLOAD_SECRET must be at least 32 random characters in production')
}
