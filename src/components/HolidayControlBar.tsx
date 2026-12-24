import React from 'react';
import { Gift, Music, Pause, Play, RotateCcw, Snowflake, Volume2, VolumeX } from 'lucide-react';
import {
  CHRISTMAS_INSTRUMENTS,
  CHRISTMAS_SONGS,
  type ChristmasInstrumentId,
  type ChristmasSongId,
} from '../audio/christmasSongs';

interface HolidayControlBarProps {
  musicPlaying: boolean;
  audioSuspended: boolean;
  onToggleMusic: () => void;
  songId: ChristmasSongId;
  onSelectSong: (id: ChristmasSongId) => void;
  instrumentId: ChristmasInstrumentId;
  onSelectInstrument: (id: ChristmasInstrumentId) => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  paused: boolean;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenCardStudio: () => void;
}

/**
 * Compact, responsive translucent dark control dock tucked cleanly at the bottom
 * edge so the glowing Programming Christmas Tree stays the dominant focal anchor.
 */
export const HolidayControlBar: React.FC<HolidayControlBarProps> = ({
  musicPlaying,
  audioSuspended,
  onToggleMusic,
  songId,
  onSelectSong,
  instrumentId,
  onSelectInstrument,
  snowEnabled,
  onToggleSnow,
  paused,
  onTogglePause,
  onRestart,
  onOpenCardStudio,
}) => {
  const musicLabel = !musicPlaying
    ? 'Muted'
    : audioSuspended
      ? 'Tap Sound'
      : 'Music On';

  const musicAriaLabel = !musicPlaying
    ? 'Play Christmas music'
    : audioSuspended
      ? 'Start Christmas music audio'
      : 'Mute Christmas music';

  return (
    <div
      className="relative z-20 flex w-full shrink-0 justify-center px-3 pt-1 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      style={{ contain: 'layout style paint' }}
    >
      <nav
        aria-label="Christmas music and animation controls"
        className="flex w-full max-w-[390px] flex-wrap items-center justify-between gap-1.5 rounded-xl border border-white/12 bg-black/88 px-2.5 py-1.5 text-xs text-white/85 transition-colors duration-200 hover:border-white/25 hover:bg-black/95 sm:w-auto sm:max-w-none sm:flex-nowrap sm:justify-center"
      >
        {/* Christmas Instrumental Music Play/Mute */}
        <button
          type="button"
          onClick={onToggleMusic}
          aria-pressed={musicPlaying}
          aria-label={musicAriaLabel}
          className={`order-1 flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            musicPlaying
              ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40 hover:bg-emerald-500/30'
              : 'bg-white/8 text-white/80 hover:bg-white/15 hover:text-white'
          }`}
        >
          {musicPlaying ? (
            <Volume2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{musicLabel}</span>
        </button>

        {/* Christmas Carol & Instrument Selectors */}
        <div className="order-3 flex w-full items-center gap-1.5 sm:order-2 sm:w-auto sm:border-l sm:border-white/10 sm:pl-1.5">
          <Music className="hidden h-3.5 w-3.5 shrink-0 text-white/45 sm:block" aria-hidden="true" />
          <select
            aria-label="Select Christmas carol"
            value={songId}
            onChange={(e) => onSelectSong(e.target.value as ChristmasSongId)}
            className="h-8 min-w-0 flex-1 cursor-pointer rounded-lg bg-white/6 px-2 text-xs text-white/90 outline-none transition-colors hover:bg-white/12 focus-visible:ring-1 focus-visible:ring-white/50 sm:flex-none"
          >
            {CHRISTMAS_SONGS.map((song) => (
              <option key={song.id} value={song.id} className="bg-neutral-950 text-white">
                {song.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Select Christmas instrument"
            value={instrumentId}
            onChange={(e) => onSelectInstrument(e.target.value as ChristmasInstrumentId)}
            className="h-8 min-w-0 flex-1 cursor-pointer rounded-lg bg-white/6 px-2 text-xs text-white/90 outline-none transition-colors hover:bg-white/12 focus-visible:ring-1 focus-visible:ring-white/50 sm:flex-none"
          >
            {CHRISTMAS_INSTRUMENTS.map((inst) => (
              <option key={inst.id} value={inst.id} className="bg-neutral-950 text-white">
                {inst.label}
              </option>
            ))}
          </select>
        </div>

        {/* Code Card Generator + Snowfall & Tree Playback Controls */}
        <div className="order-2 flex shrink-0 items-center gap-1 sm:order-3 sm:border-l sm:border-white/10 sm:pl-1.5">
          <button
            type="button"
            onClick={onOpenCardStudio}
            aria-label="Create holiday greeting card"
            data-testid="open-card-studio-btn"
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-amber-400/16 px-2.5 font-medium text-amber-200 ring-1 ring-amber-300/35 transition-colors hover:bg-amber-400/26 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Gift className="h-3.5 w-3.5 shrink-0" />
            <span>Card</span>
          </button>

          <button
            type="button"
            onClick={onToggleSnow}
            aria-pressed={snowEnabled}
            aria-label={snowEnabled ? 'Turn off code snowfall' : 'Turn on code snowfall'}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              snowEnabled
                ? 'bg-sky-400/18 text-sky-200 hover:bg-sky-400/28'
                : 'bg-white/6 text-white/50 hover:bg-white/12 hover:text-white/80'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/6 text-white/80 transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart animation"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/6 text-white/80 transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </nav>
    </div>
  );
};
