import { useValley, live } from '../store'
import { setAmbience } from '../audio/ambience'

const Icon = {
  soundOn: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" /></svg>,
  soundOff: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" /></svg>,
  full: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" /></svg>,
  fwd: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" strokeWidth="2" /></svg>,
  back: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" fill="none" strokeWidth="2" /></svg>,
  zoomIn: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" strokeWidth="2" /></svg>,
  zoomOut: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" fill="none" strokeWidth="2" /></svg>,
  reset: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.5M4 4v4.5h4.5" fill="none" strokeWidth="1.8" /></svg>,
  play: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>,
}

const hold = (key, dir) => ({
  onPointerDown: (e) => { e.preventDefault(); live[key] = dir },
  onPointerUp: () => { live[key] = 0 },
  onPointerLeave: () => { live[key] = 0 },
  onPointerCancel: () => { live[key] = 0 },
})

export default function Overlay({ onReplay }) {
  const { started, scrolled, focus, sound, set } = useValley()
  const toggleSound = () => { setAmbience(!sound); set({ sound: !sound }) }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())

  return (
    <div className="ui">
      <header className="bar">
        <span className="brand">Happy New Year<small>A garden that never wilts · Abhi</small></span>
        <nav>
          {onReplay && (
            <button className="pill" onClick={onReplay} title="Watch video again">
              {Icon.play}<span>Replay</span>
            </button>
          )}
          <button className="pill" onClick={toggleSound} aria-pressed={sound} title="Nature sounds">
            {sound ? Icon.soundOn : Icon.soundOff}<span>{sound ? 'Sound on' : 'Sound off'}</span>
          </button>
          <button className="pill icon" onClick={toggleFull} aria-label="Fullscreen" title="Fullscreen">{Icon.full}</button>
        </nav>
      </header>

      <div className={`scroll-hint ${started && scrolled < 0.02 && !focus ? 'on' : ''}`}>
        <span className="track"><span className="dot" /></span>
        <span>{typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches ? 'Swipe or pinch · tap a flower' : 'Scroll or drag · tap a flower'}</span>
      </div>

      <div className="dock" role="group" aria-label="Garden camera controls">
        <button className="pill icon" title="Move backward" aria-label="Move backward" {...hold('moveDir', -1)} onClick={() => live.cam?.step(-0.04)}>{Icon.back}</button>
        <button className="pill icon" title="Move forward" aria-label="Move forward" {...hold('moveDir', 1)} onClick={() => live.cam?.step(0.04)}>{Icon.fwd}</button>
        <span className="sep" aria-hidden="true" />
        <button className="pill icon" title="Zoom out" aria-label="Zoom out" {...hold('zoomDir', 1)} onClick={() => live.cam?.zoom(0.12)}>{Icon.zoomOut}</button>
        <button className="pill icon" title="Zoom in" aria-label="Zoom in" {...hold('zoomDir', -1)} onClick={() => live.cam?.zoom(-0.12)}>{Icon.zoomIn}</button>
        <button className="pill icon" title="Reset view" aria-label="Reset view" onClick={() => live.cam?.reset()}>{Icon.reset}</button>
      </div>

      <div className="journey" aria-hidden="true"><span style={{ transform: `scaleY(${scrolled})` }} /></div>

      <div className={`focus-card ${focus ? 'on' : ''}`}>
        {focus && (
          <>
            <strong>{focus.name}</strong>
            <em>{focus.latin}</em>
            <button className="pill" onClick={() => set({ focus: null })}>Return to the path</button>
          </>
        )}
      </div>
    </div>
  )
}
