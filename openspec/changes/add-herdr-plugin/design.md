# Design

## Context

See `proposal.md` for the motivation. An earlier draft targeted the terminal
version of herdr. The user runs the Herdr desktop app (`herdr-app` with
`herdr-core`), which reads none of the terminal version's config.

Facts checked on Herdr app 0.1.18 on Windows, from the app's own
`AGENTS.md` and from live tests with `herdr-app shot`:

- The app's config folder is `~/.config/herdr-app` on every platform, also
  on Windows. `HERDR_APP_HOME` selects another one.
- A theme is `themes/<name>.json`:
  `{ background, foreground, selection, cursor?, ansi: [16], colors? }`.
  Panel colors are derived from these; `colors` overrides single ones
  (`accent`, `chrome`, `surface`, `border`, ...).
- A changed theme file is reloaded live, in about one second.
- `herdr-app do app.theme --name <name>` selects a theme live. It sets the
  light or the dark half of the shown layout's theme, by the lightness of
  the theme. The app stores this in `layouts/.state/`, which must not be
  edited by hand.
- A picked theme wins over the `theme` key in `settings.json`. The user had
  picked themes before, so `settings.json` alone would not work.
- The app shows the half that matches the system appearance.
- With no window open, `herdr-app do` fails fast and opens no window.
- When the selected theme file is missing, the app shows a builtin theme and
  reports an error in `herdr-app status`.
- The app has no theme installer. Community themes are plain files in this
  format (for example `dougcunha/herdr-mods`, `Codesmith28/gruvbox-herdr-app`,
  `shafiqimtiaz/herdr-omarchy`).
- The sibling plugins (`windows-terminal`, `yazi`) keep pure logic in one
  module with `node --test` tests, keep `index.js` for the hooks, and use
  `source` (URL or theme file) with a palette fallback.

## Goals / Non-goals

**Goals:**

- The app fits every themectl theme without work in the theme.
- A theme can reuse an existing Herdr app theme file.
- No manual one-time step for the user.

**Non-goals:**

- The terminal version of herdr.
- Checking every color in a source file. The app keeps its last good state
  and reports errors itself.
- Restoring the theme the user had picked before the plugin.

## Decisions

### One plugin-owned theme file

The plugin writes `themes/themectl.json` with `fs.write`. It edits no user
file. This is the same pattern as the Windows Terminal fragment and the Yazi
flavor.

Alternative: write `theme` and `colors` into `settings.json`. Rejected: a
theme picked in the app wins over `settings.json`, and it would edit a user
file.

### Select with `herdr-app do app.theme` on every apply

```
fs.write(themes/themectl.json)
which("herdr-app") is null  -> debug log, done
herdr-app do app.theme --name themectl
  exit code 2               -> debug log (no window is open, the normal case)
  other exit code not 0     -> log.warn with the app's error text
  exec throws (timeout)     -> log.warn
```

The call runs on every apply, also when the file did not change. The app
keeps one pick for light and one for dark. A first light theme after dark
ones must set the light half, and an apply while the app was closed must be
caught up by the next one. The call takes a few milliseconds.

Alternative: ask the user to pick `themectl` once for light and for dark.
Rejected, the command does it.

Alternative: edit `layouts/.state/`. Rejected, the app's docs forbid it.

### Palette mapping

| Theme file key | From the palette |
| --- | --- |
| `background` | `background` |
| `foreground` | `foreground` |
| `selection` | `selection` |
| `cursor` | `cursor` |
| `ansi[0..7]` | `black` to `white` |
| `ansi[8..15]` | `bright_black` to `bright_white` |
| `colors.accent` | `accent` |
| `colors.accent_foreground` | `accent_foreground` |

All other panel colors are left to the app, which derives them from
background and foreground. Checked by screenshot with Nord dark, Everforest
dark and Catppuccin Latte: sidebar, tab bar, pane border and terminals are
readable.

Every value is cut to `#rrggbb`. The app documents theme file colors only in
that form.

### `source`, as in the Yazi plugin

`source` is an `https://` URL or a file in the theme, resolved with
`asset`. The file is parsed as JSON, checked for `background`, `foreground`
and 16 `ansi` entries, and written unchanged. The name comes from the file
name, so nothing needs renaming.

A failed download falls back to the palette with a warning. Every other
problem fails before the write, so a bad source never changes the file.

The section has no key for single color overrides. A theme that needs them
ships a file with a `colors` table.

### Pure logic in `theme.js`

`theme.js` exports `fromPalette` and `fromSource` and does not import
`themectl`, so `node --test` can load it.

### Check and reset

- `check` throws when the config folder is missing. This is the "app not
  installed" signal; the `herdr-app` program is not required, because the
  file alone is useful.
- `reset` removes the file. The app then shows a builtin theme and reports
  that the selected theme is missing. The plugin does not select another
  theme: it does not know which one the user had.

### Config folder

`config_dir` setting, else `paths.home` plus `.config/herdr-app`. Not
`paths.config`, which is `%APPDATA%` on Windows. The README shows
`config_dir = "$HERDR_APP_HOME"` for users of that variable.

## Risks / Trade-offs

- [The theme file format and `app.theme` are from app 0.1.18, a young app]
  → The plugin writes one small file and runs one command. A changed format
  shows as an error in `herdr-app status`.
- [Applied while the app is closed, a first light or dark theme is not
  selected] → The next apply selects it. Stated in the README.
- [`app.theme` acts on the layout that is shown. Other layouts keep their
  own pick] → Stated in the README.
- [The plugin replaces the theme the user picked in the app] → That is the
  purpose. To go back, pick another theme in the app.
- [`herdr-app` may not be on the PATH of the schedule job] → The file is
  still written and the app reloads it. Only a first light or dark pick
  waits for the next manual apply.
- [`config_dir` moves the file, but `herdr-app do` talks to the window of
  `HERDR_APP_HOME` or the default one. The two can differ] → The README
  says to set `config_dir` only to the same folder as `HERDR_APP_HOME`.
- [After the theme file was missing once, `herdr-app status` and
  `layout.error` keep the "no themes/themectl.json" error although the app
  shows the new file again. Seen on 0.1.18] → Stated in the README under
  reset. The colors are right; only the error text is stale.
- [Only Windows is tested] → The folder is the same on every platform.
  Stated in the README.
- [A `source` URL to a branch can change] → Same as in the sibling plugins.
  Themes should pin a tag or commit.
