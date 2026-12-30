# Action Tracker

Log what you do in one tap, and see whether you are building the habits you want.

**Use it here: https://braedonkwan.github.io/Action-Tracker/**

It works offline, can be installed on a phone or computer from the browser, and needs no account. Your data stays in your browser.

## What it does

- **Today:** log an action in one tap, or add a time and a note. Every log and delete can be undone.
- **A sky that follows your day:** the header changes from dawn to night, and its sun or moon fills in as you meet your goals.
- **Colours and icons:** each category has its own colour, and each action gets a fitting icon that you can change.
- **Goals and streaks:** do something at least a number of times per day or week, stay under a limit, or avoid it completely. Or just count it, with no goal.
- **History:** search your entries, filter by month or year, edit them, and add ones you forgot.
- **Insights:** totals over time, an activity calendar, and breakdowns by action, day of the week and time of day.
- **Backup:** download your data, restore or merge it on another device, or export it as CSV.
- **Light and dark themes**, following your system by default.

Because data is stored only in your browser, clearing site data deletes it. Download a backup from Settings now and then.

## Development

You need Node.js. The app is React with Material UI and Recharts, and lives in `client/`.

```sh
cd client
npm ci
npm start      # development server
npm test       # unit tests
```

| Path | Contents |
| --- | --- |
| `client/src/pages` | The Today, History and Insights screens |
| `client/src/components` | Cards, dialogs and charts |
| `client/src/context` | App data, saving and undo |
| `client/src/utils` | Goals, streaks, statistics, backups and storage |
| `docs` | The published build; do not edit by hand |

## Publishing

GitHub Pages serves the `docs` folder on `main`.

```sh
cd client
npm run build:docs
```

Then commit and push `docs`. Anyone with the app open is offered the new version the next time they load it.
