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
  /** Lets the AI address point inside the local network, for Ollama or a model at home. */
  aiLocal: env.AI_LOCAL_NETWORK === 'true',
  hevyUrl: env.HEVY_URL ?? 'https://api.hevyapp.com',
  /** Hosts on the private network that webhooks and backups may reach, for example "nas.lan, 192.168.1.10:5006", or * for all. */
  privateHosts: (env.ALLOW_PRIVATE_HOSTS ?? '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
  stravaUrl: (env.STRAVA_URL ?? 'https://www.strava.com').replace(/\/+$/, ''),
  /** Sign-in with the identity provider of a company or a home server; off without an issuer and a client. */
  oidc: env.OIDC_ISSUER && env.OIDC_CLIENT_ID ? {
    issuer: env.OIDC_ISSUER.trim(), clientId: env.OIDC_CLIENT_ID.trim(), clientSecret: env.OIDC_CLIENT_SECRET?.trim() || null, name: env.OIDC_NAME?.trim() || 'SSO', scopes: env.OIDC_SCOPES?.trim() || 'openid profile',
    groups: (env.OIDC_GROUPS ?? '').split(',').map(s => s.trim()).filter(Boolean), groupsClaim: env.OIDC_GROUPS_CLAIM?.trim() || 'groups', signup: env.OIDC_SIGNUP === 'on',
  } : null,
}
export type Config = typeof config
