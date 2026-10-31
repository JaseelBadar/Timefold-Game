# TIMEFOLD — room films

Twenty-four authored shots, each supplied as a desktop **1920 × 1080** and portrait **720 × 1280** H.264 MP4. Each is eight seconds at 24 frames per second, silent and circular. The interface continues to animate independently of the film's cinematic frame rate. Only the current shot is requested; there is one video element and no background preloader.

These are offline 2.5D compositions, not downloaded stock footage or a new room design. They retain TIMEFOLD's approved `public/proof` artwork. The existing 1536 × 1024 source plates are cropped and resampled for full-HD delivery; this is **not native 4K photography**. No new remote images, recordings, copyrighted film clips, runtime AI or paid service is used. Original procedural rain, window shadows, reflected light, pendulums, brass mechanisms and iris movement are authored in `scripts/render-backgrounds.py`. The photographic art's existing provenance remains in `docs/design`; this pass does not claim that pre-existing artwork was newly photographed.

## Shot direction

| Screen              | Shot and movement                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| Home                | Broad 1986 room, rain at the window, warm electrical light, slow pendulum and closed camera path |
| Create / join       | Separate close views of the warm workbench drive and aged receiver                               |
| Introduction        | Three year-specific shots: tungsten pendulum, aging drive and abandoned window shutters          |
| Lobby               | Wide 2026 room with coupled foreground clockwork                                                 |
| Power, each year    | Dark electrical cabinet, moving drive and restrained light variation                             |
| Wall, each year     | Closer wall framing and mechanical shutter                                                       |
| Sequence, each year | Door-side lens and rotating iris                                                                 |
| Escape, each year   | Door threshold and changing light through the foreground                                         |
| Relay               | Close receiver with a slowly answering analog needle                                             |
| Settings            | Close lens mechanism beside the room's lamp                                                      |
| Recovery            | Rain-darkened receiver; readable fallback if offline media is unavailable                        |
| Paused              | Abandoned-room pendulum; Still Scene remains an independent comfort choice                       |
| Ending              | Warm light across the last year's threshold                                                      |

All periods close mathematically at eight seconds. The encoder puts the MP4 header first for streaming start. Films contain no audio; the existing score, era ambience and interaction engine continue to own sound and their independent 50% defaults.

## Lifecycle and accessibility

`FilmBackdrop` chooses from real screen/era/connection state, the visible entry form and open dialogs. It observes transitions, never computes frames in React. Chapter, stage and dialog changes replace the sole media source. A 650 ms opacity reveal covers first decoding; there is no second video decoding concurrently. Older rejected `play()` promises cannot mark a newer source failed.

Muted inline playback attempts to start without a sound gesture. If a browser refuses video playback, the approved room poster and restrained CSS window shadow remain; a later interaction or online event retries. There is no loading screen and gameplay never waits for media. Offline recovery may necessarily show this fallback until the connection returns.

Hidden tabs pause the decoder and do not fetch a new scene. Still Scene and system reduced motion release the source entirely, including on the first visit, so they make no film requests. Phone-width screens select the portrait encoding. No per-frame JavaScript, canvas, shader, new WebSocket messages, alarms, room writes or runtime dependency is added. Actual GPU hardware decoding and battery impact remain device-dependent.

## Reproduction and evidence

Build tools only: Python 3, Pillow, NumPy, SciPy and FFmpeg with libx264 on `PATH`. The renderer also recognizes the ignored local FFmpeg development binary. These tools are not shipped to the browser or needed for the normal Node build.

```
python scripts/render-backgrounds.py --workers 2
python scripts/validate-backgrounds.py
```

`public/motion/manifest.json` records each file's dimensions, exact byte count, frame count, camera framing and SHA-256. `validation.json` records complete decoding, actual image change and the loop-boundary difference relative to ordinary adjacent frames. Browser regressions verify decoded playback, scene selection, phone media, visibility, comfort preferences, recovery after rejected playback and the real multiplayer stages. Headless results do not establish physical phone/Safari performance or artistic acceptance.

## Evolved era plates — 31 October 2026

1986 remains the approved original. The 2026 and 2066 lit/dark WebP plates were produced with the built-in image generation editing tool using that original as the spatial reference. This is AI-assisted image editing, not photography or licensed stock. Prompts required the same window, nine wall covers, desk, lens, lamp and door positions. 2026 adds insulated conduits, a diagnostic tablet and electronic lock; 2066 uses ceramic/titanium instruments, dark glass, fiber conduits, solid-state work surfaces and an advanced optical iris. Dark variants remove electrical illumination while retaining the composition. These plates are 1536 × 1024; full-HD films are resampled derivatives, not native 4K assets. Some fine surface details differ between powered/unpowered variants.

Source generation identifiers: 2026 lit `exec-44508ae5-3156-43ab-ba9b-bc4a9acf8369`; 2066 lit `exec-d44b857c-7e3a-4631-ae3f-90afa6b366b1`; 2026 dark `exec-825482e8-82b2-4a35-9575-15d6373aed2e`; 2066 dark `exec-d83008c8-5155-4115-aa1c-f163bc4414f0`. Original generated PNGs are retained in the local generation output; optimized WebPs are the shipped source plates. FFmpeg quality 90 conversion is reproducible from those PNGs. The existing offline renderer supplies physical rain, light, clockwork and lens motion; no runtime generation or streaming is involved.
