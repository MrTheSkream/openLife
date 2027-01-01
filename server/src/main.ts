import { accessSync, constants } from 'node:fs'
import { serve } from '@hono/node-server'
import { buildApp } from './app.ts'
import { shortCode } from './auth.ts'
import { config } from './config.ts'
import { openDb } from './db.ts'
import { startCoach } from './ai-coach.ts'
import { pushTo, startPush, vapid } from './push.ts'

// The usual first trouble in Docker, said plainly instead of a stack of errors.
try { accessSync(config.dataDir, constants.W_OK) } catch (e) {
  if ((e as NodeJS.ErrnoException).code === 'EACCES') { console.error(`openLife cannot write in its data folder. On the server, set RUN_AS in .env to the owner of that folder (it runs as ${process.getuid?.()}:${process.getgid?.()} now; "id -u" and "id -g" give yours), then run: docker compose up -d`); process.exit(1) }
}
const db = openDb(config.dataDir)
const empty = (db.prepare('SELECT count(*) n FROM users').get() as { n: number }).n === 0
const setupCode = empty ? process.env.SETUP_CODE || shortCode(10) : undefined
if (empty) console.log(`No account yet. Setup code for the first one: ${setupCode}`)
const { app, store, ai, platform } = buildApp(db, { setupCode, vapid: vapid(db) })
startPush(db, store); platform.start()
startCoach(ai, store, (user, n) => pushTo(db, user, n))
const server = serve({ fetch: app.fetch, port: config.port, hostname: config.host }, () => console.log(`openLife on http://${config.host}:${config.port}`))
const stop = () => { server.close(() => { db.close(); process.exit(0) }); setTimeout(() => process.exit(0), 5000).unref() }
process.on('SIGTERM', stop); process.on('SIGINT', stop)
