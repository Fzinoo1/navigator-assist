# Navigator Assist

A product case study and clickable prototype for GP practices in England. Navigator Assist is a concept for an AI first-sort that helps care navigators clear online consultation requests faster, while a person still confirms every routing decision.

**Live prototype:** [navigator-assist.lovable.app](https://navigator-assist.lovable.app)
**Full case study:** [docs/case-study.md](docs/case-study.md)

This is portfolio work. Every request, practice name and figure in the prototype is invented, and it is not a medical device.

## The problem

Since 1 October 2025, practices must keep their online consultation tool open throughout core hours, and the 2026/27 contract stops them capping requests. Submissions across England roughly doubled between August 2024 and February 2026, to 135 per 1,000 patients a month. Care navigators read and route each request by hand, and an urgent request can sit behind admin queries.

## What the prototype does

| Screen | What it shows |
| --- | --- |
| Queue | Each request labelled Admin or Clinical with a one-line reason, plus Confirm and Change buttons. Red-flag phrases pin a request to the top for the duty GP, and it can't be relabelled as Admin. |
| Request detail | The full request, the suggested label and reason, and a drafted reply from a practice template for admin requests. Nothing sends without a click. |
| Capacity view | Requests received, sorted and waiting by hour against the practice's safe daily limit, the share of suggestions confirmed or overridden, and red-flag matches. |

## What the case study covers

- Problem and context, with sources (GP contract, NHS England Digital submission data, BMA guidance)
- Four personas: care navigator, practice manager, duty GP, patient
- A competitor scan of six online consultation suppliers, including Accurx, Anima and Rapid Health
- MVP scope, out of scope, and the assumptions the MVP has to test, each with a pass mark
- Six user stories with acceptance criteria
- An ROI model: the base case returns about 7 times a £1,800 annual price for a 10,000-patient practice, and breaks even at 26 seconds saved per request
- Success metrics with safety guardrails
- A risk log covering medical device scope, clinical safety (DCB0129 and DCB0160) and UK GDPR
- A launch plan in four gated stages, from discovery to a five-practice pilot

## How it was built

The case study was researched and drafted with Claude from public sources. I then built the prototype in [Lovable](https://lovable.dev) from a prompt written from the requirements. The code in this repository is the prototype's source, kept in sync by Lovable.

## Contact

[LinkedIn](https://www.linkedin.com/in/fredrick-ilesanmi/) · [Other builds](https://github.com/Fzinoo1)

## Run locally

The prototype is a React app built with Vite. You need Node.js and npm.

```sh
git clone https://github.com/Fzinoo1/navigator-assist.git
cd navigator-assist
npm i
npm run dev
```

Changes pushed to `main` sync back into Lovable.
