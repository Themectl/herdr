# Proposal

## Why

themectl applies one theme to many tools, but the Herdr desktop app is not
one of them. The app picks its own theme by system appearance, so after
`themectl set` its panels and terminals no longer fit the rest of the
desktop.

## What changes

- Add a themectl plugin named `herdr` to this repository (it is an empty
  scaffold today).
- On apply, the plugin writes one theme file,
  `themes/themectl.json`, into the Herdr app's config folder and asks a
  running app to select it. The app reloads the file live.
- Without a theme section, the file is built from the themectl palette, so
  every theme works.
- A theme can point to a ready Herdr app theme file with
  `herdr = { source = "<https URL or file in the theme>" }`. Many such
  files exist on GitHub.
- A `config_dir` setting for an app config folder that is not at the default
  place.
- A README with install, theme section and setting.

Out of scope:

- The terminal version of herdr (`herdr.exe`, `config.toml`). An earlier
  draft of this change targeted it by mistake. That code is removed.
- Layouts, fonts, backgrounds and mods of the app.
- Overrides of single app colors in the theme section. A theme that needs
  them ships a file through `source`.

## Capabilities

### New capabilities

- `herdr-app-theme`: applies the current themectl theme to the Herdr
  desktop app through one theme file, from a theme file source or from the
  palette, and selects it in a running app.

### Modified capabilities

None.

## Impact

- New files: `plugin.toml`, `index.js`, `theme.js`, `theme.schema.json`,
  `settings.schema.json`, `test/theme.test.js`, `README.md`.
- `mise.toml`: add `node` and a `test` task, as in the sibling plugins.
- The user's Herdr app config folder: the plugin owns
  `themes/themectl.json` and changes no other file there. The app itself
  stores the selected theme in its layout state.
- Runs the `herdr-app` program to select the theme.
- Depends on the Herdr app theme file format (checked on 0.1.18) and on
  themectl plugin API 1.
