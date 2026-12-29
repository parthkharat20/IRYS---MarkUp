type Medium = 'pdf' | 'url' | 'pages'
type Capture = {medium: Medium; tool: string; context: string; display?: string; matter?: boolean}
type Run = {artifact: string; tool: string; delivery: string; case: string}

// Presentation metadata only. Never infer delivery from who recorded a result.
export const captures: Record<string, Capture> = {
  'hosted-matter-mhi-amended-quick.json': {medium:'pdf', tool:'Irys Quick', context:'Fresh Matter · JSON prompt', matter:true},
  'hosted-matter-mhi-amended-thorough.json': {medium:'pdf', tool:'Irys Thorough', context:'Fresh Matter · JSON prompt', matter:true},
  'hosted-matter-barc-quick.json': {medium:'pdf', tool:'Irys Quick', context:'Fresh Matter · JSON prompt', matter:true},
  'hosted-matter-barc-thorough.json': {medium:'pdf', tool:'Irys Thorough', context:'Fresh Matter · JSON prompt', matter:true},
  'hosted-attachments-mhi.json': {medium:'pdf', tool:'Irys Quick', context:'Fresh chat · citation prompt'},
  'hosted-sequence-mhi.json': {medium:'pdf', tool:'Irys Quick', context:'Sequential chat · citation prompt'},
  'hosted-same-prompt-quick.json': {medium:'pdf', tool:'Irys Quick', context:'Fresh chat · JSON prompt'},
  'hosted-url-irys-thorough.json': {medium:'url', tool:'Irys Deep/Research', display:'Irys Thorough', context:'Fresh chat · JSON prompt'},
  'hosted-url-chatgpt.json': {medium:'url', tool:'ChatGPT', context:'Fresh chat · JSON prompt'},
  'hosted-url-claude.json': {medium:'url', tool:'Claude', context:'Fresh chat · JSON prompt'},
  'hosted-url-gemini.json': {medium:'url', tool:'Gemini', context:'Fresh chat · JSON prompt'},
  'stream-sol.json': {medium:'pages', tool:'gpt-6.2-sol', context:'Local board · two matters'},
  'stream-terra.json': {medium:'pages', tool:'gpt-6.1-terra', context:'Local board · two matters'},
}

export function groupRuns<T extends Run>(rows: T[], metadata: Record<string, Capture>) {
  const groups: Record<Medium, T[]> = {pdf: [], url: [], pages: []}
  const seen = new Set<string>()
  for (const row of rows) {
    const info = metadata[row.artifact]
    if (!Object.hasOwn(metadata, row.artifact)) throw Error('Unregistered capture')
    if (row.tool !== info.tool) throw Error('Mismatched tool for capture')
    if ((row.delivery === 'url') !== (info.medium === 'url')) throw Error('Mismatched delivery')
    const id = JSON.stringify([row.artifact, row.delivery, row.case])
    if (seen.has(id)) throw Error('Duplicate scoreboard observation')
    seen.add(id)
    groups[info.medium].push(row)
  }
  return groups
}
