'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { getMessages, type CopyBag, type Locale } from '@/lib/i18n';

interface Props {
  locale: Locale;
  copy?: CopyBag;
}

const VIDEO_SRC = '/videos/auto-vali-showcase.mp4';
const POSTER_SRC = '/images/dealership/video-poster.jpg';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Editorial 16:9 video showcase placed between featured vehicles and the
 * dealership section. Never autoplays with sound; loads metadata upfront and
 * streams inline on mobile devices.
 */
export function VideoShowcase({ locale, copy: override }: Props) {
  const copy = override ?? getMessages(locale);
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<number | undefined>(undefined);

  const [revealed, setRevealed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Subtle entrance reveal when scrolling into view, with reduced-motion and
  // no-observer safety fallbacks so the section is never left hidden.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setRevealed(true);
      return;
    }

    const markVisible = () => setRevealed(true);

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                markVisible();
                observer?.disconnect();
              }
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
          )
        : null;

    observer?.observe(el);

    const checkInView = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
        markVisible();
        observer?.disconnect();
      }
    };

    checkInView();
    const fallbackTimer = window.setInterval(checkInView, 900);

    return () => {
      observer?.disconnect();
      window.clearInterval(fallbackTimer);
    };
  }, []);

  const scheduleHideControls = useCallback(() => {
    if (hideTimerRef.current !== undefined) {
      window.clearTimeout(hideTimerRef.current);
    }
    setControlsVisible(true);
    hideTimerRef.current = window.setTimeout(() => {
      const video = videoRef.current;
      if (video && !video.paused && !video.ended) {
        setControlsVisible(false);
      }
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current !== undefined) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setFullscreen(document.fullscreenElement === frameRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      try {
        await video.play();
        scheduleHideControls();
      } catch {
        // Playback was blocked or interrupted; keep controls visible for retry.
        setPlaying(false);
        setControlsVisible(true);
      }
    } else {
      video.pause();
      setControlsVisible(true);
    }
  }, [scheduleHideControls]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    scheduleHideControls();
  }, [scheduleHideControls]);

  const handleSeek = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const video = videoRef.current;
      if (!video) return;
      const nextTime = Number(event.target.value);
      video.currentTime = nextTime;
      setCurrentTime(nextTime);
      scheduleHideControls();
    },
    [scheduleHideControls],
  );

  const toggleFullscreen = useCallback(async () => {
    const frame = frameRef.current;
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!frame || !video) return;

    try {
      if (document.fullscreenElement === frame) {
        await document.exitFullscreen();
      } else if (frame.requestFullscreen) {
        await frame.requestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } catch {
      if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const showBar = !playing || controlsVisible;

  return (
    <section
      ref={sectionRef}
      id="behind-the-drive"
      aria-labelledby="video-showcase-heading"
      className="relative overflow-hidden border-t border-ivory/10 bg-ink"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,rgba(166,135,90,0.09),transparent_68%)]"
      />

      <div
        data-video-reveal={revealed ? 'visible' : 'pending'}
        className="relative mx-auto max-w-[1440px] px-5 py-16 sm:px-6 sm:py-24 lg:px-12 lg:py-32"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3.5">
              <span aria-hidden className="h-px w-8 shrink-0 bg-bronze/80" />
              <p className="eyebrow text-bronze">{copy.videoEyebrow}</p>
            </div>
            <h2
              id="video-showcase-heading"
              className="mt-5 font-display text-section font-light text-ivory"
            >
              {copy.videoTitle}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1">
            <p className="max-w-lg text-lede text-ivory/75">{copy.videoDescription}</p>
          </div>
        </div>

        <div className="mt-12 lg:mt-16">
          <div
            ref={frameRef}
            onMouseMove={playing ? scheduleHideControls : undefined}
            className="group/player relative w-full overflow-hidden border border-bronze/25 bg-surface shadow-[0_32px_90px_-32px_rgba(0,0,0,0.9)]"
          >
            <div className="relative aspect-16/9 w-full bg-ink">
              <video
                ref={videoRef}
                width={1024}
                height={576}
                poster={POSTER_SRC}
                preload="metadata"
                playsInline
                aria-label={copy.videoAriaLabel}
                onClick={togglePlay}
                onLoadedMetadata={(e) => {
                  const vid = e.currentTarget;
                  if (Number.isFinite(vid.duration)) setDuration(vid.duration);
                  setMuted(vid.muted);
                }}
                onDurationChange={(e) => {
                  const vid = e.currentTarget;
                  if (Number.isFinite(vid.duration)) setDuration(vid.duration);
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onPlay={() => {
                  setPlaying(true);
                  setBuffering(false);
                }}
                onPlaying={() => {
                  setPlaying(true);
                  setBuffering(false);
                }}
                onPause={() => {
                  setPlaying(false);
                  setBuffering(false);
                  setControlsVisible(true);
                }}
                onEnded={() => {
                  setPlaying(false);
                  setBuffering(false);
                  setControlsVisible(true);
                }}
                onWaiting={() => setBuffering(true)}
                onCanPlay={() => setBuffering(false)}
                onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
                className="block h-full w-full cursor-pointer object-cover"
              >
                <source src={VIDEO_SRC} type="video/mp4" />
                {copy.videoFallback}
              </video>

              {/* Soft editorial vignette when paused so the center trigger and poster read cleanly */}
              <div
                aria-hidden
                className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-ink/25 transition-opacity duration-500 ${
                  playing ? 'opacity-0' : 'opacity-100'
                }`}
              />

              {/* Centered play medallion when paused */}
              {!playing && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={copy.videoPlay}
                  className="group/play absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 pb-7 focus-visible:outline-none sm:gap-3.5 sm:pb-0"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-bronze/75 bg-ink/75 text-ivory backdrop-blur-md transition-all duration-300 group-hover/play:scale-105 group-hover/play:border-champagne group-hover/play:bg-ink/90 group-focus-visible/play:ring-2 group-focus-visible/play:ring-champagne sm:h-18 sm:w-18 lg:h-20 lg:w-20">
                    <Play
                      className="h-5 w-5 translate-x-0.5 text-champagne transition-transform duration-300 group-hover/play:scale-105 sm:h-7 sm:w-7"
                      fill="currentColor"
                      aria-hidden
                    />
                  </span>
                  <span className="hidden border-b border-bronze/40 pb-1 text-[11px] tracking-[0.26em] uppercase text-ivory/90 transition-colors duration-300 group-hover/play:border-champagne group-hover/play:text-champagne sm:inline-block">
                    {copy.videoWatchFilm}
                  </span>
                </button>
              )}

              {/* Subtle buffering indicator */}
              {playing && buffering && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                >
                  <span className="h-10 w-10 animate-spin rounded-full border-2 border-bronze/30 border-t-champagne" />
                </div>
              )}

              {/* Bottom editorial control bar */}
              <div
                onClick={(e) => e.stopPropagation()}
                className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-ink/95 via-ink/75 to-transparent px-2 pt-10 pb-2 transition-opacity duration-300 sm:px-5 sm:pb-3.5 ${
                  showBar
                    ? 'opacity-100'
                    : 'pointer-events-none opacity-0 group-hover/player:pointer-events-auto group-hover/player:opacity-100 group-focus-within/player:pointer-events-auto group-focus-within/player:opacity-100'
                }`}
              >
                <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? copy.videoPause : copy.videoPlay}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-ivory transition-colors duration-200 hover:text-champagne"
                  >
                    {playing ? (
                      <Pause className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5 sm:h-[18px] sm:w-[18px]" fill="currentColor" aria-hidden />
                    )}
                  </button>

                  <div className="relative flex min-w-0 flex-1 items-center">
                    <div
                      aria-hidden
                      className="relative h-[3px] w-full overflow-hidden bg-ivory/20"
                    >
                      <div
                        className="h-full bg-gradient-to-r from-bronze to-champagne transition-[width] duration-100"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      step={0.1}
                      value={currentTime}
                      onChange={handleSeek}
                      aria-label={copy.videoProgress}
                      aria-valuetext={`${formatTime(currentTime)} / ${formatTime(duration)}`}
                      className="absolute inset-0 h-11 w-full cursor-pointer opacity-0"
                    />
                  </div>

                  <span className="hidden shrink-0 whitespace-nowrap px-1 text-xs tabular-nums text-ivory/75 sm:inline-block">
                    {formatTime(currentTime)}
                    <span className="mx-1 text-ivory/40">/</span>
                    {duration > 0 ? formatTime(duration) : '0:23'}
                  </span>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? copy.videoUnmute : copy.videoMute}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-ivory/85 transition-colors duration-200 hover:text-champagne"
                  >
                    {muted ? (
                      <VolumeX className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
                    ) : (
                      <Volume2 className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label={fullscreen ? copy.videoExitFullscreen : copy.videoFullscreen}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-ivory/85 transition-colors duration-200 hover:text-champagne"
                  >
                    {fullscreen ? (
                      <Minimize2 className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
                    ) : (
                      <Maximize2 className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs tracking-wide text-muted">
            <p>{copy.videoCaption}</p>
            <p className="tabular-nums text-bronze">
              {duration > 0 ? formatTime(duration) : '0:23'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
