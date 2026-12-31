import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import World from './World'
import Overlay from './ui/Overlay'
import { REEL, CODE, SCENE_H } from './night/tod'
import { CodeEditor } from './night/CodeEditor'
import { ReelOverlay } from './night/Reel'

const params = new URLSearchParams(window.location.search)
const isRender = params.has('render')
const isMobile =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(pointer: coarse)').matches ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    Math.min(window.innerWidth, window.innerHeight) <= 768)
const isPortrait = typeof window !== 'undefined' && window.innerWidth < window.innerHeight

// ?q=low | medium | high. Defaults to 'low' (mobile-tuned) on phones so it stays smooth and won't crash WebGL.
const quality = params.get('q') || (isMobile ? 'low' : 'high')
const maxDpr = quality === 'low' ? 1.25 : quality === 'medium' ? 1.5 : 1.75
const baseFov = CODE ? 48 : isPortrait ? 68 : 55

export default function App() {
  const [lost, setLost] = useState(false)
  return (
    <>
      <div style={CODE ? { position: 'fixed', left: 0, top: 0, width: '100%', height: SCENE_H } : { position: 'fixed', inset: 0 }}>
      <Canvas
        frameloop={REEL ? 'never' : 'always'}
        shadows={quality !== 'low'}
        dpr={[1, maxDpr]}
        gl={{
          preserveDrawingBuffer: isRender,
          antialias: false,
          powerPreference: quality === 'low' ? 'default' : 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={{ fov: baseFov, near: 0.05, far: 2000, position: [26, 46, 118] }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setLost(true) }, false)
          gl.domElement.addEventListener('webglcontextrestored', () => setLost(false), false)
        }}
      >
        <Suspense fallback={null}>
          <World quality={quality} />
        </Suspense>
      </Canvas>
      </div>
      {lost && (
        <div style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', background: '#111622', color: '#fff', fontFamily: 'Manrope, system-ui, sans-serif', textAlign: 'center', padding: 24, zIndex: 50 }}>
          <div>
            <div style={{ fontSize: 22, marginBottom: 8 }}>Happy New Year</div>
            <div style={{ opacity: 0.75, fontSize: 14, marginBottom: 16 }}>Graphics memory ran low — tap below to reload the garden.</div>
            <button onClick={() => window.location.reload()} style={{ padding: '10px 20px', borderRadius: 999, border: '1px solid rgba(255,255,255,.4)', background: 'rgba(255,255,255,.15)', color: '#fff', fontSize: 14 }}>Reload garden</button>
          </div>
        </div>
      )}
      {CODE && <><style>{'html,body,#root{background:#000 !important}'}</style><CodeEditor /></>}
      {REEL ? <ReelOverlay /> : <Overlay />}
    </>
  )
}
