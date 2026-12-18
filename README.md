# Abyssal

A live ASCII wallpaper for macOS. A deep-sea research station glows in the dark as jellyfish pulse past its lights. Watch for a ray crossing the water through the marine snow.

![Turquoise jellyfish drift through a field of marine snow above an illuminated deep-sea station.](docs/abyssal.png)

**[Download Abyssal for Mac](https://github.com/tsieck/abyssal/releases/latest/download/Abyssal-macOS.zip)** · [20-second preview with sound](https://github.com/tsieck/abyssal/releases/download/v1.0.0/Abyssal-Preview.mp4) · [Release notes](https://github.com/tsieck/abyssal/releases/latest)

## Get started

The download runs on **Apple silicon Macs with macOS 13 or later**. It’s signed with Developer ID and notarized by Apple. The notarization ticket is included for offline verification.

Unzip the download and move **Abyssal.app** to Applications. macOS may ask you to [confirm the first launch](https://support.apple.com/en-us/102445).

Open Abyssal and click the **jellyfish icon** in the menu bar. If the icon is hidden, open the app again from Finder to bring up the controls. Sound starts on first launch.

## Explore the station

- Use **Drift speed** to slow the motion to 0.60× or speed it up to 1.40×. The audio continues at its own pace.
- **Marine snow** changes the number of particles suspended in the water. Set it to zero for a clear view of the station.
- Use **Station** to adjust the air circulation and the soft hum of the hull. **Ocean** controls the underwater swell, clicks and occasional distant calls. These sounds are synthesized.

## Wallpaper and sound

- Adjust **Brightness** to make desktop icons easier to read. The wallpaper lets clicks pass through to Finder.
- Pause the picture with the button on the preview, or turn off **Live wallpaper** to keep only the sound. **Sound** mutes or restores the mix without changing the picture.
- In **Settings**, choose Coarse, Balanced or Fine ASCII detail. Turn off **All displays** to use just the main screen. **Open at login** is optional and starts off.
- The scene normally runs at 30 fps. **Save energy at 15 fps** or macOS Low Power Mode reduces the frame rate. Rendering pauses when the scene is fully covered and the controls are closed.

Abyssal saves your settings locally. Right-click the menu bar icon for quick controls. **Quit Abyssal** stops playback and removes the scene. Your system wallpaper stays unchanged.

## Build on a Mac

Use Xcode or its Command Line Tools for the Swift compiler and macOS SDK. After cloning, the included artwork and sound files let you build offline.

```sh
git clone https://github.com/tsieck/abyssal.git
cd abyssal
./build.sh build
open "build/Abyssal.app"
```

The script builds for the current Mac architecture, applies an ad hoc signature for local use, and creates `build/Abyssal-macOS.zip` alongside the app. Use a fresh output folder for another build, such as `./build.sh build/next`.

Public releases go through a separate [signing and notarization process](docs/releasing.md).

## Edit the scene and sound

`Scene/station.js` draws the research station. `Scene/art.js` animates the jellyfish, passing rays and suspended particles. The WebGL shader in `Scene/glyphs.glsl` converts the scene to ASCII. `Audio.swift` plays one stereo mix across all displays.

Regenerate only the assets you changed, then rebuild the app. The first two commands need Node.js. No additional packages are required.

- `node Scene/build.mjs` rebuilds `Resources/Scene.html`. Open it in a browser to preview the picture.
- `node Sound/render.mjs` regenerates the stereo files in `Resources/audio/`.
- `swift Icon.swift` redraws the app icon and menu bar symbol.

## Native checks

Quit Abyssal and run these commands in a logged-in Mac desktop session from the source folder.

```sh
./build.sh checks check
mkdir -p captures
cd captures
"../checks/Abyssal.app/Contents/MacOS/Abyssal" --verify-wallpaper
```

The diagnostic app uses separate settings, opens the controls and plays quiet audio. It checks the desktop view, preview, animation, marine snow density, brightness, pause and audio controls. It writes snapshots of its own scene and controls into `captures/`, prints its results and exits automatically.
