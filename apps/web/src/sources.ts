const esic = 'https://mcnaroda.esic.gov.in/attachments/tenderfile/Corrigendum_for_Tender_ID_No_2025_ESIC_890256_1_1766743856.pdf#page=1'
const registry: Record<string, { label: string; location: string; url?: string }> = {
  'esic/1/esic_correction': { label: 'ESIC corrigendum', location: 'Page 1 · Physical deposit submission', url: esic },
  'esic/1/esic_schedule': { label: 'ESIC procurement schedule', location: 'Attachment · Before and after schedules', url: esic },
  'mhi/1/mhi_addendum': {
    label: 'MHI addendum 1', location: 'Clause 1.3 · Rows 5 and 6',
    url: 'https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1',
  },
  'mhi/1/team_review': { label: 'Fictional team rule', location: 'Review occurs seven calendar days before submission.' },
}
export const sourceFor = (caseId: string, revision: number, sourceId: string) =>
  registry[`${caseId}/${revision}/${sourceId}`]
