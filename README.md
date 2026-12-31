# Stone Revamped (Plasma 6)

Adaptation of [Stone](https://github.com/ddh4r4m/Stone) for Plasma 6.8.

The Global Theme includes a bottom panel with Kickoff/Alt+F1, a compact
right-side widget column and a bundled 70-image slideshow. See the
[layout preview](contents/previews/preview.png).

## Build the package

`install.sh` builds the Global Theme and companion Plasma Style archives
from this repository. It does not install files, change the running desktop
or apply a layout.

```bash
./install.sh
```

This creates `../Stone-3.17.tar.gz` (Global Theme) and
`../Stone-Plasma-3.17.tar.gz` (Plasma Style). Both versions must match.
For installation from local files, install the style first:

```bash
kpackagetool6 -t Plasma/Theme -i ../Stone-Plasma-3.17.tar.gz
kpackagetool6 -t Plasma/LookAndFeel -i ../Stone-3.17.tar.gz
```

Use `-u` instead of `-i` to upgrade an already installed package. These
commands install packages, but do not apply or reset the desktop layout.

The Global Theme declares the Stone color scheme, Stone Revamped Plasma
Style (KDE Store 2385962), Tela icons, Plasma Audio Visualizer (KDE Store
2299506), and Stone Cursor Nordic Orange (2385961) as KDE Store
dependencies, so Get New downloads them together with the theme. The broken
external wallpaper dependency is not used; all slideshow images are bundled.

Publish `Stone-3.17.tar.gz` in **Global Themes (Plasma 6)**. Do not upload
the GitHub source archive as the Store package.

## Apply

**One-time manual prerequisites** (a Global Theme cannot install these):

1. **Darkly** Qt style: `paru -S darkly` on Arch/CachyOS, or the packages
   linked from its KDE Store entry. It provides Dolphin's translucent Places
   sidebar. Without it KDE falls back to another application style.
2. **Audio visualizer runtime**: `paru -S plasma6-applets-kurve` (or `cava`
   plus the widget's C++ plugin — avoids the insecure WebSocket fallback, see
   [Audio visualizer](#animated-audio-spectrum)).

The cursor and companion Plasma Style are content dependencies, not system
packages. Once the Plasma Style's Store ID is connected as described above,
Get New installs both automatically; users do not apply patches or copy SVGs.

In **System Settings > Colors & Themes > Global Theme**, select **Stone
Revamped**. Choose **Appearance settings** and **Desktop and window layout**
for the full setup. **The layout option replaces your current panels and
widgets.** Log out and back in once so KWin loads the translucency settings.

| Option | Applies |
| --- | --- |
| Appearance settings | Colors (`contents/colors`), Darkly style and window decoration, Plasma style, icons, cursor name, splash |
| Desktop and window layout | Panel, widgets, slideshow, lock-screen image, Darkly opacity, KWin translucency and blur, Konsole profile |

Plasma reads only a fixed set of keys from `contents/defaults`. The layout
script therefore writes the remaining settings to `darklyrc`, `kwinrc`,
`konsolerc` and `kscreenlockerrc`. It runs no commands and makes no network
requests.

If the CPU and memory charts are blank immediately after applying, restart
Plasma Shell (`systemctl --user restart plasma-plasmashell.service`) or log
out and back in. This is only needed on first layout creation.

### Konsole

The layout script creates the **StoneImage** color scheme and profile in
`~/.local/share/konsole/` and makes the profile the default for new windows.
Other profiles are not changed; applying the layout updates the theme-owned
StoneImage files. The original background picture stays in
`contents/slideshow/19 - Wuthering Waves - Scarlet Parasol.png`, at 20%
wallpaper opacity without pre-darkening. No manual file copying is needed.
Edit `contents/konsole/StoneImage.colorscheme` to change colors or opacity.

## Wallpaper slideshow

The package includes 70 images in `contents/slideshow/`, numbered continuously
00–69. The former Serial Experiments Lain - Signal and Samurai - Crimson Sun
images have been removed, and the remaining collection has been renumbered.
The Stone original remains `00 - Stone - Original.png` for the lock screen.

Images 34–49 add anime night scenes, rain, Japanese streets and lo-fi interiors.
Images 50–59 feature ten well-known anime series: Cowboy Bebop, Vinland Saga,
One Piece, Attack on Titan, Demon Slayer, Jujutsu Kaisen, Berserk, Bleach,
Fullmetal Alchemist and Akira. Images 60–69 add Hyprland/rice-style
wallpapers from HyDE and D3Ext, including pixel art and muted night scenes.
Native resolutions and downloaded image bytes are preserved. Sources,
dimensions and checksums for additions 26–69 are recorded in
`contents/slideshow/sources.json` and included in the archive.

These fan-art additions are collected for personal desktop use. Their presence
in a rice/wallpaper repository does not establish permission to redistribute
third-party artwork. Verify individual artist permissions before uploading
these images to KDE Store or another public release.

Applying **Desktop and window layout** configures `org.kde.slideshow` on
each display in the current activity. Each screen shuffles independently
every 15 minutes; no separate wallpaper download is needed. Stone retains
its fixed dark palette and gold accents.

To use your own images, put them in
`~/.local/share/stone/slideshow/` (or `$XDG_DATA_HOME/stone/slideshow/` if
set). Reapply the layout for path changes to take effect.

For a personal-only rotation, include a real image file named
`Stone - personal anchor.png` (or `.jpg`, `.jpeg`, or `.webp`) in that
folder. The collection's `00 - Stone - Original.png` also works as an
anchor. Do not use a symbolic link. If no anchor exists, Stone mixes the
personal folder with the bundled folder, so an empty personal folder cannot
cause a blank slideshow. If neither folder exists, Stone uses its bundled
static artwork. System wallpapers are not added to the rotation.

## Widgets and icons

The panel clock uses an explicit 11-point font and enables the installed
`astronomicalevents` and `holidaysevents` calendar plugins when the layout is
applied. Astronomical Events requires KDE Plasma Add-ons; Holidays comes with
Plasma Workspace. Holiday regions follow the plugin's existing/default region;
change them in Digital Clock Settings > Holidays.

The complete companion style lives in `plasma-style/StoneRevamped/`, in
this repository, and is shipped as `Stone-Plasma-3.17.tar.gz`. It already
includes the calendar focus fix and gold selection/hover SVGs; users do not
apply `calendar-focus.patch`. That patch is retained only as a record of the
changes to the original Stone SVGs.

The Global Theme selects the companion style by ID `StoneRevamped`, not the
old `Stone` style. Both packages use that ID in their separate KPackage
namespaces. The style preserves the original author's LGPL license declaration
and credits Dharam Dhurandhar and loveshadow. The selection and hover fills
are gold at 25% opacity (35% while selected and hovered). Kickoff's standard
keyboard selection/focus behavior is intentionally unchanged.

The weather station defaults to Dublin, as in the reference. Right-click it
and choose **Configure Weather Report** to change it. Memory and total CPU
usage appear side by side beneath the weather, with Media Player below for
MPRIS-compatible players. The panel does not include an Activity Bar.
The widget column uses compact geometry and Stone's translucent card background
to reduce the standard background's large internal margins.

### Animated audio spectrum

The layout adds [Plasma Audio Visualizer](https://store.kde.org/p/2299506)
(`luisbocanegra.audio.visualizer`, tested configuration schema: 3.6.1) below
the Media Player. It uses rounded 2-pixel bars with 2-pixel gaps, a smooth
bronze/gold/cream gradient, a transparent background and 60 fps. The final
preset uses stereo output with reverse enabled, 30–1000 Hz, noise reduction
70 and automatic sensitivity 1. It hides when silent and pauses for fullscreen
windows. It monitors the default output through PulseAudio/PipeWire-Pulse,
not the microphone. The
built-in Media Player remains responsible for track metadata and controls;
the spectrum reacts to all audio on that output, not just the selected player.

CAVA is always required — it produces the spectrum data. The recommended
AUR package installs it together with the C++ plugin, which drives CAVA
directly with QProcess:

```bash
paru -S plasma6-applets-kurve
# or: sudo pacman -S --needed cava
#     plus the widget's C++ plugin built from the project repository
```

**Security note.** Without the C++ plugin, the KDE Store widget falls back to
a Python/WebSocket bridge: Plasma Shell listens on a random local port and a
received message is interpolated into a shell command (`kill -TERM ${pid}`)
without validation — any local process (or a web page that finds the port)
could inject a command. Installing the plugin removes the WebSocket path
entirely; no local listener is opened. If you keep the Store-only widget,
install its plugin from the project repository.

The Global Theme declares the widget as a KDE Store dependency; it does not
bundle the third-party applet or install system packages. If the download
fails, install it through Add Widgets > Get New Widgets > Plasma Audio
Visualizer by Luis Bocanegra before applying the layout.
If the widget is absent the layout skips the spectrum instead of adding a
broken applet. Installing the widget afterwards does not automatically add
it to an existing desktop. Applying Desktop and window layout adds it on the
primary display; Appearance settings alone does not add widgets.

Applying **Desktop and window layout** also enables KWin's built-in
**Translucency** effect for non-fullscreen windows. Small dialog windows,
context menus and combo-box popups use 90% opacity; windows use 75% while
being moved or resized. Normal active and inactive windows remain 100%
opaque. Adjust it in **System Settings > Desktop Effects > Translucency**.

Stone uses the same Tela icon theme selected by the original. Its default
folders are blue; folder color variants and individual application icons can
differ from screenshots.

## Lock screen, login screen and splash

Applying **Desktop and window layout** automatically sets the Meta+L lock
screen to the bundled `contents/slideshow/00 - Stone - Original.png`.
The layout script selects `org.kde.image` and writes the installed image's
file URL to `[Greeter][Wallpaper][org.kde.image][General]` in
`kscreenlockerrc`. It replaces a previously selected lock-screen image,
but leaves lock timing, passwords and authentication settings unchanged.
No separate `wallpapers/Stone` package or post-install command is needed.
This also works when the archive is installed by KDE Store; **Appearance
settings alone does not run the layout script** on Plasma 6.8.
Installing with KPackage alone likewise does not apply the theme. After
installation, apply the theme and its layout in Global Theme, then press
Meta+L. Removing the theme later also removes this image; choose another
lock-screen image before uninstalling it.

A Global Theme cannot directly install a separate wallpaper package or set
the system-wide Plasma Login Manager background. To use Stone on the login
screen, set **System Settings > Login Screen > Appearance > Image > Add**
to `contents/slideshow/00 - Stone - Original.png`, then apply and
authenticate in KDE's administrator prompt. The login manager stores its own
copy, so changing Stone will not update it.

**Sync Plasma settings** on that page copies settings such as the cursor
name and colors, but not the cursor files. The login screen can only use a
cursor installed system-wide in `/usr/share/icons`. On SDDM systems, use
the SDDM theme's background setting instead.

The splash appears after login and closes as soon as Plasma is ready. Its
animations do not add a minimum display time, so a short splash is normal.

## Cursor theme

Stone Cursor Nordic Orange adapts the GPL-3.0 Nordic cursors by EliverLara with
orange accents. The Global Theme selects the cursor by name only; the files
are a separate package, `Stone-Cursor-Nordic-Orange.tar.gz`, kept outside this
folder with its source and license.

The published cursor is Store item 2385961, declared through
`kns://xcursor.knsrc/api.kde-look.org/2385961` in the Global Theme's
`X-KPackage-Dependencies`. Get New can install it as a dependency. For local
archive installations, use **Cursors > Install from File** first if it is not
already installed. The selected cursor folder ID is `Stone-Cursor-Nordic-Orange`.

## Publish a release

Keep the package ID `StoneRevamped` for updates. Increase the version in
`metadata.json` and both style metadata files under `plasma-style/StoneRevamped/`,
then run `./install.sh`. Publish the style archive first; add its real Store
dependency to the Global Theme before publishing the Global Theme archive.
Test **Get New** in a clean profile after publishing. Updating GitHub alone
does not update the Store listing.

The package includes the non-hidden JPEG, PNG and WebP files directly in
`contents/slideshow/`, including any you add there. Rebuild the archive
after changing that folder. Only publish artwork you have permission to
redistribute; a public wallpaper link is not a redistribution license.
