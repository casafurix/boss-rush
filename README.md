# Boss Rush

Learning hard things one boss at a time. Two illustrated tracks, LLM engineering and DSA, with three small weights to keep you company.

**Open it: https://casafurix.github.io/boss-rush/**

## How it works

- Three sessions of 20 minutes or more in a week keep the streak going, from any track. Two pause tokens every three months cover busy weeks.
- A session earns 10 XP, rebuilding something from memory earns 30, and beating a boss earns 100.
- Each phase ends with a boss that takes three hits.
- On the DSA track, every solved problem comes back after 3 days, and again 2 weeks after that. If you needed help, it starts over.
- Progress is saved only in your own browser. Nothing is uploaded. Download a backup from the bottom of the page to move it.

## Changing it

Push to `main` and GitHub Pages updates in about a minute. There is no build step.

- `path-data.js`: tracks, phases, steps and links. To add a track, push its phases to the end of `P`, then add it to `TRACKS`. Never rename a step's key or reorder `P`, because saved progress points to them.
- `characters.js`: the drawings. Each phase in `P` needs a boss at the same position in `BOSS`.
- `app.js`: the rules, saving and animation.
- `style.css`: the look.

Everything here is public. `private/` is ignored by git, so rough notes and backups can live there.

The fonts, Baloo 2 and Mukta, are used under the SIL Open Font License. See `fonts/`.
