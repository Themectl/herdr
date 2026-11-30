# Spec delta

## Purpose

Applies the current themectl theme to the Herdr desktop app by writing one
theme file that the app loads, and by selecting that theme in a running app.

## ADDED Requirements

### Requirement: Theme file output

On apply, the plugin SHALL write exactly one file, `themes/themectl.json` in
the Herdr app's config folder. The file SHALL be a Herdr app theme. The
plugin MUST NOT create or change any other file in that folder.

#### Scenario: Theme is applied

- **WHEN** themectl applies a theme and the app's config folder exists
- **THEN** `themes/themectl.json` holds a theme with `background`,
  `foreground` and 16 `ansi` colors

#### Scenario: Settings are untouched

- **WHEN** themectl applies a theme
- **THEN** `settings.json` and the files in `layouts/` are the same as
  before

### Requirement: Theme from the palette

When the theme section is missing or has no `source`, the plugin SHALL build
the theme file from the palette: `background`, `foreground`, `selection`,
`cursor`, the 16 terminal colors in the order normal then bright, and the
app colors `accent` and `accent_foreground`. Every color SHALL be written as
`#rrggbb`.

#### Scenario: Theme has no herdr section

- **WHEN** the current theme has no `herdr` section
- **THEN** the file uses the palette background, foreground, selection and
  cursor, and `colors.accent` is the palette `accent`

#### Scenario: Order of the terminal colors

- **WHEN** the theme is built from the palette
- **THEN** `ansi[0]` is `black`, `ansi[5]` is `magenta`, `ansi[8]` is
  `bright_black` and `ansi[15]` is `bright_white`

#### Scenario: Palette color has an alpha part

- **WHEN** the palette `selection` is `#33445580`
- **THEN** `selection` in the file is `#334455`

### Requirement: Theme from a source

When the theme section has `source`, the plugin SHALL load a Herdr app theme
from it and write it with the same keys and values. A `source` that starts with `https://` is a
URL. Any other `source` is a file shipped in the theme, looked up in the
variant folder first and then in the family folder.

#### Scenario: Source is a URL

- **WHEN** the section is `{ source = "https://.../nord.json" }` and the
  file is a Herdr app theme
- **THEN** `themes/themectl.json` has the content of that file

#### Scenario: Source is a file in the theme

- **WHEN** the section is `{ source = "herdr.json" }` and the variant folder
  has `herdr.json` with a `colors` table
- **THEN** `themes/themectl.json` has the same colors, including the
  `colors` table

### Requirement: Source failures

If the download of a URL `source` fails, the plugin SHALL build the theme
from the palette and log a warning that names the URL. In every other
failure apply SHALL fail with a message that names the problem and SHALL NOT
change the theme file: a `source` that is not a string, a file that is not
in the theme, a file that is not valid JSON, or a file that is not a Herdr
app theme.

#### Scenario: Download fails

- **WHEN** the URL answers with HTTP 404
- **THEN** the palette theme is written and a warning names the URL

#### Scenario: File is not in the theme

- **WHEN** the section is `{ source = "missing.json" }`
- **THEN** apply fails and `themes/themectl.json` is the same as before

#### Scenario: File is not a theme

- **WHEN** the source file is `{ "name": "x" }`
- **THEN** apply fails, the message names the source, and
  `themes/themectl.json` is the same as before

#### Scenario: Source is not a string

- **WHEN** the section is `{ source = 1 }`
- **THEN** apply fails and `themes/themectl.json` is the same as before

### Requirement: Select the theme in a running app

After writing the file, the plugin SHALL ask a running Herdr app to use the
theme `themectl`. When no app runs or the `herdr-app` program is not found,
apply SHALL still succeed without a warning. When a running app refuses the
request, apply SHALL succeed and log a warning with the app's error text.

#### Scenario: App runs with another theme

- **WHEN** the app shows the theme `ink` and themectl applies a dark theme
- **THEN** the app shows the colors of `themes/themectl.json` without a
  restart

#### Scenario: Switch from dark to light

- **WHEN** the app shows `themectl` as its dark theme and themectl applies
  a light theme
- **THEN** the app shows the light colors of `themes/themectl.json`

#### Scenario: App does not run

- **WHEN** no Herdr app window is open
- **THEN** the file is written, apply succeeds and no warning is logged

#### Scenario: App refuses the request

- **WHEN** a running app answers the request with an error
- **THEN** the file is written, apply succeeds and a warning shows the
  app's error text

### Requirement: Config folder location

The plugin SHALL use the folder from the `config_dir` setting when it is
set. Otherwise it SHALL use `.config/herdr-app` in the user's home folder on
every platform.

#### Scenario: Setting points to another folder

- **WHEN** `HERDR_APP_HOME` is `~/apps/herdr` and the setting is
  `config_dir = "$HERDR_APP_HOME"`
- **THEN** apply writes `~/apps/herdr/themes/themectl.json`

### Requirement: Skip when the app is not set up

The plugin SHALL be skipped with a message that names the folder when the
app's config folder does not exist. It MUST NOT create the folder.

#### Scenario: App was never started

- **WHEN** the config folder does not exist
- **THEN** the plugin is skipped with a message and no folder is created

### Requirement: Reset

On reset, the plugin SHALL remove `themes/themectl.json` and nothing else.
Reset MUST NOT fail when the file is missing.

#### Scenario: Reset after an apply

- **WHEN** `themes/themectl.json` exists and reset runs
- **THEN** the file is gone

#### Scenario: Reset twice

- **WHEN** reset runs a second time
- **THEN** it does not fail
