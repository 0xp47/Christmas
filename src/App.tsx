import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CodeSnowfall } from './components/CodeSnowfall';
import { GreetingCardModal } from './components/GreetingCardModal';
import { HolidayControlBar } from './components/HolidayControlBar';
import { HolidayCountdown } from './components/HolidayCountdown';
import { PhysicsTreeCanvas } from './components/PhysicsTreeCanvas';
import { ChristmasInstrumentalEngine } from './audio/christmasSynth';
import type { ChristmasInstrumentId, ChristmasSongId } from './audio/christmasSongs';
import {
  decodeCardFromQuery,
  DEFAULT_CARD_CONFIG,
  type HolidayCardConfig,
} from './utils/greetingCard';

export default function App() {
  const initialSharedCard = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const raw = new URLSearchParams(window.location.search).get('card');
    return decodeCardFromQuery(raw);
  }, []);

  const [paused, setPaused] = useState(false);
  const [restartToken, setRestartToken] = useState(0);
  const [snowEnabled, setSnowEnabled] = useState(true);
  // Auto-play Christmas instrumental music unmuted by default
  const [musicPlaying, setMusicPlaying] = useState(true);
  const [audioState, setAudioState] = useState<AudioContextState | 'uninitialized'>('uninitialized');
  const [songId, setSongId] = useState<ChristmasSongId>('jingle-bells');
  const [instrumentId, setInstrumentId] = useState<ChristmasInstrumentId>('ensemble');

  // Greeting card studio state (auto-opens in shared viewer mode if ?card=... is present)
  const [cardModalOpen, setCardModalOpen] = useState(Boolean(initialSharedCard));
  const [isSharedCardView, setIsSharedCardView] = useState(Boolean(initialSharedCard));
  const [cardConfig, setCardConfig] = useState<HolidayCardConfig>(
    initialSharedCard ?? DEFAULT_CARD_CONFIG
  );

  const synthRef = useRef<ChristmasInstrumentalEngine | null>(null);
  const musicPlayingRef = useRef(musicPlaying);
  musicPlayingRef.current = musicPlaying;

  const getSynth = useCallback(() => {
    if (!synthRef.current) {
      synthRef.current = new ChristmasInstrumentalEngine();
    }
    return synthRef.current;
  }, []);

  // Automatically start unmuted Christmas instrumental music on load and seamlessly
  // unlock AudioContext on the first tap/click/key if browser autoplay policy suspends it.
  useEffect(() => {
    const synth = getSynth();
    const unsubscribe = synth.onAudioStateChange((state) => {
      setAudioState(state);
    });

    synth.start('jingle-bells', 'ensemble');

    const unlockAudio = () => {
      if (!musicPlayingRef.current) return;
      void synth.resumeIfNeeded().then((state) => {
        if (state === 'running') {
          detachUnlockListeners();
        }
      });
    };

    const detachUnlockListeners = () => {
      window.removeEventListener('pointerdown', unlockAudio, true);
      window.removeEventListener('touchstart', unlockAudio, true);
      window.removeEventListener('keydown', unlockAudio, true);
      window.removeEventListener('click', unlockAudio, true);
    };

    window.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockAudio, { capture: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { capture: true });
    window.addEventListener('click', unlockAudio, { capture: true });

    return () => {
      detachUnlockListeners();
      unsubscribe();
      synth.dispose();
      synthRef.current = null;
    };
  }, [getSynth]);

  // Optional deterministic timestamp via ?t=seconds for frame-exact inspection
  const fixedTime = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const raw = new URLSearchParams(window.location.search).get('t');
    if (raw === null || raw.trim() === '') return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }, []);

  // Optional deterministic countdown clock via ?now=ISO-string for testing
  const fixedNow = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const raw = new URLSearchParams(window.location.search).get('now');
    if (!raw) return null;
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }, []);

  const togglePause = useCallback(() => {
    setPaused((prev) => !prev);
  }, []);

  const handleRestart = useCallback(() => {
    setPaused(false);
    setRestartToken((prev) => prev + 1);
  }, []);

  const toggleSnow = useCallback(() => {
    setSnowEnabled((prev) => !prev);
  }, []);

  const openCardStudio = useCallback(() => {
    setIsSharedCardView(false);
    setCardModalOpen(true);
  }, []);

  const toggleMusic = useCallback(() => {
    const synth = getSynth();
    if (musicPlaying && synth.getAudioState() !== 'running') {
      synth.start(songId, instrumentId);
      void synth.resumeIfNeeded();
      return;
    }

    setMusicPlaying((prev) => {
      if (prev) {
        synth.stop();
        return false;
      }
      synth.start(songId, instrumentId);
      void synth.resumeIfNeeded();
      return true;
    });
  }, [getSynth, musicPlaying, songId, instrumentId]);

  const handleSelectSong = useCallback(
    (nextSong: ChristmasSongId) => {
      setSongId(nextSong);
      const synth = getSynth();
      synth.setSong(nextSong);
      if (!musicPlaying) {
        synth.start(nextSong, instrumentId);
        setMusicPlaying(true);
      }
      void synth.resumeIfNeeded();
    },
    [getSynth, musicPlaying, instrumentId]
  );

  const handleSelectInstrument = useCallback(
    (nextInst: ChristmasInstrumentId) => {
      setInstrumentId(nextInst);
      const synth = getSynth();
      synth.setInstrument(nextInst);
      if (!musicPlaying) {
        synth.start(songId, nextInst);
        setMusicPlaying(true);
      }
      void synth.resumeIfNeeded();
    },
    [getSynth, musicPlaying, songId]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (cardModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'SELECT' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      } else if (e.key === 'r' || e.key === 'R') {
        handleRestart();
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMusic();
      } else if (e.key === 's' || e.key === 'S') {
        toggleSnow();
      } else if (e.key === 'c' || e.key === 'C') {
        openCardStudio();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cardModalOpen, togglePause, handleRestart, toggleMusic, toggleSnow, openCardStudio]);

  const audioSuspended = musicPlaying && audioState !== 'running';

  return (
    <main
      className="relative flex h-dvh w-screen flex-col items-center justify-between overflow-hidden bg-black"
      data-paused={paused ? 'true' : 'false'}
      data-music={musicPlaying ? 'playing' : 'muted'}
      data-audio-state={audioState}
      data-snow={snowEnabled ? 'on' : 'off'}
      data-card-modal={cardModalOpen ? 'open' : 'closed'}
    >
      {/* Background parallax binary digits & floating syntax token snowfall */}
      <CodeSnowfall
        enabled={snowEnabled}
        paused={paused || cardModalOpen}
        fixedTime={fixedTime}
      />

      {/* Top responsive countdown to Christmas and New Year */}
      <HolidayCountdown fixedNow={fixedNow} />

      {/* Centerpiece glowing Programming Christmas Tree with Santa, reindeer & code gifts */}
      <div className="relative z-10 flex min-h-0 w-full flex-1 items-center justify-center px-1 py-0.5 sm:px-4 sm:py-1">
        <PhysicsTreeCanvas
          paused={paused || cardModalOpen}
          restartToken={restartToken}
          fixedTime={fixedTime}
          onOpenCardStudio={openCardStudio}
        />
      </div>

      {/* Bottom responsive translucent dock for Christmas instruments, code card studio & snowfall */}
      <HolidayControlBar
        musicPlaying={musicPlaying}
        audioSuspended={audioSuspended}
        onToggleMusic={toggleMusic}
        songId={songId}
        onSelectSong={handleSelectSong}
        instrumentId={instrumentId}
        onSelectInstrument={handleSelectInstrument}
        snowEnabled={snowEnabled}
        onToggleSnow={toggleSnow}
        paused={paused}
        onTogglePause={togglePause}
        onRestart={handleRestart}
        onOpenCardStudio={openCardStudio}
      />

      {/* Holiday Code-Art Greeting Card Studio / Shared Card Viewer */}
      <GreetingCardModal
        open={cardModalOpen}
        config={cardConfig}
        isSharedView={isSharedCardView}
        onChangeConfig={setCardConfig}
        onExitSharedView={() => setIsSharedCardView(false)}
        onClose={() => setCardModalOpen(false)}
      />
    </main>
  );
}
