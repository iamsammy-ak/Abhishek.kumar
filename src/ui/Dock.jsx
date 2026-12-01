import { Clapperboard, Pause, Play, Square } from 'lucide-react'

// The small control bar. Shortcuts: P pauses, A turns the agents on or off, T runs the tour.
export default function Dock({ agentsOn, paused, touring, canPause, onPause, onAgents, onTour }) {
  return <div className="dock" role="toolbar" aria-label="Animation controls" data-wf-solid="">
    <button type="button" onClick={onPause} disabled={!canPause} aria-pressed={paused}>
      {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      <span>{paused ? 'Resume' : 'Pause'}</span><kbd>P</kbd>
    </button>
    <button type="button" className={agentsOn ? 'is-on' : ''} onClick={onAgents} aria-pressed={agentsOn}>
      <i className="led" aria-hidden="true" />
      <span>{agentsOn ? 'Agents on' : 'Agents off'}</span><kbd>A</kbd>
    </button>
    <button type="button" onClick={onTour} aria-pressed={touring}>
      {touring ? <Square size={14} aria-hidden="true" /> : <Clapperboard size={15} aria-hidden="true" />}
      <span>{touring ? 'Stop tour' : 'Tour'}</span><kbd>T</kbd>
    </button>
  </div>
}
