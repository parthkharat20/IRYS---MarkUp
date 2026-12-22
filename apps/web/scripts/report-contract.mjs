import fs from 'node:fs/promises'
import Ajv2020 from 'ajv/dist/2020.js'
import standaloneCode from 'ajv/dist/standalone/index.js'
import { compile } from 'json-schema-to-typescript'

const schema = JSON.parse(await fs.readFile(new URL('../../../contracts/report.schema.json', import.meta.url), 'utf8'))
const output = new URL('../src/generated/', import.meta.url)
await fs.mkdir(output, { recursive: true })
const ajv = new Ajv2020({ code: { source: true, esm: true }, validateFormats: false })
const validate = ajv.compile(schema)
const compiled = standaloneCode(ajv, validate).replaceAll(
  'require("ajv/dist/runtime/equal").default',
  'equal',
)
if (/\brequire\(/.test(compiled)) throw new Error('Unexpected CommonJS import in generated validator.')
await fs.writeFile(new URL('validate.js', output), `import equal from 'ajv/dist/runtime/equal.js'\n${compiled}`)
await fs.writeFile(new URL('validate.d.ts', output), "import type { ValidateFunction } from 'ajv'\nimport type { Report } from './report'\nexport default validate\ndeclare const validate: ValidateFunction<Report>\n")
await fs.writeFile(new URL('report.ts', output), await compile({ ...schema, title: 'Report' }, 'Report'))
