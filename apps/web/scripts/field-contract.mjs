import fs from 'node:fs/promises'
import Ajv2020 from 'ajv/dist/2020.js'
import standaloneCode from 'ajv/dist/standalone/index.js'
import { compile } from 'json-schema-to-typescript'
import { fileURLToPath } from 'node:url'

const out = new URL('../probe/generated/', import.meta.url)
await fs.mkdir(out, { recursive: true })
const base = new URL('../../../contracts/', import.meta.url)
const fields = ['assertion', 'observation', 'result']
for (const name of [...fields, 'trace']) {
  const folder = name === 'trace' ? base : new URL('field/', base)
  const schema = JSON.parse(
    await fs.readFile(new URL(name + '.schema.json', folder)),
  )
  const ajv = new Ajv2020({ code: { source: true, esm: true }, strict: true, ownProperties: true,
    validateFormats: name !== 'trace', inlineRefs: false })
  if (name === 'trace') {
    for (const path of ['report.schema.json', ...fields.map(f => 'field/' + f + '.schema.json')]) {
      ajv.addSchema(JSON.parse(await fs.readFile(new URL(path, base))), path)
    }
  }
  const source = standaloneCode(ajv, ajv.compile(schema))
    .replaceAll('require("ajv/dist/runtime/ucs2length").default', 'lengthOf')
    .replaceAll('require("ajv/dist/runtime/equal").default', 'equal')
  if (/\brequire\(/.test(source)) throw Error('Unexpected generated validator import')
  const imports =
    "import eq from 'ajv/dist/runtime/equal.js'\nconst equal = eq.default ?? eq\nconst lengthOf = text => Array.from(text).length\n"
  await fs.writeFile(new URL(name + '.js', out), imports + source)
  const types = await compile(schema, schema.title, {
    cwd: fileURLToPath(folder), additionalProperties: false, maxItems: -1,
  })
  await fs.writeFile(
    new URL(name + '.d.ts', out),
    types + `\nexport default function validate(input: unknown): input is ` + schema.title + '\n',
  )
}
