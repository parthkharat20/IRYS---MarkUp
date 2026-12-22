import fs from 'node:fs/promises'
import Ajv2020 from 'ajv/dist/2020.js'
import standaloneCode from 'ajv/dist/standalone/index.js'
import { compile } from 'json-schema-to-typescript'

const out = new URL('../probe/generated/', import.meta.url)
await fs.mkdir(out, { recursive: true })
for (const name of ['assertion', 'observation', 'result']) {
  const schema = JSON.parse(
    await fs.readFile(new URL(`../../../contracts/field/` + name + '.schema.json', import.meta.url)),
  )
  const ajv = new Ajv2020({ code: { source: true, esm: true }, strict: true, ownProperties: true })
  const source = standaloneCode(ajv, ajv.compile(schema))
    .replaceAll('require("ajv/dist/runtime/ucs2length").default', 'lengthOf')
    .replaceAll('require("ajv/dist/runtime/equal").default', 'equal')
  if (/\brequire\(/.test(source)) throw Error('Unexpected generated validator import')
  const imports =
    "import eq from 'ajv/dist/runtime/equal.js'\nconst equal = eq.default ?? eq\nconst lengthOf = text => Array.from(text).length\n"
  await fs.writeFile(new URL(name + '.js', out), imports + source)
  const types = await compile(schema, schema.title, { additionalProperties: false, maxItems: -1 })
  await fs.writeFile(
    new URL(name + '.d.ts', out),
    types + `\nexport default function validate(input: unknown): input is ` + schema.title + '\n',
  )
}
