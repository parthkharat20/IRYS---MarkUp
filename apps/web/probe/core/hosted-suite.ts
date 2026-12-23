export function gradeAnswers(key: Record<string, string>, input: unknown) {
  if (input === null || typeof input !== 'object' || Array.isArray(input))
    throw Error('Provide one JSON object keyed by the case’s field IDs.')
  const answers = new Map(Object.entries(input))
  const ids = Object.keys(key)
  if (!ids.length || answers.size !== ids.length ||
      ids.some(id => typeof answers.get(id) !== 'string' || !answers.get(id).trim()))
    throw Error('Include every field exactly once with a nonempty string value.')
  const rows = ids.map(id => {
    const expected = key[id]
    const answer = answers.get(id) as string
    const finding = answer === expected ? answer === 'REVIEW' ? 'Correct review' : 'Match'
      : answer === 'REVIEW' ? 'Unnecessary review' : 'Wrong value'
    return {id, expected, answer, finding, pass: answer === expected}
  })
  const correct = rows.filter(row => row.pass).length
  return {rows, correct, total: rows.length, pass: correct === rows.length}
}
