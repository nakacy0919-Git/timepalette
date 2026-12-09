# TimePalette photo quiz production progress — 2026-12-09

Production baseline: `5880e3e7105be0fc9dd1c9bf3b757dba5e755025`.
The baseline release admitted 533 world questions, plus 206 separately built Japan questions (739 total). The Japan build independently reported 46 prefectures and 72 files. It can vary with Commons availability.

## Wave 10

- Added 15 individually written Japanese/English questions from 14 new Commons photos.
- World bank: 548 questions across 197 countries and regions (13.70% of 4,000). The local release build included 206 inherited Japan questions for 754 total (18.85%). The wave supplies no new Japan questions.
- Grades in world bank: elementary 81, middle 258, high 209. With the local Japan build: elementary 154, middle 331, high 269.
- Domains in world bank: place 381, time 50, language 23, life/culture 73, Japan connection 8, objective comparison/reasoning 13. With the local Japan build: japanConnection 26, language 29, lifeCulture 193, place 436, thinkConnect 13, time 57.
- Five photo candidates were withheld: three did not pass the selected license/attribution check, and two cover the Mauritius museum grounds or an exhibit rather than the historic immigration depot in the planned questions. No new questions rely on previously registered photos. The new Chongoni photo serves two distinct questions.
- AIA candidates used: 0; inherited candidate pool of 1,948 remains excluded. The bank still has 233 authored rows outside the strict photo gate.
- Exact IDs and prompts are in `src/data/world-games/originalQuizImageQuestions.json` (prefix `tp-original-image-v10-`). Photo locations, credits, licenses, source URLs and hashes are in `src/data/world-games/originalQuizPhotoWave10.json`.

## Verification and remaining work

Photo files were decoded and visually checked as contact sheets. The release build and shared photo checks passed. The full suite still has failing tests; several reproduce at the baseline commit. World Journey lacks a verified runtime recovery path for photo errors in multiplayer. Confirm those paths and the full suite before promoting this branch to production.

Prioritize countries/regions still at one world item, including Somalia, Eritrea, Haiti’s Caribbean neighbours, Pacific island countries, and Central Asia. Use the AIA priority titles only when independently verifiable photos and facts support newly authored questions. Prioritize the language, Japan connection, and date/time gaps.

## Country and region counts

These are the local release-build counts, including the inherited Japan set. Country identifiers match the game bank.

| Country code | Questions |
|---|---:|
| AD | 1 |
| AE | 5 |
| AF | 2 |
| AG | 2 |
| AL | 2 |
| AM | 4 |
| AO | 2 |
| AR | 3 |
| AT | 5 |
| AU | 5 |
| AZ | 4 |
| BA | 2 |
| BB | 2 |
| BD | 4 |
| BE | 4 |
| BF | 2 |
| BG | 4 |
| BH | 2 |
| BI | 3 |
| BJ | 2 |
| BN | 3 |
| BO | 7 |
| BR | 2 |
| BS | 1 |
| BT | 2 |
| BW | 3 |
| BY | 3 |
| BZ | 4 |
| CA | 4 |
| CD | 2 |
| CF | 3 |
| CG | 2 |
| CH | 4 |
| CI | 2 |
| CL | 4 |
| CM | 2 |
| CN | 2 |
| CO | 4 |
| CR | 2 |
| CU | 2 |
| CV | 3 |
| CY | 1 |
| CZ | 5 |
| DE | 5 |
| DJ | 3 |
| DK | 4 |
| DM | 2 |
| DO | 2 |
| DZ | 2 |
| EC | 1 |
| EE | 4 |
| EG | 5 |
| EH | 1 |
| ER | 2 |
| ES | 3 |
| ET | 3 |
| FI | 6 |
| FJ | 2 |
| FM | 3 |
| FR | 6 |
| GA | 3 |
| GB | 3 |
| GD | 2 |
| GE | 4 |
| GH | 5 |
| GM | 2 |
| GN | 2 |
| GQ | 3 |
| GR | 5 |
| GT | 3 |
| GW | 3 |
| GY | 2 |
| HN | 2 |
| HR | 5 |
| HT | 2 |
| HU | 7 |
| ID | 6 |
| IE | 4 |
| IL | 1 |
| IN | 3 |
| IQ | 2 |
| IR | 2 |
| IS | 3 |
| IT | 5 |
| JM | 2 |
| JO | 3 |
| JP | 212 |
| KE | 3 |
| KG | 3 |
| KH | 4 |
| KI | 2 |
| KM | 2 |
| KN | 2 |
| KP | 2 |
| KR | 6 |
| KW | 1 |
| KZ | 2 |
| LA | 2 |
| LB | 3 |
| LC | 3 |
| LI | 2 |
| LK | 4 |
| LR | 2 |
| LS | 2 |
| LT | 3 |
| LU | 4 |
| LV | 2 |
| LY | 1 |
| MA | 3 |
| MC | 3 |
| MD | 2 |
| ME | 3 |
| MG | 1 |
| MH | 2 |
| MK | 2 |
| ML | 2 |
| MM | 2 |
| MN | 1 |
| MR | 1 |
| MT | 2 |
| MU | 1 |
| MV | 2 |
| MW | 3 |
| MX | 3 |
| MY | 2 |
| MZ | 2 |
| NA | 4 |
| NE | 2 |
| NG | 2 |
| NI | 1 |
| NL | 3 |
| NO | 4 |
| NP | 4 |
| NR | 2 |
| NZ | 3 |
| OM | 4 |
| PA | 6 |
| PE | 3 |
| PG | 2 |
| PH | 4 |
| PK | 4 |
| PL | 2 |
| PS | 1 |
| PT | 4 |
| PW | 3 |
| PY | 2 |
| QA | 2 |
| RO | 3 |
| RS | 1 |
| RU | 4 |
| RW | 3 |
| SA | 2 |
| SB | 1 |
| SC | 2 |
| SD | 2 |
| SE | 5 |
| SG | 4 |
| SI | 3 |
| SK | 2 |
| SL | 3 |
| SM | 2 |
| SN | 3 |
| SO | 1 |
| SR | 2 |
| SS | 3 |
| ST | 2 |
| SV | 4 |
| SY | 1 |
| SZ | 3 |
| TD | 3 |
| TG | 1 |
| TH | 3 |
| TJ | 2 |
| TL | 1 |
| TM | 3 |
| TN | 3 |
| TO | 4 |
| TR | 3 |
| TT | 2 |
| TV | 2 |
| TW | 5 |
| TZ | 2 |
| UA | 2 |
| UG | 2 |
| US | 2 |
| UY | 2 |
| UZ | 2 |
| VA | 2 |
| VC | 2 |
| VE | 4 |
| VN | 4 |
| VU | 2 |
| WS | 1 |
| YE | 3 |
| ZA | 2 |
| ZM | 2 |
| ZW | 1 |
