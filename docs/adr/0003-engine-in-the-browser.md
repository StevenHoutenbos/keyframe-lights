# Draw the Timeline with an engine in the browser, corrected by the backend

The panel redraws a whole day for every light while a keyframe or a brightness is dragged, and the year chart needs a Solar Keyframe's time for every day of the year. Asking Home Assistant for each step made dragging lag. So `frontend/src/engine.ts` and `color.ts` port the parts of the Python engine that place keyframes and blend Scenes, and the panel draws from those at once. It then asks `keyframe_lights/evaluate`, and that answer replaces the browser's one.

The Python engine stays the reference: it alone drives the lights, and validation is only done there.

## Consequences

- A change to blending, colour, Pinning or solar times in Python needs the same change in `frontend/src`. `frontend/test/engine.test.ts` compares the port with stored answers of the Python engine (`test/fixtures/evaluate.json`).
- Sun times use a simpler formula in the browser and can differ by a minute until the backend answers.
