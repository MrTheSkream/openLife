import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { config } from './config.ts'

// Passwords and keys of other services are unreadable in the database and in its backups: the key is a file of its own.
let key: Buffer | null = null
function theKey(): Buffer {
  if (key) return key
  const file = join(config.dataDir, 'platform.key')
  try { mkdirSync(config.dataDir, { recursive: true, mode: 0o700 }); writeFileSync(file, randomBytes(32).toString('base64'), { mode: 0o600, flag: 'wx' }) } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e }
  return key = createHash('sha256').update('openlife/platform\0').update(readFileSync(file)).digest()
}
/** `where` ties the sealed text to its row: moved to another account or service it no longer opens. */
export function seal(where: string, value: unknown): string {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', theKey(), iv).setAAD(Buffer.from(where)), d = Buffer.concat([c.update(JSON.stringify(value), 'utf8'), c.final()])
  return ['v1', iv.toString('base64url'), c.getAuthTag().toString('base64url'), d.toString('base64url')].join('.')
}
/** Null when it cannot be opened, for example after a restore without the key file. */
export function unseal<T>(where: string, sealed: string): T | null {
  try {
    const [v, iv, tag, d] = sealed.split('.'); if (v !== 'v1') return null
    const c = createDecipheriv('aes-256-gcm', theKey(), Buffer.from(iv!, 'base64url'), { authTagLength: 16 }).setAAD(Buffer.from(where)).setAuthTag(Buffer.from(tag!, 'base64url'))
    return JSON.parse(Buffer.concat([c.update(Buffer.from(d!, 'base64url')), c.final()]).toString('utf8'))
  } catch { return null }
}
