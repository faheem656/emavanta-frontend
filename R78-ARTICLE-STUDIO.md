# R78 Article Studio

- Separate **Publish now**, **Schedule article / Update schedule**, and **Cancel schedule** controls.
- Publish now ignores the local schedule input and clears a pending schedule.
- Local browser time converts to UTC; schedules restore correctly when reopening.
- Scheduling captures a fixed snapshot. Later draft saves never replace that snapshot or existing live content.
- API requests materialize due schedules using the server UTC clock; no open editor or mail-sending worker is needed. This is request-driven, not a proactive scheduler.
- Rich body editor: headings, colors/highlights, fonts/sizes, lists, links, tables/cell fills and images/alt text/width, with safe structured rendering.
- Supported article HTML fragments can be imported; scripts/external layout CSS/active embeds are not supported. Local images need uploading separately.
- Existing Markdown renders and opens without silent conversion or save.

Install matching backend/frontend source. Run frontend `npm ci` and the production build using existing environment settings. Restart the normal API/frontend processes. Preserve the existing root secret, vault, private files, encrypted database and transport configuration. Do not initialize/reset encryption or regenerate keys.

See the release-root guide for deployment steps, snapshot/cancellation behavior, audit caveats, rollback considerations and recorded validation. No production deployment is included.
