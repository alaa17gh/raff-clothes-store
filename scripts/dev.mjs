// يشغّل الخادم + المتجر + لوحة الإدارة معاً (3 عمليات).
import { spawn } from 'node:child_process'
const run = (name, args) => {
  const p = spawn('pnpm', args, { stdio: 'inherit', shell: true })
  p.on('exit', (c) => { if (c) console.error(`${name} stopped (${c})`) })
  return p
}
const procs = [run('api', ['dev:api']), run('web', ['dev:web']), run('admin', ['dev:admin'])]
const stop = () => procs.forEach((p) => p.kill())
process.on('SIGINT', stop); process.on('SIGTERM', stop)
console.log('\n  المتجر:   http://localhost:5173\n  الإدارة:  http://localhost:5174\n  الخادم:   http://localhost:5180\n')
