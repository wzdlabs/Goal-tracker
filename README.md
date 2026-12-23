# Goal tracker

Open **Goal Tracker.html** in a browser to use the planner. The single file includes the app, font and icons. It needs no account or network connection after opening. On a tablet or phone, use a browser that runs the HTML, or serve the built file from a static website. A file preview may only show a static page.

## Personalize your planner

- Open **Backup & settings** with the gear. Set your display name and planner year. The heading greets you by first name using your device’s local time. Changing the year moves the roadmap dates. Your dated habits, water entries and wins keep their original dates.
- Use **Clear planner data** to remove all examples before you start. It also removes any personal entries you’ve made, so export first if needed. Your profile and goal names stay.
- Use **Edit goals** to rename the five areas and choose icons. Tap a jar to filter the roadmap. A step's due date determines its quarter.
- Each tap on a step's checkbox cycles between not started, working on it and achieved. Each achieved step earns 100 XP. Only achieved steps count toward the overall percentage and the fill of a goal jar.
- Tap a step, savings target, habit or win to edit or remove it. The plus on each savings target opens deposit options. Tap the projected date to change the monthly savings used for the estimate.
- Tap a water drop to set today’s total. Tap the last filled drop to subtract one. Use the arrows to browse habit weeks and tap the date range to return to this week. Breathing sessions run for four cycles.

## Save and transfer

Changes save automatically to local storage in this browser. Use the same browser and location to return to your data. Private browsing, clearing site data, moving the HTML file or switching sites can affect access to local storage.

Use **Backup & settings → Export JSON** to save a copy. Keep it private because it includes notes and balances in plain text. On another device open the planner, choose **Import JSON**, select the file and check the preview. Restoring replaces the current planner. The app does not sync devices.

## Development

Use Node.js 22.12 or later. Run `npm ci` and `npm run dev` to start Vite. Run `npm run build` to type-check and generate both `dist/index.html` and the standalone planner at the project root. For browser tests install Chromium and WebKit with `npx playwright install chromium webkit`, then run `npm test` after building.

## Password-protected Vercel deployment

Set sensitive environment variables `ORBIT_PASSWORD` and `ORBIT_SESSION_SECRET` in Vercel before deploying. Use a long random value for the session secret. The function serves a sign-in page until a correct password sets a seven-day session cookie. The hosted planner is unavailable when either variable is missing.

Deploy the project root with the included Vercel configuration. Only `public/` is static. The single-file planner in `dist/` is bundled privately with the function. Local development and standalone files run without the hosted password page. Anyone with the public source can build a separate copy with the generic sample data.
