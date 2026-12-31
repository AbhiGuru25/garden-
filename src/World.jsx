import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, DepthOfField } from '@react-three/postprocessing'
import { useEffect, useRef } from 'react'
import { Terrain, Grass, SpriteFlowers, LeafSprites, SpriteScale, Sky, Clouds, SUN, FOG } from './world/Landscape'
import { Pollen, DriftingPetals, LightRays } from './world/Atmosphere'
import Flowers from './flowers/Flowers'
import PhotoFlowers from './garden/PhotoFlowers'
import Butterflies from './creatures/Butterflies'
import Rabbits from './creatures/Rabbits'
import CameraDirector from './camera/CameraDirector'
import { windUniforms } from './shaders/wind'
import { live, useValley } from './store'
import { REEL, reel, tod } from './night/tod'
import { NightGrade } from './night/NightGrade'
import Fireflies from './night/Fireflies'
import NightFlowers from './night/NightFlowers'
import FireflyHearts from './night/FireflyHearts'
import DayNightFlowers from './night/DayNightFlowers'
import RealGrass from './night/RealGrass'
import { ReelDriver, ReelPlayer, ReelCamera, resetDayTime, updateOverlay } from './night/Reel'
import * as THREE from 'three'

const QUALITY = {
  low: { flowers: 0.4, grass: 32000, realGrass: 35000, sprites: 85000, leaves: 45000, butterflies: 12, shadows: 512, dof: false, msaa: 0, fireflyText: 3800 },
  medium: { flowers: 0.7, grass: 100000, realGrass: 110000, sprites: 260000, leaves: 160000, butterflies: 18, shadows: 2048, dof: false, msaa: 2, fireflyText: 6000 },
  high: { flowers: 1, grass: 140000, realGrass: 200000, sprites: 380000, leaves: 240000, butterflies: 24, shadows: 2048, dof: true, msaa: 4, fireflyText: 7500 },
}

function Clock({ isReel }) {
  useFrame((_, dt) => {
    live.time = isReel ? 40 + reel.t : live.time + Math.min(dt, 0.05)   // reel mode: time comes from the frame number
    windUniforms.uTime.value = live.time
    if (isReel) updateOverlay(reel.t)
  }, -10)
  return null
}

const SUNSET_C = new THREE.Color('#ff7a4a'), MOON_C = new THREE.Color('#bcd0ff')
/** warm sun whose shadow frustum follows the camera (rabbits and butterflies cast soft shadows) */
function Sun({ mapSize }) {
  const light = useRef()
  useFrame(({ camera }) => {
    const l = light.current
    if (!l) return
    l.target.position.set(camera.position.x, camera.position.y - 1, camera.position.z - 6)
    l.position.copy(l.target.position).addScaledVector(SUN, 40)
    l.target.updateMatrixWorld()
    const n = tod.uNight.value, d = tod.uDusk.value
    l.intensity = 2.3 * (1 - 0.35 * d) * (1 - 0.25 * n)
    l.color.set('#ffb877').lerp(SUNSET_C, d).lerp(MOON_C, n)
  })
  return (
    <directionalLight
      ref={light} intensity={2.3} color="#ffb877" castShadow
      shadow-mapSize={[mapSize, mapSize]} shadow-bias={-0.0004} shadow-normalBias={0.02}
      shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-camera-near={1} shadow-camera-far={90}
    />
  )
}

const FX = new URLSearchParams(window.location.search).get('fx') !== '0' // ?fx=0 turns off post effects (debugging)

export default function World({ quality = 'high', onReelEnd }) {
  const q = QUALITY[quality] || QUALITY.high
  const phase = useValley((s) => s.phase)
  const fromReel = useValley((s) => s.fromReel)
  const isReel = REEL || phase === 'reel'
  const { scene } = useThree()

  useEffect(() => {
    if (!isReel) resetDayTime(scene)
  }, [isReel, scene])

  return (
    <>
      <Clock isReel={isReel} />
      <SpriteScale />
      <fog attach="fog" args={[FOG.color, FOG.near, FOG.far]} />
      <hemisphereLight args={['#ffd9b4', '#4f6a2a', 1.05]} />
      <Sun mapSize={q.shadows} />
      <Sky />
      <Clouds />
      <Terrain />
      <Grass count={q.grass} />
      {isReel && !location.search.includes('nog') && <RealGrass blades={q.realGrass} />}
      <LeafSprites count={q.leaves} />
      <SpriteFlowers count={q.sprites} />
      {/* hand-built 3D species are now a supporting cast; the photo library leads */}
      {!isReel && <Flowers density={q.flowers * 0.5} />}
      <PhotoFlowers quality={quality} />
      {!isReel && <Rabbits />}
      {!location.search.includes('nob') && <Butterflies count={q.butterflies} />}
      <Pollen />
      <DriftingPetals />
      <LightRays />
      {isReel ? (
        <>{REEL ? <ReelDriver /> : <ReelPlayer onFinish={onReelEnd} />}<ReelCamera /></>
      ) : (
        <CameraDirector skipIntro={fromReel} />
      )}
      {isReel && <DayNightFlowers />}
      <NightFlowers />
      <Fireflies />
      {isReel && <FireflyHearts maxText={q.fireflyText} />}
      {FX && <EffectComposer multisampling={q.msaa}>
        {q.dof ? <DepthOfField worldFocusDistance={4.5} worldFocusRange={9} bokehScale={2.2} /> : <></>}
        <NightGrade />
        <Bloom mipmapBlur luminanceThreshold={0.82} luminanceSmoothing={0.25} intensity={0.45} radius={0.65} />
        <Vignette eskil={false} offset={0.35} darkness={0.42} />
      </EffectComposer>}
    </>
  )
}
