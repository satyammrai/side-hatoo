import React, { useEffect, useRef, useState } from 'react';
import { VehicleCategory } from '../types';
import { audioEngine } from '../services/audioEngine';

interface DashboardStatsProps {
  activeCategory: VehicleCategory;
  isPlaying: boolean;
  ambientVolume: number;
  isAmbienceActive: boolean;
}

const MAX_SPEED_BY_VEHICLE: Record<VehicleCategory, number> = {
  bus: 120,
  car: 160,
  bike: 140,
};

type PaceTier = 'IDLE' | 'SLOW' | 'MEDIUM' | 'FAST';

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  activeCategory,
  isPlaying,
  ambientVolume,
  isAmbienceActive,
}) => {
  const maxSpeed = MAX_SPEED_BY_VEHICLE[activeCategory];

  const [displaySpeed, setDisplaySpeed] = useState<number>(0);
  const [needleAngle, setNeedleAngle] = useState<number>(-82);
  const [paceTier, setPaceTier] = useState<PaceTier>('IDLE');
  const [bassBands, setBassBands] = useState<[number, number, number, number]>([0.1, 0.1, 0.1, 0.1]);

  // Live external visitor counter state (freevisitorcounters.com)
  const [counterImgSrc, setCounterImgSrc] = useState<string | null>(null);
  const [counterLoadFailed, setCounterLoadFailed] = useState<boolean>(false);
  const hasRegisteredVisitRef = useRef<boolean>(false);

  // Smooth speedometer spring physics state
  const currentSpeedRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastUiCommitRef = useRef<number>(0);

  // Register visit via freevisitorcounters auth script first, then render the live counter badge
  useEffect(() => {
    if (hasRegisteredVisitRef.current || typeof document === 'undefined') return;
    hasRegisteredVisitRef.current = true;

    const cacheBust = Date.now();
    const renderUrl = `https://www.freevisitorcounters.com/en/counter/render/1716618/t/5?cb=${cacheBust}`;

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.src =
      'https://www.freevisitorcounters.com/auth.php?id=2cccd2145d44d098c2e97ef187b5f50df5d91c97';

    const showCounterImage = () => {
      setCounterImgSrc(renderUrl);
    };

    script.onload = showCounterImage;
    script.onerror = showCounterImage;

    // Fallback in case script event is delayed
    const fallbackTimer = window.setTimeout(showCounterImage, 1200);
    document.body.appendChild(script);

    return () => {
      window.clearTimeout(fallbackTimer);
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  // Real-time Song Bass Speed Algorithm loop
  useEffect(() => {
    const step = (timestamp: number) => {
      const telemetry = audioEngine.getBassTelemetry();

      let targetSpeed = 0;
      let nextTier: PaceTier = 'IDLE';

      if (isPlaying) {
        // Song bass FFT drives speed:
        // Less bass -> SLOW (22..48) or MEDIUM (49..84)
        // More bass -> FAST (85..maxSpeed)
        const ambientContribution = isAmbienceActive ? ambientVolume * 18 : 0;
        const shapedBass = Math.pow(telemetry.bass, 0.92);

        if (telemetry.bass < 0.28) {
          // Low bass -> SLOW
          targetSpeed = 22 + (telemetry.bass / 0.28) * 26 + ambientContribution * 0.4;
          nextTier = 'SLOW';
        } else if (telemetry.bass < 0.58) {
          // Moderate bass -> MEDIUM
          const ratio = (telemetry.bass - 0.28) / 0.3;
          targetSpeed = 49 + ratio * 35 + ambientContribution * 0.6;
          nextTier = 'MEDIUM';
        } else {
          // Heavy bass -> FAST surge
          const ratio = Math.min(1, (shapedBass - 0.52) / 0.48);
          targetSpeed = 85 + ratio * (maxSpeed - 85) + ambientContribution * 0.5;
          nextTier = 'FAST';
        }

        targetSpeed = Math.min(maxSpeed, Math.max(18, targetSpeed * telemetry.playbackRate));
      } else {
        targetSpeed = 0;
        nextTier = 'IDLE';
      }

      // Snappy upward response on bass kicks, smooth coasting decay when bass drops
      const prev = currentSpeedRef.current;
      const smoothing = targetSpeed > prev ? 0.2 : 0.065;
      const nextSpeed = prev + (targetSpeed - prev) * smoothing;
      currentSpeedRef.current = nextSpeed < 0.4 && targetSpeed === 0 ? 0 : nextSpeed;

      // Throttle React state updates cleanly (~24fps) for crisp, zero-jank UI
      if (timestamp - lastUiCommitRef.current >= 42) {
        lastUiCommitRef.current = timestamp;
        const rounded = Math.round(currentSpeedRef.current);
        const speedRatio = Math.min(1, Math.max(0, currentSpeedRef.current / maxSpeed));
        // Semi-gauge sweeps from -82deg (0 km/h) to +82deg (maxSpeed)
        const angle = -82 + speedRatio * 164;

        setDisplaySpeed(rounded);
        setNeedleAngle(angle);
        setPaceTier(nextTier);
        setBassBands(
          isPlaying
            ? [
                Math.max(0.14, telemetry.bands[0]),
                Math.max(0.14, telemetry.bands[1]),
                Math.max(0.14, telemetry.bands[2]),
                Math.max(0.14, telemetry.bands[3]),
              ]
            : [0.1, 0.1, 0.1, 0.1]
        );
      }

      if (isPlaying || currentSpeedRef.current > 0.5) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplaySpeed(0);
        setNeedleAngle(-82);
        setPaceTier('IDLE');
        setBassBands([0.1, 0.1, 0.1, 0.1]);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, ambientVolume, isAmbienceActive, maxSpeed]);

  const progressArcRatio = Math.min(1, Math.max(0, displaySpeed / maxSpeed));
  // Semi-circle path length for r=18 (pi * 18 ≈ 56.55)
  const arcLength = 56.55;
  const dashOffset = arcLength * (1 - progressArcRatio);

  const tierLabel =
    paceTier === 'FAST'
      ? 'FAST · BASS SURGE'
      : paceTier === 'MEDIUM'
      ? 'MEDIUM CRUISE'
      : paceTier === 'SLOW'
      ? 'SLOW GLIDE'
      : 'IDLE';

  const tierColorClass =
    paceTier === 'FAST'
      ? 'text-orange-400'
      : paceTier === 'MEDIUM'
      ? 'text-amber-300'
      : paceTier === 'SLOW'
      ? 'text-stone-300'
      : 'text-stone-500';

  return (
    <div className="max-w-4xl mx-auto mb-1.5 sm:mb-2">
      <div className="rounded-xl sm:rounded-2xl bg-[#18100a]/82 backdrop-blur-xl border border-[#4a2e1b]/60 px-3 py-1.5 sm:px-4 sm:py-2 shadow-lg ring-1 ring-white/5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: SVG Rotating Needle Gauge + Song Bass Speed Readout */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          {/* Compact Analog Speedometer Dial */}
          <div className="relative w-11 h-7 sm:w-12 sm:h-7 shrink-0 flex items-end justify-center">
            <svg viewBox="0 0 48 28" className="w-full h-full overflow-visible" aria-hidden="true">
              {/* Background Track Arc */}
              <path
                d="M 6 24 A 18 18 0 0 1 42 24"
                fill="none"
                stroke="rgba(120, 113, 108, 0.35)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Active Speed Arc */}
              <path
                d="M 6 24 A 18 18 0 0 1 42 24"
                fill="none"
                stroke={paceTier === 'FAST' ? '#fb923c' : '#f59e0b'}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset,stroke] duration-75"
              />
              {/* Rotating Needle */}
              <g
                style={{
                  transform: `rotate(${needleAngle}deg)`,
                  transformOrigin: '24px 24px',
                }}
              >
                <line
                  x1="24"
                  y1="24"
                  x2="24"
                  y2="8"
                  stroke="#fff7ed"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="24" cy="24" r="2.75" fill="#f59e0b" stroke="#18100a" strokeWidth="1" />
              </g>
            </svg>
          </div>

          {/* Numeric Speed & Bass Tempo Label */}
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-mono text-sm sm:text-base font-extrabold text-white tabular-nums leading-none">
              {displaySpeed}
            </span>
            <span className="font-mono text-[10px] text-stone-400 uppercase">km/h</span>
            <span className="text-stone-600 text-[10px]" aria-hidden="true">
              ·
            </span>
            <span
              className={`font-mono text-[10px] sm:text-[11px] font-bold tracking-wide truncate ${tierColorClass}`}
            >
              {tierLabel}
            </span>
          </div>

          {/* Subtle 4-band Bass Intensity Meter (tablet & desktop) */}
          <div className="hidden sm:flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
            {bassBands.map((level, idx) => (
              <span
                key={idx}
                className={`w-1 rounded-full origin-bottom transition-transform duration-75 ${
                  paceTier === 'FAST' ? 'bg-orange-400' : 'bg-amber-400/85'
                }`}
                style={{
                  height: '14px',
                  transform: `scaleY(${Math.min(1, Math.max(0.15, level))})`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Right: Live Visitor Counter (freevisitorcounters.com) */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://www.acadoo.de/leistungen/ghostwriter-bachelorarbeit/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline text-[9px] text-stone-500/75 hover:text-stone-300 transition-colors whitespace-nowrap"
          >
            Bachelorarbeit schreiben lassen
          </a>

          <a
            href="https://www.freevisitorcounters.com/en/home/stats/id/1716618"
            target="_blank"
            rel="noopener noreferrer"
            title="Live Visitor Counter"
            className="inline-flex items-center gap-1.5 rounded-lg bg-black/55 px-2 py-1 border border-amber-500/25 hover:border-amber-400/50 transition-colors"
          >
            <span className="font-mono text-[9px] sm:text-[10px] text-stone-400 uppercase tracking-wider whitespace-nowrap">
              Visits
            </span>
            {counterImgSrc && !counterLoadFailed ? (
              <img
                src={counterImgSrc}
                alt="Live Visitor Counter"
                referrerPolicy="no-referrer"
                onError={() => setCounterLoadFailed(true)}
                className="counterimg h-4 sm:h-[18px] w-auto object-contain rounded-sm"
              />
            ) : (
              <span className="font-mono text-[10px] text-amber-300 font-bold tabular-nums">
                LIVE
              </span>
            )}
          </a>
        </div>
      </div>
    </div>
  );
};
