import { serve } from '@hono/node-server'
import { buildApp } from './app.ts'
import { shortCode } from './auth.ts'
import { config } from './config.ts'
import { openDb } from './db.ts'
import { startCoach } from './ai-coach.ts'
import { pushTo, startPush, vapid } from './push.ts'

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
