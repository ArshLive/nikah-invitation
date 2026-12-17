import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CountdownTimer } from './components/CountdownTimer';
import { EventsTimeline } from './components/EventsTimeline';
import { FloatingPetals } from './components/FloatingPetals';
import { HeroSection } from './components/HeroSection';
import { MomentsGallery } from './components/MomentsGallery';
import { OpeningCover } from './components/OpeningCover';
import { RsvpAndClosing } from './components/RsvpAndClosing';
import { ScratchRevealCard } from './components/ScratchRevealCard';
import { TopBar } from './components/TopBar';
import { DEFAULT_REMOTE_CONFIG_URL, STORAGE_KEYS } from './data/defaultConfig';
import { RsvpSubmission, WeddingConfig } from './types/wedding';
import { weddingAudio } from './utils/audioPlayer';
import {
  fetchRemoteWeddingConfig,
  loadRsvpSubmissions,
  loadWeddingConfig,
  resetWeddingConfig,
  saveRsvpSubmissions,
  saveWeddingConfig,
} from './utils/storage';

export default function App() {
  const [config, setConfig] = useState<WeddingConfig>(() => loadWeddingConfig());
  const [rsvps, setRsvps] = useState<RsvpSubmission[]>(() => loadRsvpSubmissions());
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) === 'true';
    } catch {
      return false;
    }
  });
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);

  const autoScrollFrameRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);

  // Fetch remote config JSON on load for visitors when a Remote Config URL is configured
  useEffect(() => {
    const remoteUrl = (config.remoteConfigUrl || DEFAULT_REMOTE_CONFIG_URL).trim();
    if (!remoteUrl || isAdminLoggedIn) return;

    let cancelled = false;
    fetchRemoteWeddingConfig(remoteUrl)
      .then((remoteConfig) => {
        if (cancelled) return;
        setConfig(remoteConfig);
        saveWeddingConfig(remoteConfig);
      })
      .catch(() => {
        // Silently fall back to localStorage / DEFAULT_WEDDING_CONFIG
      });

    return () => {
      cancelled = true;
    };
    // Run once on initial page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync theme on document root and sync document title
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', config.theme);
    document.title = `Nikah & Wedding Invitation — ${config.groomName} & ${config.brideName}`;
  }, [config.theme, config.groomName, config.brideName]);

  // Sync custom audio URL & start offset when changed in Admin, and listen to player state
  useEffect(() => {
    weddingAudio.configure(config.audioUrl, config.audioStartSeconds);
  }, [config.audioUrl, config.audioStartSeconds]);

  useEffect(() => {
    weddingAudio.onStateChange((playing) => {
      setIsAudioPlaying(playing);
    });
    return () => weddingAudio.onStateChange(null);
  }, []);

  // Auto-scroll loop using requestAnimationFrame; pauses on manual scroll, tap, or key navigation
  useEffect(() => {
    if (!isAutoScrolling) {
      if (autoScrollFrameRef.current !== null) {
        cancelAnimationFrame(autoScrollFrameRef.current);
        autoScrollFrameRef.current = null;
      }
      lastFrameTimeRef.current = null;
      return;
    }

    const stopOnUserInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('header')) {
        return;
      }
      setIsAutoScrolling(false);
    };

    window.addEventListener('wheel', stopOnUserInteraction, { passive: true });
    window.addEventListener('touchstart', stopOnUserInteraction, { passive: true });
    window.addEventListener('pointerdown', stopOnUserInteraction, { passive: true });
    window.addEventListener('keydown', stopOnUserInteraction, { passive: true });

    const tick = (timestamp: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = timestamp;
      }
      const elapsed = timestamp - lastFrameTimeRef.current;
      lastFrameTimeRef.current = timestamp;

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 2) {
        setIsAutoScrolling(false);
        return;
      }

      const pixelsPerMs = 0.048;
      window.scrollBy({ top: elapsed * pixelsPerMs, behavior: 'auto' });
      autoScrollFrameRef.current = requestAnimationFrame(tick);
    };

    autoScrollFrameRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('wheel', stopOnUserInteraction);
      window.removeEventListener('touchstart', stopOnUserInteraction);
      window.removeEventListener('pointerdown', stopOnUserInteraction);
      window.removeEventListener('keydown', stopOnUserInteraction);
      if (autoScrollFrameRef.current !== null) {
        cancelAnimationFrame(autoScrollFrameRef.current);
      }
    };
  }, [isAutoScrolling]);

  const handleCoverOpen = useCallback(async (startAudio: boolean) => {
    if (startAudio) {
      const started = await weddingAudio.play();
      setIsAudioPlaying(started);
    }
  }, []);

  const handleToggleAudio = useCallback(async () => {
    if (isAudioPlaying) {
      weddingAudio.stop();
      setIsAudioPlaying(false);
    } else {
      const started = await weddingAudio.play();
      setIsAudioPlaying(started);
    }
  }, [isAudioPlaying]);

  const handleUpdateConfig = useCallback((next: WeddingConfig) => {
    setConfig(next);
    saveWeddingConfig(next);
  }, []);

  const handleResetDefaults = useCallback(() => {
    const defaults = resetWeddingConfig();
    setConfig(defaults);
  }, []);

  const handleSubmitRsvp = useCallback(
    (payload: Omit<RsvpSubmission, 'id' | 'submittedAt'>): RsvpSubmission => {
      const entry: RsvpSubmission = {
        ...payload,
        id: `rsvp-${Date.now()}`,
        submittedAt: new Date().toISOString(),
      };
      const updated = [entry, ...rsvps];
      setRsvps(updated);
      saveRsvpSubmissions(updated);
      return entry;
    },
    [rsvps]
  );

  const handleDeleteRsvp = useCallback(
    (id: string) => {
      const updated = rsvps.filter((item) => item.id !== id);
      setRsvps(updated);
      saveRsvpSubmissions(updated);
    },
    [rsvps]
  );

  const handleAdminButtonClick = () => {
    if (isAdminLoggedIn) {
      setShowAdminDashboard(true);
    } else {
      setShowLoginModal(true);
    }
  };

  const handleAdminLoginSuccess = () => {
    try {
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, 'true');
    } catch {
      // ignore sessionStorage failure
    }
    setIsAdminLoggedIn(true);
    setShowLoginModal(false);
    setShowAdminDashboard(true);
  };

  const handleAdminLogout = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    } catch {
      // ignore
    }
    setIsAdminLoggedIn(false);
    setShowAdminDashboard(false);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col relative">
      <FloatingPetals />
      <OpeningCover config={config} onOpen={handleCoverOpen} />

      <TopBar
        config={config}
        isAudioPlaying={isAudioPlaying}
        onToggleAudio={handleToggleAudio}
        isAutoScrolling={isAutoScrolling}
        onToggleAutoScroll={() => setIsAutoScrolling((prev) => !prev)}
      />

      <main className="flex-1 relative z-20">
        <HeroSection config={config} />
        <ScratchRevealCard config={config} />
        <CountdownTimer config={config} />
        <EventsTimeline events={config.events} />
        <MomentsGallery moments={config.moments} />
        <RsvpAndClosing config={config} onSubmitRsvp={handleSubmitRsvp} />
      </main>

      {/* Discreet Footer with Admin Trigger */}
      <footer
        className="py-6 px-4 sm:px-8 border-t"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          <p>
            {config.groomName} &amp; {config.brideName} · {config.mainDateDisplay}
          </p>
          <button
            type="button"
            onClick={handleAdminButtonClick}
            className="min-h-[36px] px-3 py-1 rounded border text-xs transition-colors hover:opacity-100 opacity-75 cursor-pointer"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-muted)',
            }}
          >
            Admin
          </button>
        </div>
      </footer>

      <AdminLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={handleAdminLoginSuccess}
      />

      <AdminDashboard
        isOpen={showAdminDashboard}
        config={config}
        rsvps={rsvps}
        onUpdateConfig={handleUpdateConfig}
        onResetDefaults={handleResetDefaults}
        onDeleteRsvp={handleDeleteRsvp}
        onClose={() => setShowAdminDashboard(false)}
        onLogout={handleAdminLogout}
      />
    </div>
  );
}
