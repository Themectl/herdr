# Tasks

## 1. Check the app by hand, before the rework

- [x] 1.1 Write a test `themes/themectl.json` and run `herdr-app do app.theme --name themectl`; verify with `herdr-app shot` that the terminal background is the file's background without a restart
- [x] 1.2 Change `background` in the file by hand; verify with `herdr-app shot` that the app shows the new color within two seconds and without any command
- [x] 1.3 Run `herdr-app do app.theme --name themectl` with `HERDR_APP_HOME` set to an empty folder; verify it fails fast and opens no window

## 2. Scaffold

- [x] 2.1 Add `plugin.toml` (`name = "herdr"`, `api = 1`, `description`, `version = "0.1.0"`, `palette = true`) and an `index.js`; verify `themectl plugin check .` passes
- [x] 2.2 Add `node` to `mise.toml` and a `test` task that runs `node --test`, as in `../windows-terminal/mise.toml`; verify `mise run test` runs
- [x] 2.3 Add `theme.schema.json` (only `source`, strict) and `settings.schema.json` (only `config_dir`, strict); verify `themectl plugin check .` still passes

## 3. Theme logic (`theme.js`)

- [x] 3.1 Implement `fromPalette(palette)` with the table from `design.md`. Add tests in `test/theme.test.js`: background, foreground, selection and cursor come from the palette, `ansi` has 16 entries in the order normal then bright, `colors` holds `accent` and `accent_foreground`, a `#rrggbbaa` palette color is cut to `#rrggbb`; verify `mise run test` passes
- [x] 3.2 Implement `fromSource(value)`. Add tests: a theme is returned unchanged, and `null`, an array, a missing `background`, a `foreground` that is not a string, a missing `ansi` and an `ansi` with 8 entries are rejected; verify `mise run test` passes

## 4. Hooks (`index.js`)

- [x] 4.1 Add the config folder helper (`config_dir` setting through `paths.expand`, else `paths.home` plus `.config/herdr-app`); verify in a sandboxed themectl (`THEMECTL_CONFIG_DIR`, `THEMECTL_DATA_DIR`, `THEMECTL_CACHE_DIR`) with a temporary `config_dir` that `themectl set` writes `themes/themectl.json` there
- [x] 4.2 Implement `apply` as in `design.md`. Verify in the sandbox for eight themes: no herdr section (palette theme), the same theme again (`unchanged`), a URL `source` (file equals the download), a file `source` with a `colors` table (kept), a URL that returns 404 (warning and palette theme), a `source` file that is not in the theme, one that is not a theme, and a `source` that is not a string (plugin fails, file unchanged in all three)
- [x] 4.3 Implement the select step with `herdr-app do app.theme`; verify in the real app with `themectl set` and `herdr-app shot` that a dark theme and then a light theme show without a restart, and that `layouts/.state/main.json` names `themectl` for both halves
- [x] 4.4 Implement `check`: throw when the config folder is missing. Verify in the sandbox with `themectl doctor` and `themectl set` that the plugin is skipped with a message and the folder is not created
- [x] 4.5 Implement `reset`: remove the theme file. Verify in the sandbox with `palette = "never"` and a theme without a herdr section that the file is gone and a second run does not fail; verify in the real app what it shows when the file is missing
- [x] 4.6 Rewrite `README.md` for the app: install command, what the plugin writes and selects, the `source` section with one URL example and one file example, the `config_dir` setting with the hint `config_dir = "$HERDR_APP_HOME"`, the notes from the risks in `design.md`; verify every command in it except the install URL, which needs a push first

## 5. Verify in the app

- [x] 5.1 Apply Nord dark, Catppuccin Latte and Everforest dark with the real config; verify by screenshot that sidebar, tab bar, pane border and terminal follow each theme
- [ ] 5.2 The user checks the look in daily use for one dark and one light theme: agent state colors, hover and selected rows, popups. Add `colors` entries to the palette mapping in `theme.js` and `design.md` only where something is hard to read
- [ ] 5.3 After the first push, run the install command from `README.md` as written on a clean themectl config

## Workflow follow-up

- Themes repo, separate change: add `herdr = { source = "..." }` to variants where a good Herdr app theme file exists, pinned to a tag or commit.
- Archive this change after the code review.
