# themectl plugin: Herdr app

Applies the current [themectl](https://github.com/Nico-Mayer/themectl) theme
to the [Herdr](https://herdr.dev) desktop app: panels, pane borders and the
terminals inside.

It does not theme the terminal version of herdr (`herdr`, `config.toml`).

## Install

```sh
themectl install https://github.com/themectl/herdr
```

There is no manual step. Tested on Windows only, with Herdr app 0.1.18.

## What it does

On every `themectl set` the plugin:

1. Writes one file, `~/.config/herdr-app/themes/themectl.json`. The app
   reloads it within about a second.
2. Asks a running app to use the theme `themectl`, with
   `herdr-app do app.theme --name themectl`.

It changes no other file. The app itself remembers the selected theme, one
for light and one for dark.

Good to know:

- The plugin replaces the theme you picked in the app. To go back, pick
  another theme in the app's settings.
- The selection is for the layout that is shown. Another layout keeps its
  own theme until you apply a theme while it is shown.
- If the app was closed during a switch between a light and a dark theme,
  run `themectl refresh` once after you open it.

## Theme section

Without a section, the plugin builds the theme file from the theme's
palette, so every theme works.

A theme can give a ready Herdr app theme file instead, as a URL:

```toml
[variants.dark]
herdr = { source = "https://raw.githubusercontent.com/dougcunha/herdr-mods/HEAD/dark-themes-app/themes/nord.json" }
```

or as a file shipped in the theme, next to `theme.toml` or in the variant
folder:

```toml
[variants.dark]
herdr = { source = "herdr.json" }
```

The file has the app's theme format: `background`, `foreground`,
`selection`, `cursor`, 16 `ansi` colors and an optional `colors` table for
single panel colors. Pin a URL to a tag or commit when you can. If a
download fails, the plugin uses the palette and prints a warning.

## Settings

For a config folder that is not `~/.config/herdr-app`, set it in
`themectl.toml`:

```toml
[herdr]
config_dir = "$HERDR_APP_HOME"
```

Use this only together with the `HERDR_APP_HOME` variable. The app finds
its window through that variable, so both must name the same folder. The
variable must also be set where the themectl schedule job runs.

## Turning it off

When the plugin no longer applies (for example `palette = "never"` and a
theme without a `herdr` section), it removes `themes/themectl.json`. The app
then shows a builtin theme. `herdr-app status` can keep the message "there
is no themes/themectl.json" after a later apply; the colors are right again.
