// tsc writes Vue reactivity types (`import("vue").Ref` / `ComputedRef`) into
// the React declarations. The React build bundles the Vue runtime, so React
// projects do not install Vue; point those imports at a small structural
// stand-in shipped next to the declarations so they stay self-contained.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = path.join(root, 'dist-lib/types-react')

const COMPAT_NAME = 'vue-compat'
const COMPAT_TYPES = new Set(['Ref', 'ComputedRef'])

fs.writeFileSync(
  path.join(dir, `${COMPAT_NAME}.d.ts`),
  `// Structural stand-ins for the Vue reactivity types used by the public API.
// The React build bundles the Vue runtime, so React projects do not install
// Vue and these keep the declarations self-contained.
export interface Ref<T, S = T> {
  value: T
}

export interface ComputedRef<T> {
  readonly value: T
}
`,
)

function* declarations(current) {
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const full = path.join(current, entry.name)
    if (entry.isDirectory()) yield* declarations(full)
    else if (entry.name.endsWith('.d.ts')) yield full
  }
}

for (const file of declarations(dir)) {
  const source = fs.readFileSync(file, 'utf8')
  if (!source.includes('vue')) continue

  const relFile = path.relative(dir, file).split(path.sep).join('/')
  const specifier = path.posix.relative(path.posix.dirname(relFile), COMPAT_NAME)
  const spec = specifier.startsWith('.') ? specifier : `./${specifier}`
  const fixed = source.replaceAll(/(['"])vue\1/g, `"${spec}"`)

  // A new Vue type in the public API means the stand-in above is incomplete.
  for (const [, name] of fixed.matchAll(
    new RegExp(`import\\("${spec.replaceAll('.', '\\.')}"\\)\\.(\\w+)`, 'g'),
  )) {
    if (!COMPAT_TYPES.has(name)) {
      throw new Error(`${relFile}: Vue type "${name}" has no stand-in in ${COMPAT_NAME}.d.ts`)
    }
  }

  if (fixed !== source) fs.writeFileSync(file, fixed)
}
