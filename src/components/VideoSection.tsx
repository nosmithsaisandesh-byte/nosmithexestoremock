import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, Tv, Volume2, VolumeX } from 'lucide-react';
import { GlitchDisplayText } from './GlitchDisplayText';

const CLIP_1 = '/assets/video/clip-01-system-boot.mp4';
const CLIP_2 = '/assets/video/clip-02-drop-001.mp4';
const CLIP_DURATION = 8;
const TOTAL_DURATION = 16;

export const VideoSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const video1Ref = useRef<HTMLVideoElement>(null);
  const video2Ref = useRef<HTMLVideoElement>(null);

  const [activeClip, setActiveClip] = useState<1 | 2>(1);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [crtOn, setCrtOn] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync mute state on both video elements
  useEffect(() => {
    if (video1Ref.current) video1Ref.current.muted = muted;
    if (video2Ref.current) video2Ref.current.muted = muted;
  }, [muted]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const playClip = (clip: 1 | 2, startTime = 0) => {
    setActiveClip(clip);
    const activeEl = clip === 1 ? video1Ref.current : video2Ref.current;
    const otherEl = clip === 1 ? video2Ref.current : video1Ref.current;
    if (otherEl) {
      otherEl.pause();
      otherEl.currentTime = 0;
    }
    if (activeEl) {
      activeEl.currentTime = startTime;
      activeEl.play().catch(() => { });
    }
    setPlaying(true);
  };

  const togglePlay = () => {
    const activeEl = activeClip === 1 ? video1Ref.current : video2Ref.current;
    if (!activeEl) return;
    if (playing) {
      activeEl.pause();
      setPlaying(false);
    } else {
      activeEl.play().catch(() => { });
      setPlaying(true);
    }
  };

  const handleRestart = () => {
    setElapsed(0);
    playClip(1, 0);
  };

  const handleScrub = (val: number) => {
    setElapsed(val);
    if (val < CLIP_DURATION) {
      if (activeClip !== 1) setActiveClip(1);
      if (video2Ref.current) video2Ref.current.pause();
      if (video1Ref.current) {
        video1Ref.current.currentTime = val;
        if (playing) video1Ref.current.play().catch(() => { });
      }
    } else {
      if (activeClip !== 2) setActiveClip(2);
      if (video1Ref.current) video1Ref.current.pause();
      if (video2Ref.current) {
        video2Ref.current.currentTime = val - CLIP_DURATION;
        if (playing) video2Ref.current.play().catch(() => { });
      }
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => { });
    } else {
      document.exitFullscreen?.().catch(() => { });
    }
  };

  return (
    <section id="campaign-film" className="border-y border-[rgba(213,201,186,0.14)] bg-[#080808] py-16 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338] uppercase">
              05 // 16-SECOND DIRECTOR&apos;S CUT
            </p>
            <GlitchDisplayText
              text="CAMPAIGN BROADCAST"
              as="h2"
              delayIndex={3}
              className="mt-2 font-syne text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight"
            />
          </div>

          {/* Chapter Markers */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.2em]">
            <button
              type="button"
              onClick={() => playClip(1, 0)}
              className={`border px-3.5 py-2 cursor-pointer transition-colors ${activeClip === 1
                ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED]'
                : 'border-[rgba(213,201,186,0.16)] bg-[#080808] text-[#D5C9BA] hover:border-[#D5C9BA]'
                }`}
            >
              [01: SYSTEM_BOOT] 00:00–00:08
            </button>
            <button
              type="button"
              onClick={() => playClip(2, 0)}
              className={`border px-3.5 py-2 cursor-pointer transition-colors ${activeClip === 2
                ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED]'
                : 'border-[rgba(213,201,186,0.16)] bg-[#080808] text-[#D5C9BA] hover:border-[#D5C9BA]'
                }`}
            >
              [02: DROP_001] 00:08–00:16
            </button>
          </div>
        </div>

        {/* Dual-Clip Seamless 16:9 Cinema Stage */}
        <div
          ref={containerRef}
          className="relative aspect-video w-full overflow-hidden border border-[rgba(213,201,186,0.18)] bg-[#080808]"
        >
          <video
            ref={video1Ref}
            src={CLIP_1}
            poster="/assets/campaign/corridor-trio.jpg"
            muted={muted}
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => {
              if (activeClip === 1) setElapsed(e.currentTarget.currentTime);
            }}
            onEnded={() => playClip(2, 0)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${activeClip === 1 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
          />

          <video
            ref={video2Ref}
            src={CLIP_2}
            poster="/assets/campaign/model-chrome99-editorial.jpg"
            muted={muted}
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => {
              if (activeClip === 2) setElapsed(CLIP_DURATION + e.currentTarget.currentTime);
            }}
            onEnded={() => playClip(1, 0)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${activeClip === 2 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
          />

          {/* Optional CRT Scanlines & Grain */}
          {crtOn && <div className="pointer-events-none absolute inset-0 z-20 bg-crt opacity-70" />}

          {/* Center Play Trigger when paused at 0 */}
          {!playing && elapsed === 0 && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/50 p-4 text-center">
              <img
                src="/assets/logo/nosmith-wordmark-chrome.svg"
                alt="NOSMITH.EXE"
                className="h-9 sm:h-12 w-auto"
              />
              <p className="mt-2 font-mono text-[11px] tracking-[0.28em] text-[#D5C9BA]">
                DUAL-CLIP 1080P DIRECTOR&apos;S CUT // 00:16
              </p>
              <button
                type="button"
                onClick={() => playClip(1, 0)}
                className="mt-6 inline-flex items-center gap-3 bg-[#8D2338] border border-[#8D2338] px-7 py-3.5 font-mono text-xs font-bold tracking-[0.22em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                PLAY 16S CAMPAIGN FILM
              </button>
            </div>
          )}

          {/* Top Telemetry Overlay */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#F2F0ED]">
            <span className="flex items-center gap-2 bg-[#080808]/85 px-2.5 py-1 border border-[rgba(213,201,186,0.16)]">
              <span className="h-2 w-2 rounded-full bg-[#8D2338]" />
              {activeClip === 1 ? 'CH_01 // SYSTEM_BOOT' : 'CH_02 // DROP_001'}
            </span>
            <span className="bg-[#080808]/85 px-2.5 py-1 border border-[rgba(213,201,186,0.16)] text-[#D5C9BA]">
              00:{String(Math.floor(elapsed)).padStart(2, '0')} / 00:16
            </span>
          </div>

          {/* Bottom Controls */}
          <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col gap-2 bg-gradient-to-t from-[#080808] via-[#080808]/80 to-transparent px-4 sm:px-6 pt-8 pb-4">
            <input
              type="range"
              min={0}
              max={TOTAL_DURATION}
              step={0.1}
              value={Math.min(TOTAL_DURATION, elapsed)}
              onChange={(e) => handleScrub(parseFloat(e.target.value))}
              aria-label="Campaign video timeline"
              className="h-1 w-full cursor-pointer accent-[#8D2338]"
            />

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? 'Pause campaign film' : 'Play campaign film'}
                  className="inline-flex items-center gap-1.5 border border-[rgba(213,201,186,0.2)] bg-[#080808]/85 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#F2F0ED] hover:border-[#8D2338] cursor-pointer"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{playing ? 'PAUSE' : 'PLAY'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Restart 16s campaign film"
                  className="border border-[rgba(213,201,186,0.2)] bg-[#080808]/85 p-1.5 text-[#B8B8B8] hover:border-[#8D2338] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute video audio' : 'Mute video audio'}
                  className="inline-flex items-center gap-1.5 border border-[rgba(213,201,186,0.2)] bg-[#080808]/85 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#B8B8B8] hover:border-[#8D2338] cursor-pointer"
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#8D2338]" />}
                  <span className="hidden sm:inline">{muted ? 'MUTED' : 'AUDIO ON'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCrtOn((v) => !v)}
                  className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] cursor-pointer ${crtOn
                    ? 'border-[#8D2338] bg-[#390D19]/75 text-[#F2F0ED]'
                    : 'border-[rgba(213,201,186,0.2)] bg-[#080808]/85 text-[#B8B8B8]'
                    }`}
                >
                  <Tv className="h-3.5 w-3.5" />
                  CRT
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  className="border border-[rgba(213,201,186,0.2)] bg-[#080808]/85 p-1.5 text-[#B8B8B8] hover:border-[#8D2338] cursor-pointer"
                >
                  {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
