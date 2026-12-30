# Rewind

A personal movie and TV journal. Score what you've watched out of 10, note what you liked, and look titles up later.

- `site/`: the app (`index.html` layout, `app.js` behaviour, `catalog.js` starter titles, `sw.js` offline use)
- `netlify/functions/slack.mjs`: the Slack bot. "Interstellar, 10" in the channel queues a movie
- `netlify/functions/inbox.mjs`: hands queued movies to the paired phone, then deletes them
- `tests/`: run with `npm test`

The bot needs two environment variables in Netlify: `SLACK_SIGNING_SECRET` and `SLACK_BOT_TOKEN`.

Scores and notes are stored on the device, never in this repository. Titles typed in Slack wait on Netlify until the app collects them.
Movie data comes from Wikipedia and show data from TVMaze, both under CC BY-SA.

Hosted on Netlify, which publishes every change to the `main` branch automatically.
