# Navigator Assist

Build a clickable web prototype called "Navigator Assist" for UK GP practice care navigators. Use fake data only. Clean, calm NHS-style look: white background, dark blue (#005EB8) accents, large readable text, accessible contrast.

Screen 1, Queue: a list of 15 invented online consultation requests. Each row shows time received, patient initials, the first line of the request, a suggested label (Admin or Clinical) with a one-line reason, and Confirm and Change buttons. Requests matching a red-flag phrase (for example "chest pain", "can't breathe", "suicidal") are pinned to the top with a red "Red flag: to duty GP" badge and cannot be relabelled as Admin. Tabs across the top: All, Admin, Clinical, Red flag, Needs manual sort.

Screen 2, Request detail: the full request text, the suggested label and the reason, and for Admin requests a drafted reply from a practice template in an editable text box. Buttons: Confirm and send, Change label (opens a short list of reasons), Back to queue. Nothing sends without a click.

Screen 3, Capacity view for the practice manager: today's requests received, sorted and waiting by hour as a bar chart, a horizontal line for the practice's safe limit (set to 120 a day), the share of suggestions confirmed vs overridden, and the number of red-flag matches.

Add a small banner on every screen: "Prototype with invented data. Not a medical device. Navigators make every routing decision."

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://navigator-assist.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0abe1432-97d5-48e3-9bf6-281430b80b3d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
