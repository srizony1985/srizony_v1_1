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
const workflowArgs = process.argv.slice(2)
const optionIndex = workflowArgs.findIndex((arg) => arg === '--confirm-target' || arg.startsWith('--confirm-target='))
const steps = workflowArgs.slice(0, optionIndex < 0 ? workflowArgs.length : optionIndex)
if (!steps.length) throw new Error('Provide at least one npm database workflow step.')
const confirmations = []
for (let index = 2; index < process.argv.length; index += 1) {
  const arg = process.argv[index]
  if (arg === '--confirm-target' && process.argv[index + 1]) confirmations.push(process.argv[++index])
  else if (arg.startsWith('--confirm-target=')) confirmations.push(arg.slice('--confirm-target='.length))
}
for (const step of steps) {
  const child = spawn('npm', ['run', step, ...(confirmations.length ? ['--', ...confirmations.flatMap((target) => ['--confirm-target', target])] : [])], { cwd: root, env: process.env, stdio: 'inherit' })
  await new Promise((resolve, reject) => {
    child.once('error', reject)
    child.once('close', (code) => code === 0 ? resolve() : reject(new Error(`Database workflow step ${step} exited with code ${code}`)))
  })
}
