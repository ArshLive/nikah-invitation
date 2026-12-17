declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string | HTMLElement,
        options: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (options: { videoId: string; startSeconds?: number }) => void;
  cueVideoById: (options: { videoId: string; startSeconds?: number }) => void;
  setVolume: (volume: number) => void;
  destroy: () => void;
}

export function extractYouTubeVideoId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id || null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (parsed.pathname === '/watch') {
        return parsed.searchParams.get('v');
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
        return parts[1] || null;
      }
    }
  } catch {
    // Try simple regex fallback if non-standard string
    const match = trimmed.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : null;
  }

  return null;
}

export function extractYouTubeStartSeconds(url: string): number | null {
  try {
    const parsed = new URL(url.trim());
    const t = parsed.searchParams.get('t') || parsed.searchParams.get('start');
    if (!t) return null;
    const numeric = parseInt(t.replace(/s$/i, ''), 10);
    return Number.isNaN(numeric) ? null : Math.max(0, numeric);
  } catch {
    return null;
  }
}

class AmbientAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private intervalId: number | null = null;
  private isPlaying = false;
  private currentUrl = '';
  private startSeconds = 18;
  private hasStartedCurrentTrack = false;
  private step = 0;

  // YouTube state
  private ytPlayer: YTPlayerInstance | null = null;
  private ytReady = false;
  private ytPendingPlay = false;
  private ytApiLoadingPromise: Promise<void> | null = null;
  private ytFailed = false;
  private stateListener: ((playing: boolean) => void) | null = null;

  private readonly notes = [293.66, 369.99, 392.0, 440.0, 466.16, 587.33, 440.0, 392.0];

  public onStateChange(listener: ((playing: boolean) => void) | null) {
    this.stateListener = listener;
  }

  private notifyState(playing: boolean) {
    this.isPlaying = playing;
    this.stateListener?.(playing);
  }

  public configure(url: string, startSeconds = 18) {
    const cleanUrl = url.trim();
    const cleanStart = Math.max(0, Math.floor(startSeconds));

    if (cleanUrl === this.currentUrl && cleanStart === this.startSeconds) {
      return;
    }

    const wasPlaying = this.isPlaying;
    this.stopAllEngines();
    this.currentUrl = cleanUrl;
    this.startSeconds = cleanStart;
    this.hasStartedCurrentTrack = false;
    this.ytFailed = false;

    const ytId = extractYouTubeVideoId(cleanUrl);
    if (ytId) {
      void this.prepareYouTubePlayer(ytId, cleanStart);
    }

    if (wasPlaying) {
      void this.play();
    }
  }

  private ensureYouTubeContainer(): HTMLElement {
    const existing = document.getElementById('yt-bg-player-host');
    if (existing) return existing;

    const host = document.createElement('div');
    host.id = 'yt-bg-player-host';
    host.setAttribute('aria-hidden', 'true');
    host.style.position = 'fixed';
    host.style.left = '-9999px';
    host.style.top = '-9999px';
    host.style.width = '200px';
    host.style.height = '200px';
    host.style.opacity = '0';
    host.style.pointerEvents = 'none';

    const inner = document.createElement('div');
    inner.id = 'yt-bg-player';
    host.appendChild(inner);
    document.body.appendChild(host);
    return host;
  }

  private loadYouTubeIframeApi(): Promise<void> {
    if (window.YT?.Player) {
      return Promise.resolve();
    }
    if (this.ytApiLoadingPromise) {
      return this.ytApiLoadingPromise;
    }

    this.ytApiLoadingPromise = new Promise<void>((resolve, reject) => {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevCallback) prevCallback();
        resolve();
      };

      const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        tag.onerror = () => reject(new Error('YouTube IFrame API failed to load'));
        document.head.appendChild(tag);
      }

      window.setTimeout(() => {
        if (!window.YT?.Player) {
          reject(new Error('YouTube IFrame API load timeout'));
        }
      }, 6500);
    });

    return this.ytApiLoadingPromise;
  }

  private async prepareYouTubePlayer(videoId: string, startSec: number): Promise<void> {
    try {
      this.ensureYouTubeContainer();
      await this.loadYouTubeIframeApi();

      if (!window.YT?.Player) {
        this.ytFailed = true;
        return;
      }

      if (this.ytPlayer) {
        this.ytReady = true;
        this.ytPlayer.cueVideoById({ videoId, startSeconds: startSec });
        return;
      }

      this.ytReady = false;
      this.ytPlayer = new window.YT.Player('yt-bg-player', {
        height: '200',
        width: '200',
        videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          start: startSec,
        },
        events: {
          onReady: (event) => {
            this.ytReady = true;
            event.target.setVolume(70);
            if (this.ytPendingPlay) {
              this.ytPendingPlay = false;
              event.target.seekTo(this.startSeconds, true);
              event.target.playVideo();
              this.hasStartedCurrentTrack = true;
              this.notifyState(true);
            }
          },
          onStateChange: (event) => {
            // 0 = ENDED -> Loop smoothly from startSeconds (18s)
            if (event.data === 0 && this.isPlaying) {
              event.target.seekTo(this.startSeconds, true);
              event.target.playVideo();
            } else if (event.data === 1) {
              this.notifyState(true);
            }
          },
          onError: () => {
            this.ytFailed = true;
            if (this.ytPendingPlay || this.isPlaying) {
              this.ytPendingPlay = false;
              void this.playFallbackTone();
            }
          },
        },
      });
    } catch {
      this.ytFailed = true;
      if (this.ytPendingPlay) {
        this.ytPendingPlay = false;
        void this.playFallbackTone();
      }
    }
  }

  public async play(): Promise<boolean> {
    if (this.isPlaying) return true;

    const ytId = extractYouTubeVideoId(this.currentUrl);
    if (ytId && !this.ytFailed) {
      if (this.ytPlayer && this.ytReady) {
        try {
          if (!this.hasStartedCurrentTrack) {
            this.ytPlayer.seekTo(this.startSeconds, true);
            this.hasStartedCurrentTrack = true;
          }
          this.ytPlayer.playVideo();
          this.notifyState(true);
          return true;
        } catch {
          // Fall through to prepare / fallback
        }
      } else {
        this.ytPendingPlay = true;
        this.notifyState(true);
        void this.prepareYouTubePlayer(ytId, this.startSeconds);
        return true;
      }
    }

    if (this.currentUrl && !ytId) {
      try {
        if (!this.audioEl || this.audioEl.src !== this.currentUrl) {
          this.audioEl = new Audio(this.currentUrl);
          this.audioEl.volume = 0.65;
          this.audioEl.addEventListener('ended', () => {
            if (!this.audioEl || !this.isPlaying) return;
            this.audioEl.currentTime = this.startSeconds;
            void this.audioEl.play();
          });
        }
        if (!this.hasStartedCurrentTrack) {
          const seekTarget = this.startSeconds;
          if (this.audioEl.readyState >= 1) {
            this.audioEl.currentTime = seekTarget;
          } else {
            this.audioEl.addEventListener(
              'loadedmetadata',
              () => {
                if (this.audioEl) {
                  this.audioEl.currentTime = Math.min(seekTarget, Math.max(0, this.audioEl.duration - 1));
                }
              },
              { once: true }
            );
          }
          this.hasStartedCurrentTrack = true;
        }
        await this.audioEl.play();
        this.notifyState(true);
        return true;
      } catch {
        this.audioEl = null;
      }
    }

    return this.playFallbackTone();
  }

  private async playFallbackTone(): Promise<boolean> {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.notifyState(true);
      this.triggerNote();
      if (this.intervalId !== null) {
        window.clearInterval(this.intervalId);
      }
      this.intervalId = window.setInterval(() => {
        if (this.isPlaying) {
          this.triggerNote();
        }
      }, 1450);
      return true;
    } catch {
      this.notifyState(false);
      return false;
    }
  }

  private triggerNote() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const freq = this.notes[this.step % this.notes.length];
    this.step += 1;

    const osc = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    osc.connect(filter);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    oscHarmonic.start(now);
    osc.stop(now + 2.3);
    oscHarmonic.stop(now + 2.3);
  }

  private stopAllEngines() {
    this.ytPendingPlay = false;
    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // ignore
      }
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.notifyState(false);
  }

  public stop() {
    this.stopAllEngines();
  }

  public getPlayingState(): boolean {
    return this.isPlaying;
  }
}

export const weddingAudio = new AmbientAudioEngine();
