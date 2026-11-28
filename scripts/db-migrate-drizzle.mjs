#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { assertDatabaseTargetsConfirmed } from './lib/db-target-safety.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const { loadEnvConfig } = require('@next/env')
loadEnvConfig(root)
assertDatabaseTargetsConfirmed()
const command = process.platform === 'win32' ? 'node_modules/.bin/drizzle-kit.cmd' : 'node_modules/.bin/drizzle-kit'
const child = spawn(command, ['migrate'], { cwd: root, env: process.env, stdio: 'inherit' })
child.once('error', (error) => { console.error('Unable to start Drizzle migrations:', error); process.exitCode = 1 })
child.once('close', (code) => { process.exitCode = code ?? 1 })
