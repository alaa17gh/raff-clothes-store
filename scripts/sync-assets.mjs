// يكرّر صور المنتجات من المتجر إلى لوحة الإدارة (موقعان منفصلان، كلٌّ يخدم صوره).
import { cpSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, dirname } from 'node:path'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
mkdirSync(join(root, 'apps/admin/public'), { recursive: true })
cpSync(join(root, 'apps/web/public/products'), join(root, 'apps/admin/public/products'), { recursive: true })
