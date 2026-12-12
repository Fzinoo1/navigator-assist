# Navigator Assist: GP practice product case study

11 December 2026 · Fredrick Ilesanmi

## Summary

Navigator Assist is a concept for an AI first-sort that helps GP care navigators clear online consultation requests faster, while a person still confirms every routing decision. Since 1 October 2025, practices in England must keep their online consultation tool open throughout core hours (8am to 6.30pm), and the 2026/27 contract stops them capping the number of requests.

In the modelled base case, a 10,000-patient practice saves about 68 care navigator hours a month, worth roughly £12,600 a year. That compares with a hypothetical price of £1,800 a year. The MVP is designed to test the riskiest assumption first: that an AI pre-sort with human confirmation cuts first-sort time from about 5 minutes to about 2 minutes per request without missing anything urgent.

This is portfolio work by Fredrick Ilesanmi. The concept, research and modelling come from public sources; it is not a live product. Every figure labelled as an assumption needs testing in the MVP.

## Problem and context

Online requests now arrive all day, and someone has to read every one before anything else happens. From 1 October 2025, the GP contract requires practices to keep online consultation tools open for non-urgent appointment requests, medication queries and admin requests throughout core hours ([NHS England](https://www.england.nhs.uk/long-read/online-consultations-frequently-asked-questions/)). For 2026/27, the contract adds that tools must not cap the number of requests ([BMA](https://www.bma.org.uk/pay-and-contracts/contracts/gp-contract/gp-contract-changes-england-202627)).

Demand has roughly doubled. Across England, practices received 135 online submissions per 1,000 patients a month in February 2026, up from 62 in August 2024 ([NHS England Digital data, via the OC dashboard](https://amcunningham.github.io/gp-oc-dashboard/)). Practices received 9.2 million online requests in January ([Pulse](https://www.pulsetoday.co.uk/news/workload/online-requests-to-gp-practices-rises-steeply-with-nine-million-received-in-one-month/)).

Care navigators carry most of the first sort. BMA guidance says not every online request needs a clinician, and describes a 10,000-patient practice where trained navigators sort every request first so clinicians only see those that need a clinical decision ([BMA](https://www.bma.org.uk/advice-and-support/gp-practices/safe-working-and-managing-workload/safe-working-in-general-practice/case-studies-for-safe-working-in-general-practice)). Navigators route requests; they do not make clinical judgements.

The problem to solve: navigators spend minutes reading and routing each request by hand, the queue grows faster than they can clear it, and a request that needs a clinician quickly can sit unread behind admin queries.

## Personas

The primary user is the care navigator; the buyer is the practice manager. These are proto-personas built from job adverts and published guidance, to be tested in interviews with 8 to 10 practice staff before build.

| Persona | Role in the decision | Job to be done | Pain points today | What would make them trust it |
| --- | --- | --- | --- | --- |
| Priya, care navigator | Daily user | Clear the online queue and get each request to the right person | Reads every request in full; the morning queue builds faster than she can sort it; worries about missing something urgent | Can see why each request was sorted the way it was, and can override in one click |
| Mark, practice manager | Buyer and budget holder | Meet the contract, keep staff costs flat, keep the practice safe | Can't cap requests; hard to prove capacity limits to the ICB; navigator turnover | A clear ROI, a clinical safety case, and a capacity view he can show partners |
| Dr Shah, duty GP | Clinical approver and blocker | See only the requests that need a clinician, sorted by need | Admin queries reach the clinical queue; urgent cases can sit unread | Red flags always reach her first, whatever the AI says |
| Joan, 68, patient | End user (B2B2C) | Get the right reply without phoning at 8am | Doesn't know if her request was read; repeats herself | A faster, clear reply; nothing changes about how she submits |

Navigator pay in current adverts runs from £12.21 to £13.85 an hour ([NHS Jobs](https://www.jobs.nhs.uk/candidate/jobadvert/A1817-25-0000), [Find a job](https://findajob.dwp.gov.uk/details/18044812)), so time saved is a real but modest cost per hour. The stronger case for the buyer is safety and contract compliance.

## Competitor and market scan

The market splits into tools that collect requests for staff to sort, and tools that triage autonomously. The gap is the middle: help for the navigator who still makes the call, without the workflow overhaul and clinical governance that autonomous triage needs.

| Product | Approach | AI today | Market signal | Gap Navigator Assist targets |
| --- | --- | --- | --- | --- |
| [Accurx Patient Triage](https://accurx.com/patient-triage) | Shared inbox for all inbound requests, inside a wider messaging platform | AI Triage listed on its [G-Cloud entry](https://www.applytosupply.digitalmarketplace.service.gov.uk/g-cloud/services/985416930688622) | About 49% of practices | Volume still lands on staff screens |
| eConsult | Long structured forms with red-flag questions | None described | Net loss of 408 practices | Thorough but slow for patients and staff |
| Anima | Online consultation with AI-assisted prioritisation, coding suggestions, EMIS and SystmOne integration | Urgency flags, queue prioritisation | 320 practices, up 121% in 19 months | Closest competitor; humans still route every request |
| Klinik | AI symptom sorter | Smarter routing | Highest submissions: 248 per 1,000 patients a month | More submissions means more to sort |
| Patchs | Online consultation with optional AI triage | AI triage under [University of Manchester trial](https://cdn.clinicaltrials.gov/large-docs/19/NCT07237919/Prot_SAP_001.pdf) | Net loss of 150 practices | Evidence still being gathered |
| Rapid Health Smart Triage | Autonomous triage and patient self-booking | Full AI questioning and routing | Net gain of 153 practices | Needs major workflow change and ICB-level procurement |

Market figures: [OC dashboard](https://amcunningham.github.io/gp-oc-dashboard/), using NHS England Digital data to February 2026. Approaches: [iatroX comparison](https://www.iatrox.com/blog/rapid-health-vs-accurx-vs-econsult-vs-anima-online-consultation-triage-compared-2026), published by a company that sells its own clinical tool, so its claims are treated as unverified.

Two things follow. First, Accurx holds about half the market, so the likely route to market is as a feature inside an existing practice platform, or an integration with one, rather than a standalone tool. Second, Anima shows practices will switch for better queue management, so the differentiator has to be measured navigator time saved and a clear safety model.

## Product requirements

The MVP sorts each request into admin or clinical, drafts admin replies, and pushes red flags to the top; a navigator confirms every action. It does not judge clinical urgency, book appointments or reply to patients by itself.

**Problem statement.** Care navigators need to sort a growing, uncapped online queue quickly without missing urgent requests, because the contract keeps tools open all day and clinician time is the scarcest resource in the practice.

**MVP scope (in)**

1. Sort suggestion: each new request is labelled admin (repeat prescription query, fit note, test result query, letter or form) or clinical, with a one-line reason the navigator can read.
2. Red-flag safety net: a fixed, clinician-approved phrase list moves any matching request to the top of the duty clinician's queue, whatever the AI suggests.
3. Draft reply: admin requests get a reply drafted from the practice's own templates for the navigator to edit and send.
4. One-click confirm or override: every suggestion needs a navigator action, and overrides are logged with a reason.
5. Capacity view: the practice manager sees requests received, sorted and waiting against the practice's own safe limit.

**Out of scope for the MVP**

- Clinical urgency scoring or any clinical advice to patients
- Automatic booking or sending without a human
- Phone and walk-in requests
- Writing back to the clinical record (EMIS, SystmOne) beyond the host platform's existing integration

**Assumptions to test**

| Assumption | How the MVP tests it | Pass mark |
| --- | --- | --- |
| AI pre-sort cuts first-sort time from about 5 to about 2 minutes | Timed sorting, 4 weeks, pilot vs control days | Median time down at least 40% |
| Sort suggestions are accurate enough to trust | Compare suggestions with navigator decisions | At least 90% agreement on admin vs clinical |
| Nothing urgent is delayed | Every red-flag phrase match audited by the practice's clinical lead | Zero missed red flags in the audit |
| Navigators keep using it | Daily active navigators at the pilot practices | At least 80% by week 4 |

## User stories and acceptance criteria

Six stories make the first release, ordered by risk: the safety net and the sort come before the time-savers.

| # | Story | Acceptance criteria | Priority |
| --- | --- | --- | --- |
| 1 | As a duty GP, I want any request containing a red-flag phrase at the top of my queue, so urgent cases are never stuck behind admin | Given a request matches the approved phrase list, when it arrives, then it is placed first in the clinical queue within 60 seconds and marked "Red flag", regardless of the AI suggestion | Must |
| 2 | As a care navigator, I want each request labelled admin or clinical with a reason, so I can sort it without reading every word | Given a new request, when I open the queue, then it shows a label and a one-line reason; if the model is unavailable, the request shows "Needs manual sort" and nothing is hidden | Must |
| 3 | As a care navigator, I want to confirm or change the label in one click, so I stay in control | Given a suggestion, when I confirm or override, then the request moves to the chosen queue, and an override asks for a reason from a short list | Must |
| 4 | As a care navigator, I want a drafted reply for admin requests, so I spend less time typing | Given a request labelled admin, when I open it, then a reply drafted from the practice template is shown for editing; nothing is sent until I press Send | Should |
| 5 | As a practice manager, I want to see requests received, sorted and waiting against our safe limit, so I can show capacity pressure to partners and the ICB | Given today's activity, when I open the capacity view, then it shows counts by hour and a marker when the practice's safe limit is reached | Should |
| 6 | As a clinical safety officer, I want every suggestion, override and red-flag match logged, so we can audit the system | Given any action, then the log records time, user, suggestion, final decision and reason, and can be exported for a monthly review | Must |

## Business case and ROI

For a 10,000-patient practice, the base case returns about 7 times the price; the product pays for itself if it saves 26 seconds per request.

**Inputs**

| Input | Value | Source |
| --- | --- | --- |
| Online requests | 1,350 a month (16,200 a year) | England average of 135 per 1,000 patients a month ([OC dashboard](https://amcunningham.github.io/gp-oc-dashboard/)) |
| Navigator first-sort time today | 5 minutes per request | Triage time assumed in a published [eConsult evaluation](https://pmc.ncbi.nlm.nih.gov/articles/PMC5701981/table/T4); to be measured in discovery |
| Navigator cost | £15.60 an hour | £13.00 pay, the middle of current adverts, plus 20% on-costs (assumption) |
| Price to the practice | £150 a month (£1,800 a year) | Pricing hypothesis, to test with practice managers |

**Annual saving for one practice = requests a year × minutes saved per request ÷ 60 × hourly cost**

| Scenario | Minutes saved per request | Hours saved a year | Saving a year | Net of price | Return |
| --- | --- | --- | --- | --- | --- |
| Conservative | 1 | 270 | £4,212 | £2,412 | 2.3x |
| Base | 3 | 810 | £12,636 | £10,836 | 7.0x |
| Optimistic | 4 | 1,080 | £16,848 | £15,048 | 9.4x |

For the platform selling it, every 100 practices at £150 a month adds £180,000 of annual recurring revenue. Model running cost is the open question for margin: at an assumed £0.01 per request, it is about £162 a practice a year. The first MVP task is to replace both assumptions with measured figures.

The business case to the practice does not rest on money alone. Hours saved go back into the queue the contract no longer lets them cap, and the red-flag safety net reduces clinical risk.

## Success metrics

One north-star metric, with guardrails that stop the team optimising speed at the cost of safety.

| Type | Metric | Target at 12 weeks |
| --- | --- | --- |
| North star | Median navigator time from request arrival to first routing | Down 40% against the practice's own baseline |
| Safety guardrail | Red-flag matches reaching the clinical queue first | 100%, audited monthly by the clinical lead |
| Quality | Agreement between suggestion and navigator's final decision | At least 90% |
| Adoption | Navigators using it on a given working day | At least 80% |
| Value | Practice managers who would renew at the test price | At least 7 of 10 pilot practices |
| Advocacy | Pilot practices willing to act as a reference site | At least 3 |

The override rate matters too. If overrides fall to near zero, navigators may be clicking through without reading, so the audit samples confirmed suggestions as well as overrides.

## Risks, clinical safety and governance

The biggest risk is regulatory: if the sort is judged to prioritise by clinical need, it may count as a medical device. The MVP is scoped to admin versus clinical sorting with human confirmation for that reason, but the intended purpose needs regulatory advice before launch.

| Risk | Impact | Mitigation | Owner |
| --- | --- | --- | --- |
| Software with a medical purpose qualifies as a medical device under the [Medical Devices Regulations 2002](https://www.gov.uk/government/calls-for-evidence/regulation-of-ai-in-healthcare/summary-information-on-how-ai-is-used-in-health-and-the-current-regulatory-frameworks) | Launch delay; UKCA marking needed | Narrow intended purpose (admin vs clinical, no urgency scoring); regulatory advice before pilot | Product manager with regulatory lead |
| Clinical risk in deployment | Patient harm if an urgent request is delayed | Clinical safety case under [DCB0129](https://www.england.nhs.uk/long-read/digital-clinical-safety-assurance/) as manufacturer; support each practice's DCB0160; named Clinical Safety Officer; red-flag net that bypasses the model | Clinical Safety Officer |
| Health data is special category data under UK GDPR | Fines; loss of trust | Data protection impact assessment; UK data residency; no training on patient data; role-based access | Data protection officer |
| Model wrong or unavailable | Navigators lose trust or time | Every request falls back to a manual sort; accuracy shown in the capacity view; agreed pass mark before go-live | Engineering lead |
| Navigators click through without reading | Errors confirmed without review | Sampled audits of confirmed suggestions; training on when to override | Practice manager |
| Third-party model supplier changes terms or price | Margin and continuity | Contract review; abstraction layer so the model can be swapped; cost alerts | Product manager with partner lead |

Governance rhythm: a fortnightly product review covering the roadmap, risk log and pilot metrics, and a monthly clinical safety review with the Clinical Safety Officer before any change to the sort or the red-flag list goes live.

## Launch, adoption and advocacy plan

Four stages over about six months, each ending in a go or no-go decision against the metrics above.

1. **Discovery (weeks 1 to 4).** Interview 8 to 10 navigators, practice managers and duty GPs; time the current first sort at 2 practices to replace the 5-minute assumption; agree the red-flag list with a clinical lead. Gate: the problem and the baseline are confirmed.
2. **MVP build and safety case (weeks 5 to 12).** Build stories 1 to 3 and 6; draft the clinical safety case; get regulatory advice on intended purpose. Gate: safety case signed off by the Clinical Safety Officer; accuracy of at least 90% on a test set of past requests.
3. **Pilot (weeks 13 to 20).** Run with 5 practices, shadow mode for the first 2 weeks (suggestions shown but not used), then live with confirmation. Weekly show-and-tells with the pilot practices. Gate: the 12-week targets met.
4. **Launch (from week 21).** Release stories 4 and 5; onboarding guide and a 30-minute training session for navigators; one navigator champion per practice; publish pilot results as case studies from the reference sites.

Adoption runs on champions, not emails. Each practice names one navigator who gets early access and joins a monthly call with the product team; their feedback feeds the backlog, and their results become the case studies sales teams use.

## Prototype brief

The clickable prototype covers three screens: the navigator queue, a single request, and the practice manager's capacity view. It uses invented requests only, never real patient data.

Paste the prompt below into Lovable to generate the first version, then iterate on it.

```
Build a clickable web prototype called "Navigator Assist" for UK GP practice care navigators. Use fake data only. Clean, calm NHS-style look: white background, dark blue (#005EB8) accents, large readable text, accessible contrast.

Screen 1, Queue: a list of 15 invented online consultation requests. Each row shows time received, patient initials, the first line of the request, a suggested label (Admin or Clinical) with a one-line reason, and Confirm and Change buttons. Requests matching a red-flag phrase (for example "chest pain", "can't breathe", "suicidal") are pinned to the top with a red "Red flag: to duty GP" badge and cannot be relabelled as Admin. Tabs across the top: All, Admin, Clinical, Red flag, Needs manual sort.

Screen 2, Request detail: the full request text, the suggested label and the reason, and for Admin requests a drafted reply from a practice template in an editable text box. Buttons: Confirm and send, Change label (opens a short list of reasons), Back to queue. Nothing sends without a click.

Screen 3, Capacity view for the practice manager: today's requests received, sorted and waiting by hour as a bar chart, a horizontal line for the practice's safe limit (set to 120 a day), the share of suggestions confirmed vs overridden, and the number of red-flag matches.

Add a small banner on every screen: "Prototype with invented data. Not a medical device. Navigators make every routing decision."
```

Test it with 3 to 5 people in five-minute sessions: ask them to clear the queue, then ask what they trusted and what they didn't. Record what changed between versions; that iteration log is part of the case study.

## Sources

- [NHS England: online consultations FAQs](https://www.england.nhs.uk/long-read/online-consultations-frequently-asked-questions/)
- [BMA: GP contract changes England 2026/27](https://www.bma.org.uk/pay-and-contracts/contracts/gp-contract/gp-contract-changes-england-202627)
- [BMA: case studies for safe working in general practice](https://www.bma.org.uk/advice-and-support/gp-practices/safe-working-and-managing-workload/safe-working-in-general-practice/case-studies-for-safe-working-in-general-practice)
- [Online consultations in English general practice dashboard (NHS England Digital data to February 2026)](https://amcunningham.github.io/gp-oc-dashboard/)
- [Pulse: online requests to GP practices rise steeply](https://www.pulsetoday.co.uk/news/workload/online-requests-to-gp-practices-rises-steeply-with-nine-million-received-in-one-month/)
- [iatroX: Rapid Health vs Accurx vs eConsult vs Anima](https://www.iatrox.com/blog/rapid-health-vs-accurx-vs-econsult-vs-anima-online-consultation-triage-compared-2026)
- [Accurx Patient Triage](https://accurx.com/patient-triage) and its [G-Cloud listing](https://www.applytosupply.digitalmarketplace.service.gov.uk/g-cloud/services/985416930688622)
- [Patchs AI triage accuracy study protocol](https://cdn.clinicaltrials.gov/large-docs/19/NCT07237919/Prot_SAP_001.pdf)
- [eConsult evaluation, cost per e-consultation table](https://pmc.ncbi.nlm.nih.gov/articles/PMC5701981/table/T4)
- [NHS England: digital clinical safety assurance (DCB0129, DCB0160)](https://www.england.nhs.uk/long-read/digital-clinical-safety-assurance/)
- [GOV.UK: how AI in health is currently regulated](https://www.gov.uk/government/calls-for-evidence/regulation-of-ai-in-healthcare/summary-information-on-how-ai-is-used-in-health-and-the-current-regulatory-frameworks)
- Care navigator pay: [NHS Jobs advert](https://www.jobs.nhs.uk/candidate/jobadvert/A1817-25-0000), [Find a job advert](https://findajob.dwp.gov.uk/details/18044812)
