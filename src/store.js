import { create } from 'zustand'
import { EXPLORE_ONLY } from './night/tod'

// tiny shared state for UI <-> 3D. Per-frame values live in refs/uniforms, never here.
export const useValley = create((set) => ({
  phase: EXPLORE_ONLY ? 'explore' : 'reel',  // '/' plays the 20s reel once, then transitions to 'explore'
  fading: false,       // soft curtain fade during reel <-> explore transitions
  fromReel: false,     // skip the extra 8s explore intro right after finishing the reel
  started: false,      // intro flight finished
  scrolled: 0,         // 0..1 journey progress (coarse, for the UI)
  focus: null,         // { name, latin, position } while exploring a flower
  sound: false,
  set: (p) => set(p),
}))

// per-frame shared values (no React re-renders)
export const live = {
  time: 0,
  pointer: { x: 0, y: -100, z: 0, active: 0 },
  flowerHeads: [],     // [{ x, y, z, type, scale }] — butterflies land on these, clicks pick them
  headSets: {},        // flowerHeads is the union of these (3D flowers + photo flowers)
  moveDir: 0,          // -1 backward, +1 forward (while holding UI buttons)
  zoomDir: 0,          // -1 zoom in, +1 zoom out (while holding UI buttons)
  cam: null,           // { step(dp), zoom(dz), reset() } registered by CameraDirector
}
export function setHeads(key, list) {
  live.headSets[key] = list
  live.flowerHeads = Object.values(live.headSets).flat()
}
