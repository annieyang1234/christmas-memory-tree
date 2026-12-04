# Christmas Memory Tree

Interactive emerald and champagne-gold Christmas tree built with React, TypeScript and Three.js.

## Run locally

Requires Node.js and npm.

```sh
npm ci
npm run dev -- --port 5178
```

Open http://127.0.0.1:5178/ . Production build: `npm run build`.

## Features

Layered gold filaments, restrained particle lighting, pointer interaction, automatic rotation and inertial hand control. Enable camera through the hand icon. Circle your index finger to rotate, make a fist then open your hand for fireworks, or move an open palm for the flying sleigh. Camera preview can be dragged/resized. Fullscreen and music seeking are supported.

Camera processing happens locally in a worker, with bundled model and WASM. Camera access requires localhost or HTTPS. Audible autoplay may require a first click.

## Photos

This public version contains NO personal photos, photo dates, original inventory, or screenshots. `public/memories.json` is intentionally empty. The tree, effects and music still work. To add your own photos locally, put JPEGs in `public/photos/` and thumbnails of the same filenames in `public/thumbs/`. Add entries to `public/memories.json`:

```json
[{"id":0,"file":"photos/example.jpg","date":null,"width":1920,"height":1080}]
```

The photo folders are ignored by Git. Do not commit a private photo inventory.

## Music and third-party assets

The included recording is Mariah Carey — All I Want For Christmas Is You, provided by the project owner. Music rights remain with the respective rights holders; its inclusion does not grant a redistribution license. Replace or remove the MP3 for uses requiring rights you do not hold.

MediaPipe and the bundled hand model retain their upstream notices; see `public/THIRD_PARTY_NOTICES.txt` and `public/licenses/`. No license to third-party music is granted by this repository.

## Hosting

The app currently expects the domain root (`/`). Repository-subpath hosting requires configuring asset URLs first.

## Recording layouts (2026-12-04)

The default URL preserves the landscape scene and adjustable camera frame. Add `?layout=portrait` for a centered 9:16 recording stage: camera in the upper third, tree in the lower two thirds. Landscape camera placement is stored separately and is not overwritten by portrait mode. Record the central portrait region for vertical video.

The current opening is driven by index-finger circles, followed by a bottom-up rotating reveal. Random photos follow rotation speed; two open palms pause the tree and hide photos. Hand skeletons show all 21 joints. Public photo inventory remains empty.
