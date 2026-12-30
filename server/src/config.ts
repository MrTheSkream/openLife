import { resolve } from 'node:path'
const env = process.env
const url = (env.PUBLIC_URL ?? 'http://localhost:7012').replace(/\/+$/, '')
export const config = {
  port: Number(env.PORT ?? 7012), host: env.HOST ?? '127.0.0.1', publicUrl: url, https: url.startsWith('https://'),
  dataDir: resolve(env.DATA_DIR ?? 'data'), webDir: resolve(env.WEB_DIR ?? 'web/dist'),
  /** closed: nobody; invite: with a code; open: anyone. The very first account needs the setup code from the log. */
  registration: (['closed', 'invite', 'open'].includes(env.REGISTRATION ?? '') ? env.REGISTRATION : 'invite') as 'closed' | 'invite' | 'open',
  trustProxy: env.TRUST_PROXY === 'true', sessionDays: Number(env.SESSION_DAYS ?? 180),
  offUserAgent: env.OFF_USER_AGENT ?? 'openLife/0.1 (self-hosted)', offline: env.FOOD_LOOKUP === 'off',
}
export type Config = typeof config
