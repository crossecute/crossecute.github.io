# crossecute website

One static page with no build step.

## Preview

```bash
python3 -m http.server 8788 --bind 127.0.0.1
```

A local preview sends events to the same PostHog project as the live site.

## Analytics

Set `POSTHOG_KEY` and `POSTHOG_HOST` at the top of [`analytics.js`](analytics.js).
The project key is sent to every visitor's browser. Never put a personal API key
(`phx_`) in this repository.

| Event | When |
| --- | --- |
| `$pageview` | The page loads. |
| `outbound_link_clicked` | A GitHub or npm link is clicked. Properties: `destination`, `url`. |

Enable cookieless tracking in the PostHog project settings, or PostHog discards the events.

The privacy note in the footer of [`index.html`](index.html) describes this behavior.
Change both together.
