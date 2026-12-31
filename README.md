# Rewind

A personal movie and TV journal. Score what you've watched out of 10, note what you liked, and look titles up later.

- `site/`: the app (`index.html` layout, `app.js` behaviour, `catalog.js` starter titles, `soundtracks.js` albums for the best known films, `ask.js` what a question to Kernel means, `sw.js` offline use)
- `netlify/functions/slack.mjs`: the Slack bot. "Interstellar, 10" in the channel queues a movie
- `netlify/functions/inbox.mjs`: hands queued movies to the paired phone, then deletes them
- `netlify/functions/friends.mjs`: Friends. Invites, and a copy of each person's titles and scores that only their friends can read
- `netlify/functions/feedback.mjs`: the Feedback button. Posts to Slack, only for people in this Rewind
- `netlify/functions/watch.mjs`: where a title is streaming. Keeps each answer for ten days; only the owner and friends can cause a new lookup
- `tests/`: run with `npm test`

The bot needs two environment variables in Netlify: `SLACK_SIGNING_SECRET` and `SLACK_BOT_TOKEN`. Streaming links need a third, `STREAMING_API_KEY`, from the free plan at developers.movieofthenight.com.

Scores and notes are stored on the device, never in this repository. People who join Friends also keep a copy of their titles and scores (not notes) on Netlify, which is deleted when they leave. Titles typed in Slack wait on Netlify until the app collects them.
Movie data comes from Wikipedia and show data from TVMaze, both under CC BY-SA. Soundtrack albums come from MusicBrainz (CC0). Streaming details come from [Streaming Availability API by Movie of the Night](https://www.movieofthenight.com/about/api).

Hosted on Netlify, which publishes every change to the `main` branch automatically.
