# Historical case sources

Only derived facts and sample prompts are bundled. Public documents are linked to their issuers. These are historical fixtures for testing software, not current instructions for a bidder. Local times are IST.

## ESIC · 2025_ESIC_890256_1

[ESIC notice and attached procurement schedule, 23 December 2025](https://mcnaroda.esic.gov.in/attachments/tenderfile/Corrigendum_for_Tender_ID_No_2025_ESIC_890256_1_1766743856.pdf#page=1)

| Source ID | Location and interpretation |
|---|---|
| `esic_correction` | Page 1 corrects the physical deposit submission to 6 January 2026 at 17:00. The previous 7 January value is reconstructed from the notice's description of the original mistake and the opening date. |
| `esic_schedule` | The attachment's before and after schedules show online submission on 6 January at 17:00 and opening on 7 January at 17:00. These two records stay fixed. |

The incorrect simulated register intentionally leaves the deposit tied to the opening. The correction does not establish that any real AI system did so.

## Ministry of Heavy Industries · 2026_DFIN_910329_1

[July notice](https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf#page=1) · [October addendum](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1) · [Government procurement portal](https://eprocure.gov.in/eprocure/app)

| Source ID | Location and interpretation |
|---|---|
| `mhi_notice` | Initial notice dated 15 July 2026, important dates table. Bid due 13 October at 16:00. Technical opening 14 October at 16:30. |
| `mhi_addendum` | Addendum 1 dated 13 October 2026, clause 1.3 rows 5 and 6. Revised dates 10 and 11 November. Use the original times, consistent with the portal correction for this tender ID. Crossed-out dates are superseded. |
| `team_review` | A fictional team rule schedules a review seven calendar days before submission at the same time. It moves from 6 October to 3 November 2026 at 16:00. This is an internal exercise, not a government requirement. |

## Reproducibility

For a real run, record the retrieval date, source version, exact page or clause and file digest privately. If an issuer changes or removes a document, mark the source unavailable and preserve uncertainty. Record a new case revision after reviewing any changed facts. The controlled PDF examples in the visual set have no connection to the issuers.
