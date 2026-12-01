<p align="center">
    <img src="build/icon.svg" alt="" width="128" />
</p>

<h1 align="center">Hearth</h1>

<p align="center">A custom Discord desktop app, forked from <a href="https://github.com/Vencord/Vesktop">Vesktop</a>.</p>

**Main features**:

- Vencord preinstalled
- Much more lightweight and faster than the official Discord app
- Linux Screenshare with sound & wayland
- Game capture on Linux: share a fullscreen game without losing direct scanout
- Much better privacy, since Discord has no access to your system
- Global keybinds, including push to talk (see [Global Keybinds](#global-keybinds))

## Installing

- **Windows, macOS, AppImage, deb, rpm**: download the latest build from the
  [releases page](https://github.com/hearthdesktop/hearth/releases)
- **Arch Linux** (AUR): `yay -S hearth-bin`
- **Fedora** (COPR): `sudo dnf copr enable umceko/hearth && sudo dnf install hearth`
- **Nix**: `nix run github:hearthdesktop/hearth`, or add the flake to your configuration and install
  `inputs.hearth.packages.${pkgs.system}.default`

Coming from Vesktop? On its first launch Hearth copies your Vesktop data over, so you stay logged in and keep your
settings. Your Vesktop install is left untouched.

## Global Keybinds

Configure them in the Hearth settings, or from Discord's Keybinds and Voice & Video settings.

- **Windows, Linux (X11)**: Bind any keys or mouse buttons in the Hearth keybind settings
- **macOS**: Same as above, but Hearth needs the Accessibility permission
- **Linux (Wayland)**: Wayland doesn't let apps listen to global input. Enable global shortcuts in the Hearth keybind settings and assign them in your system settings. This requires a desktop that supports the GlobalShortcuts portal, like GNOME or KDE

You can also trigger actions from other programs, for example your compositor's keybinds:

```sh
hearth --run-shortcut toggleMute
# Append :down or :up to only press or release, e.g. for push to talk
hearth --run-shortcut pushToTalk:down
hearth --run-shortcut pushToTalk:up
```

For lower latency, send the same commands as lines to the socket at `$XDG_RUNTIME_DIR/hearth.sock`:

```sh
echo "run-shortcut pushToTalk:down" | socat - UNIX-CONNECT:$XDG_RUNTIME_DIR/hearth.sock
```

Run `hearth --help` to see all actions.

## Building from Source

You need to have the following dependencies installed:

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org/en/download)
- pnpm: `npm install --global pnpm`

Packaging will create builds in the dist/ folder

```sh
git clone https://github.com/hearthdesktop/hearth
cd hearth

# Install Dependencies
pnpm i

# Either run it without packaging
pnpm start

# Or package (will build packages for your OS)
pnpm package

# Or only build the Linux Pacman package
pnpm package --linux pacman

# Or package to a directory only
pnpm package:dir
```

## Building LibHearth from Source

This is a small C++ helper library Hearth uses on Linux to emit D-Bus events. By default,
prebuilt binaries for x64 and arm64 are used.

If you want to build it from source:

1. Install build dependencies:
    - Debian/Ubuntu: `apt install build-essential python3 curl pkg-config libglib2.0-dev`
    - Fedora: `dnf install @c-development @development-tools python3 curl pkgconf-pkg-config glib2-devel`
2. Run `pnpm buildLibHearth`
3. From now on, building Hearth will use your own build

## Game Capture (Linux)

Sharing your screen normally goes through the desktop portal, which makes the compositor
composite and copy every frame. On a fullscreen game that costs you direct scanout, and the
framerate drop is often severe.

Game capture instead reads frames from the game's own swapchain, so the compositor is never
involved. It needs [obs-vkcapture](https://github.com/nowrep/obs-vkcapture) installed and the
game started with the capture layer loaded:

- Steam launch options: `OBS_VKCAPTURE=1 %command%`
- Anything else: `obs-gamecapture <program>`

Once a game is running that way, hitting Go Live offers it as a source alongside the usual
screens and windows. The layer only loads at process start, so a game that was already running
has to be restarted to show up.

Only one program can consume the capture socket at a time. Hearth only holds it while you're
picking a source or actively sharing, and lets go shortly afterwards, so OBS can capture normally
the rest of the time. While a Hearth game share is running, OBS' own Game Capture won't find
anything, and vice versa. Turning off Settings -> Game Capture releases it outright.

### Building vkcapture from Source

Prebuilt binaries for x64 and arm64 are used by default. To build it yourself:

1. Install build dependencies:
    - Debian/Ubuntu: `apt install build-essential python3 curl pkg-config libegl1-mesa-dev libgles2-mesa-dev`
    - Fedora: `dnf install @c-development @development-tools python3 curl pkgconf-pkg-config mesa-libEGL-devel mesa-libGLES-devel`
2. Run `pnpm buildVkCapture`
3. From now on, building Hearth will use your own build

## License

Hearth is licensed under the GNU General Public License v3.0 or later, like Vesktop. See [LICENSE](LICENSE).
