// Preserve the schema-derived public types instead of inferred validator internals.
import { copyFile } from 'node:fs/promises'
for (const name of ['assertion', 'observation', 'result', 'trace']) {
  const path = 'generated/' + name + '.d.ts'
  await copyFile('probe/' + path, 'probe/build/' + path)
}
