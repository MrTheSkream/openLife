import { defineConfig } from 'vitest/config'
// Password hashing is slow on purpose: give a busy machine time.
export default defineConfig({ test: { testTimeout: 30000 } })
