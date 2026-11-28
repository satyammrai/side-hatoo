import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  Shuffle,
  Volume2,
  VolumeX,
  ListMusic,
  Coffee,
  ChevronDown,
  Eye,
  EyeOff,
  Instagram,
} from 'lucide-react';
import { Track, UserRoleMode, VehicleCategory, VehicleWorldConfig } from '../types';

interface HeroSectionProps {
  world: VehicleWorldConfig;
  activeCategory: VehicleCategory;
  onSelectCategory: (category: VehicleCategory) => void;
  userRole: UserRoleMode;
  onSelectRole: (role: UserRoleMode) => void;
  onOpenRoleModal: () => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  onTogglePlay: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (vol: number) => void;
  onTriggerHorn: (forceHorn?: 1 | 2) => 1 | 2;
  lastHornNumber: 1 | 2;
  isHornHonking?: boolean;
  onPlayChai: () => void;
  onOpenQueue: () => void;
  onOpenShare: () => void;
  isZenMode: boolean;
  onToggleZenMode: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  world,
  activeCategory,
  onSelectCategory,
  userRole,
  onSelectRole,
  onOpenRoleModal,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  onTogglePlay,
  onPrevious,
  onNext,
  onSeek,
  onVolumeChange,
  onTriggerHorn,
  lastHornNumber,
  isHornHonking = false,
  onPlayChai,
  onOpenQueue,
  onOpenShare,
  isZenMode,
  onToggleZenMode,
}) => {
  // Live digital clock: HH : MM SS
  const [timeString, setTimeString] = useState({ hours: '13', minutes: '50', seconds: '00' });
  const [colonVisible, setColonVisible] = useState(true);
  const [internalHornHonking, setInternalHornHonking] = useState(false);
  const [activeHornNum, setActiveHornNum] = useState<1 | 2>(lastHornNumber);
  const [chaiMessage, setChaiMessage] = useState<string | null>(null);
  const [moodMessage, setMoodMessage] = useState<string | null>(null);

  // Active vibration state combining prop and local click
  const activeHonk = isHornHonking || internalHornHonking;

  useEffect(() => {
    setActiveHornNum(lastHornNumber);
  }, [lastHornNumber]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeString({
        hours: now.getHours().toString().padStart(2, '0'),
        minutes: now.getMinutes().toString().padStart(2, '0'),
        seconds: now.getSeconds().toString().padStart(2, '0'),
      });
      setColonVisible((prev) => !prev);
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleHornClick = () => {
    const hornPlayed = onTriggerHorn();
    setActiveHornNum(hornPlayed);
    setInternalHornHonking(true);
    setTimeout(() => setInternalHornHonking(false), 1400);
  };

  const handleChaiClick = () => {
    onPlayChai();
    setChaiMessage('☕ Cutting Chai served! +50 Driver Energy');
    setTimeout(() => setChaiMessage(null), 3000);
  };

  const handleMoodSwingClick = () => {
    onNext();
    setMoodMessage('🎲 Mood Swing · Random Mystery Cassette Playing!');
    setTimeout(() => setMoodMessage(null), 2600);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(ratio * duration);
  };

  const scrollToEmptyView = () => {
    const el = document.getElementById('empty-video-screen');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full relative flex flex-col text-[#f5efe6] select-none">
      {/* 
        VIEW 1: TOP INTRO VIEW (100vh)
        Contains Top Navigation, Grand Headline "बस ड्राइवर", Horn & Chai Buttons
        As the user scrolls down, this scrolls up and out of view, revealing the empty video view!
      */}
      <section className="min-h-[100dvh] flex flex-col justify-between relative z-10 px-4 sm:px-6 lg:px-8 pt-[max(0.75rem,env(safe-area-inset-top))] pb-28 sm:pb-32">
        {/* TOP BAR */}
        <div>
          <header className="w-full flex items-center justify-between gap-2 sm:gap-4">
            {/* Top-Left: Yellow bus icon + Devanagari title + Subtitle */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-black p-1 flex items-center justify-center shadow-xl shadow-amber-950/60 shrink-0 border border-amber-500/40 ring-1 ring-white/10 overflow-hidden group">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-11-10_at_5.34.06_PM__1__64f30d00.jpeg"
                  alt="Safar Beats Bus Logo"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="min-w-0">
                <div className="font-devanagari text-lg sm:text-2xl font-black text-white leading-tight tracking-tight drop-shadow-md truncate">
                  {world.heroHeadline}
                </div>
                <div className="text-[10px] sm:text-[11px] font-bold text-stone-300 tracking-wider uppercase font-mono truncate">
                  NH 48 · DELHI — MUMBAI
                </div>
              </div>
            </div>

            {/* Desktop Center (lg+): Category & Role Switcher */}
            <div className="hidden lg:flex items-center gap-2">
              {/* Category Switcher */}
              <div className="flex items-center p-1 rounded-full bg-black/60 backdrop-blur-md border border-stone-800 text-xs font-bold">
                <button
                  onClick={() => onSelectCategory('bus')}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                    activeCategory === 'bus' ? 'bg-[#f59e0b] text-black shadow-md' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  BUS
                </button>
                <button
                  onClick={() => onSelectCategory('car')}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                    activeCategory === 'car' ? 'bg-[#f59e0b] text-black shadow-md' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  CAR
                </button>
                <button
                  onClick={() => onSelectCategory('bike')}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                    activeCategory === 'bike' ? 'bg-[#f59e0b] text-black shadow-md' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  BIKE
                </button>
              </div>

              {/* Drive vs Ride Mode */}
              <div className="flex items-center p-1 rounded-full bg-black/60 backdrop-blur-md border border-stone-800 text-xs font-bold">
                <button
                  onClick={() => onSelectRole('drive')}
                  title="Endless Highway POV Driver Video"
                  className={`px-3 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                    userRole === 'drive' ? 'bg-amber-500 text-black shadow-md' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  🚗 DRIVE
                </button>
                <button
                  onClick={() => onSelectRole('ride')}
                  title="Scenic Road Passenger View"
                  className={`px-3 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                    userRole === 'ride' ? 'bg-amber-500 text-black shadow-md' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  💺 RIDE
                </button>
              </div>
            </div>

            {/* Top-Right: Digital Clock & Driver Profile button */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              {/* Digital Clock */}
              <div className="font-mono text-xs sm:text-base font-bold text-stone-200 tracking-wider flex items-center tabular-nums">
                <span>{timeString.hours}</span>
                <span className={`mx-0.5 ${colonVisible ? 'opacity-100' : 'opacity-20'}`}>:</span>
                <span>{timeString.minutes}</span>
                <span className="hidden min-[380px]:inline text-[10px] sm:text-[11px] text-stone-400 ml-1 sm:ml-1.5 opacity-80">
                  {timeString.seconds}
                </span>
              </div>

              {/* Driver Profile Button: Satya Rai */}
              <button
                onClick={onOpenRoleModal}
                title="Driver Satya Rai (@satya_raiii)"
                className="min-h-[44px] min-w-[44px] sm:min-w-0 flex items-center justify-center gap-2 px-2.5 sm:px-4 py-1.5 rounded-full bg-[#1e140d]/90 hover:bg-[#2c1d13] text-stone-200 hover:text-white border border-amber-900/40 text-xs font-semibold shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer ring-1 ring-white/10"
              >
                <span className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center text-white shrink-0">
                  <Instagram className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                </span>
                <span className="hidden sm:inline font-mono font-bold text-amber-300">@satya_raiii</span>
              </button>
            </div>
          </header>

          {/* Tablet-Only Bar (768px - 1023px): Full Bus / Car / Bike + Drive / Ride with generous breathing room */}
          <div className="hidden md:flex lg:hidden items-center justify-center gap-3 mt-3">
            <div className="flex items-center p-1 rounded-full bg-black/60 backdrop-blur-md border border-stone-800 text-xs font-bold">
              <button
                onClick={() => onSelectCategory('bus')}
                className={`min-h-[38px] px-4 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  activeCategory === 'bus' ? 'bg-[#f59e0b] text-black shadow-md' : 'text-stone-300 hover:text-white'
                }`}
              >
                BUS
              </button>
              <button
                onClick={() => onSelectCategory('car')}
                className={`min-h-[38px] px-4 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  activeCategory === 'car' ? 'bg-[#f59e0b] text-black shadow-md' : 'text-stone-300 hover:text-white'
                }`}
              >
                CAR
              </button>
              <button
                onClick={() => onSelectCategory('bike')}
                className={`min-h-[38px] px-4 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  activeCategory === 'bike' ? 'bg-[#f59e0b] text-black shadow-md' : 'text-stone-300 hover:text-white'
                }`}
              >
                BIKE
              </button>
            </div>

            <div className="flex items-center p-1 rounded-full bg-black/60 backdrop-blur-md border border-stone-800 text-xs font-bold">
              <button
                onClick={() => onSelectRole('drive')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  userRole === 'drive' ? 'bg-amber-500 text-black shadow-md' : 'text-stone-400 hover:text-white'
                }`}
              >
                🚗 DRIVE
              </button>
              <button
                onClick={() => onSelectRole('ride')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  userRole === 'ride' ? 'bg-amber-500 text-black shadow-md' : 'text-stone-400 hover:text-white'
                }`}
              >
                💺 RIDE
              </button>
            </div>
          </div>

          {/* Phone-Only Bar (< 768px): BUS ONLY (no Car or Bike) + Drive / Ride toggle */}
          <div className="flex md:hidden items-center justify-center gap-2 mt-3">
            <div className="flex items-center p-1 rounded-full bg-black/60 backdrop-blur-md border border-stone-800 text-xs font-bold">
              <span className="px-3 py-1.5 rounded-full bg-[#f59e0b] text-black font-extrabold whitespace-nowrap">
                🚌 BUS
              </span>
              <button
                onClick={() => onSelectRole('drive')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  userRole === 'drive' ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40' : 'text-stone-300 hover:text-white'
                }`}
              >
                🚗 DRIVE
              </button>
              <button
                onClick={() => onSelectRole('ride')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  userRole === 'ride' ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40' : 'text-stone-300 hover:text-white'
                }`}
              >
                💺 RIDE
              </button>
            </div>
          </div>
        </div>

        {/* CENTER STAGE: Central Vehicle Headline Banner + Action Buttons */}
        <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 text-center my-auto flex flex-col items-center justify-center">
          {/* Kicker */}
          <div className="text-[10px] sm:text-xs font-bold text-stone-300 tracking-[0.22em] sm:tracking-[0.25em] uppercase mb-1">
            NON-STOP HIGHWAY RADIO
          </div>

          {/* Clean Grand Headline with Acoustic Horn Vibration */}
          <h1
            className={`font-devanagari text-5xl min-[390px]:text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black text-white tracking-tight leading-none drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)] select-none my-1 transition-transform duration-100 ${
              activeHonk
                ? 'animate-horn-vibrate scale-[1.03] text-amber-100 drop-shadow-[0_0_45px_rgba(245,158,11,1)]'
                : ''
            }`}
          >
            {world.heroHeadline}
          </h1>

          {/* Center Road Subtitle: ALL NIGHT ON NH 48 */}
          <div className="text-[10px] sm:text-xs font-bold text-stone-300 tracking-[0.18em] sm:tracking-[0.2em] uppercase font-mono mt-1.5 mb-3 sm:mb-4">
            ALL NIGHT ON NH 48
          </div>

          {/* Interactive Action Buttons: Horn, Chai & Random Mood Swing */}
          <div className="flex flex-col min-[460px]:flex-row flex-wrap items-center justify-center gap-2.5 sm:gap-4 mt-1 w-full sm:w-auto">
            {/* Button 1: HORN OK PLEASE (Plays Horn 1 & Horn 2 one by one) */}
            <button
              onClick={handleHornClick}
              className={`group w-full max-w-[270px] min-[460px]:w-auto min-h-[48px] sm:min-h-[52px] flex items-center justify-center gap-3 px-6 sm:px-8 py-2 sm:py-3 rounded-full transition-all duration-150 cursor-pointer shadow-2xl border ${
                activeHonk
                  ? 'bg-amber-500 text-stone-950 scale-105 border-amber-300 shadow-amber-500/50 ring-4 ring-amber-400/40'
                  : 'bg-[#18110b]/95 hover:bg-[#251810] text-stone-100 hover:text-white border-amber-900/60 ring-1 ring-white/10'
              }`}
            >
              {/* Loudspeaker pink megaphone icon */}
              <div className="w-6 h-6 shrink-0 relative flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg viewBox="0 0 24 24" className="w-6 h-6">
                  <path d="M19 4.5v15c0 .6-.7.9-1.2.6L12 15H8c-1.1 0-2-.9-2-2v-2c0-1.1.9-2 2-2h4l5.8-5.1c.5-.3 1.2 0 1.2.6z" fill="#f43f5e" />
                  <rect x="3" y="9" width="5" height="6" rx="1" fill="#f3f4f6" />
                  <path d="M21 9c.8 1 .8 3 0 4" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                  <path d="M22.5 7c1.5 2 1.5 6 0 8" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                </svg>
              </div>
              <div className="text-left leading-tight">
                <div className="font-devanagari text-base sm:text-lg font-black text-white tracking-tight">
                  हॉर्न ओके प्लीज़
                </div>
                <div className="text-[10px] tracking-wider text-[#f59e0b] font-mono flex items-center gap-1.5 font-extrabold">
                  <span>HORN OK PLEASEEEE</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#2a170b] text-amber-300 border border-amber-500/50 font-bold">
                    #{activeHornNum}
                  </span>
                </div>
              </div>
            </button>

            {/* Button 2: Chai for the driver */}
            <button
              onClick={handleChaiClick}
              className="w-full max-w-[270px] min-[460px]:w-auto min-h-[46px] sm:min-h-[52px] flex items-center justify-center gap-2.5 px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-sm sm:text-base font-extrabold bg-[#f59e0b] hover:bg-[#fbbf24] text-stone-950 shadow-2xl transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer border border-amber-300"
            >
              <Coffee className="w-5 h-5 fill-black text-black shrink-0" />
              <span className="font-display font-extrabold tracking-tight whitespace-nowrap">Chai for the driver</span>
            </button>

            {/* Button 3: Random Mood Swing */}
            <button
              onClick={handleMoodSwingClick}
              title="Play Random Next Mystery Cassette (N)"
              className="w-full max-w-[270px] min-[460px]:w-auto min-h-[46px] sm:min-h-[52px] flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-extrabold bg-[#1c130d]/95 hover:bg-[#2a1b12] text-amber-300 hover:text-amber-200 border border-amber-500/45 shadow-2xl transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer ring-1 ring-white/10"
            >
              <Shuffle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-display font-extrabold tracking-tight whitespace-nowrap">Mood Swing</span>
            </button>
          </div>

          {/* Fun Chai / Mood Swing Toasts */}
          {(chaiMessage || moodMessage) && (
            <div className="mt-2.5 px-4 py-1.5 rounded-full bg-black/80 backdrop-blur-md text-amber-300 text-xs font-bold border border-amber-500/40 shadow-xl animate-bounce">
              {moodMessage || chaiMessage}
            </div>
          )}
          {/* Gentle scroll invitation down into the empty video view */}
          <button
            onClick={scrollToEmptyView}
            className="mt-3 sm:mt-5 min-h-[40px] px-3 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-amber-400/90 hover:text-amber-300 transition-colors cursor-pointer group"
          >
            <span>Scroll for pure empty video view</span>
            <ChevronDown className="w-4 h-4 group-hover:translate-y-1 transition-transform animate-bounce" />
          </button>
        </div>

      </section>

      {/* 
        VIEW 2: THE EMPTY VIDEO VIEW
      */}
      <section
        id="empty-video-screen"
        className="min-h-[100dvh] w-full relative z-10 flex flex-col justify-end pb-28 px-4 sm:px-6 pointer-events-none"
      >
        {/* Subtle Zen prompt: desktop-only hover hint so mobile taps never show broken text over the bus */}
        <div className="hidden md:block mx-auto mb-auto pt-16 text-center pointer-events-auto opacity-0 hover:opacity-100 transition-opacity duration-300 max-w-full">
          <span className="inline-block px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-amber-300/80 text-xs font-mono border border-amber-500/20">
            Zen Video Mode · Pure Road Acoustics · Scroll back up for controls
          </span>
        </div>
      </section>

      {/* 
        FLOATING PLAYER DOCK: Always pinned at the bottom of the viewport
      */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-30 px-2.5 sm:px-6 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2 transition-all duration-300 ${
          isZenMode ? 'translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100 pointer-events-auto'
        }`}
      >
        {/* Floating Player Dock */}
        <div className="max-w-4xl mx-auto rounded-2xl sm:rounded-3xl bg-[#22140b]/94 backdrop-blur-2xl border border-[#4a2e1b]/80 px-3 py-2.5 sm:py-3 sm:px-6 shadow-2xl ring-1 ring-white/10 text-stone-200">
          <div className="flex items-center justify-between gap-2 sm:gap-6">
            {/* Left Zone: Circular Vinyl Album Art + Track Info + Desktop/Tablet Scrub Bar */}
            <div className="flex items-center gap-2.5 sm:gap-4 flex-1 min-w-0">
              {/* Circular Vinyl Album Art */}
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden shadow-lg shrink-0 border-2 border-amber-500/40 bg-black">
                <img
                  src={currentTrack?.coverUrl || '/assets/aistudio/silsile_cover.jpg'}
                  alt={currentTrack?.title || 'Album Art'}
                  className={`w-full h-full object-cover ${isPlaying ? 'animate-vinyl-spin' : ''}`}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 rounded-full border-2 border-black/50 pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-600 border border-white" />
              </div>

              {/* Title & Tablet/Desktop Scrub Bar */}
              <div className="flex-1 min-w-0">
                <div className="min-w-0">
                  <span className="text-xs sm:text-sm font-bold text-white truncate block">
                    {currentTrack?.title || 'Mystery Cassette #01'}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-stone-400 truncate block">
                    {currentTrack?.artist || 'NH 48 Highway Radio · Mood Swing'}
                  </span>
                </div>

                {/* Progress Bar for Tablet/Desktop (sm+) */}
                <div className="hidden sm:flex items-center gap-2 mt-1">
                  <span className="font-mono text-[10px] text-stone-400 w-8 text-right tabular-nums">
                    {formatTime(currentTime)}
                  </span>
                  <div
                    onClick={handleProgressBarClick}
                    className="relative flex-1 h-1.5 bg-stone-800 rounded-full cursor-pointer group"
                  >
                    <div
                      className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    />
                    <div
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white shadow scale-0 group-hover:scale-100 transition-transform"
                      style={{ left: `${progressPercent}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-stone-400 w-8 tabular-nums">
                    {formatTime(duration)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Zone: Controls */}
            <div className="flex items-center gap-0.5 sm:gap-2.5 shrink-0">
              {/* Prev */}
              <button
                onClick={onPrevious}
                title="Previous / Replay (P)"
                className="hidden min-[400px]:flex min-w-[36px] min-h-[40px] sm:min-w-[40px] items-center justify-center text-stone-300 hover:text-white transition-colors cursor-pointer"
              >
                <SkipBack className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </button>

              {/* White Play / Pause Circle */}
              <button
                onClick={onTogglePlay}
                title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white hover:bg-stone-100 text-stone-950 flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              {/* Random Mood Swing (Play Random Next) */}
              <button
                onClick={handleMoodSwingClick}
                title="Random Mood Swing · Play Next (N)"
                className="min-w-[40px] min-h-[40px] px-2.5 sm:px-3.5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/45 text-amber-300 hover:text-amber-200 flex items-center justify-center gap-1.5 text-xs font-bold transition-all active:scale-95 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="hidden min-[380px]:inline sm:hidden">Mood</span>
                <span className="hidden sm:inline">Mood Swing</span>
              </button>

              {/* Volume */}
              <button
                onClick={() => onVolumeChange(volume === 0 ? 0.85 : 0)}
                title="Volume"
                className="min-w-[40px] min-h-[40px] hidden sm:flex items-center justify-center text-stone-400 hover:text-white transition-colors cursor-pointer"
              >
                {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {/* Queue */}
              <button
                onClick={onOpenQueue}
                title="Open Track Details & Queue (Q)"
                className="min-w-[38px] min-h-[40px] sm:min-w-[40px] flex items-center justify-center text-stone-400 hover:text-white transition-colors cursor-pointer"
              >
                <ListMusic className="w-4 h-4" />
              </button>

              {/* Zen / Empty Screen toggle button */}
              <button
                onClick={onToggleZenMode}
                title="Toggle Pure Video Mode (V) - Hide all UI"
                className="min-w-[38px] min-h-[40px] sm:min-w-[40px] flex items-center justify-center text-stone-400 hover:text-amber-300 transition-colors cursor-pointer"
              >
                <EyeOff className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile-Only Full-Width Touch Scrub Bar (< 640px) */}
          <div className="flex sm:hidden items-center gap-2 mt-2 pt-1.5 border-t border-white/5">
            <span className="font-mono text-[10px] text-stone-400 w-8 text-right tabular-nums">
              {formatTime(currentTime)}
            </span>
            <div
              onClick={handleProgressBarClick}
              className="relative flex-1 py-2 cursor-pointer flex items-center"
            >
              <div className="relative w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
            <span className="font-mono text-[10px] text-stone-400 w-8 tabular-nums">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Keyboard Shortcuts Strip: Shown on tablets/desktops (md+) */}
        <div className="max-w-4xl mx-auto mt-2 hidden md:flex flex-wrap items-center justify-between text-[10px] text-stone-400 px-2 py-0.5">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 font-mono">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300">Space</kbd>
              <span>PLAY / PAUSE</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300">←</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300">→</kbd>
              <span>SEEK</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300">N</kbd>
              <span>MOOD SWING</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300">H</kbd>
              <span>HORN</span>
            </span>
            <span className="flex items-center gap-1.5 text-amber-400/90 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>CONTINUOUS LOOP ACTIVE</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300">V</kbd>
              <span>PURE VIDEO</span>
            </span>
          </div>

          {/* Quick scroll button */}
          <button
            onClick={scrollToEmptyView}
            className="flex items-center gap-1 text-[10px] text-amber-400/90 hover:text-amber-300 transition-colors cursor-pointer font-sans font-semibold ml-auto"
          >
            <span>Empty Video Screen</span>
            <ChevronDown className="w-3 h-3 animate-bounce" />
          </button>
        </div>
      </div>

      {/* Zen Mode Floating Un-hide Button */}
      {isZenMode && (
        <button
          onClick={onToggleZenMode}
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 sm:right-6 z-40 min-h-[44px] px-4 py-2 rounded-full bg-black/80 hover:bg-black text-amber-300 border border-amber-500/40 shadow-2xl flex items-center gap-2 text-xs font-bold transition-all hover:scale-105 cursor-pointer backdrop-blur-md"
        >
          <Eye className="w-4 h-4" />
          <span>Show Controls</span>
        </button>
      )}
    </div>
  );
};
