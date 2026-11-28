import React, { useState } from 'react';
import { X, Play, Share2, Shuffle } from 'lucide-react';
import { Playlist, Track, VehicleCategory } from '../types';

interface QueueFloatingCardProps {
  isOpen: boolean;
  onClose: () => void;
  playlists: Playlist[];
  tracks: Track[];
  activePlaylistId: string;
  onSelectPlaylist: (id: string) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
  onTogglePlay: () => void;
  onMoodSwing: () => void;
  onOpenShare: () => void;
  activeCategory: VehicleCategory;
}

export const QueueFloatingCard: React.FC<QueueFloatingCardProps> = ({
  isOpen,
  onClose,
  playlists,
  tracks,
  activePlaylistId,
  onSelectPlaylist,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onTogglePlay,
  onMoodSwing,
  onOpenShare,
  activeCategory,
}) => {
  const [langHindi, setLangHindi] = useState(false);

  if (!isOpen) return null;

  const isBusOrCar = activeCategory === 'bus' || activeCategory === 'car';
  const currentCategoryPlaylists = isBusOrCar
    ? playlists.filter((p) => p.category === 'bus' || p.category === 'car')
    : playlists.filter((p) => p.category === 'bike');

  const playlistTracks = tracks.filter(
    (t) => t.playlistId === activePlaylistId
  );
  // All mystery cassettes are available across Bus, Car, and Bike modes
  const displayTracks = playlistTracks.length > 0 ? playlistTracks : tracks;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[85dvh] rounded-t-3xl sm:rounded-3xl bg-[#1c120c]/95 border border-amber-900/60 shadow-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 text-stone-100 flex flex-col justify-between overflow-hidden backdrop-blur-xl ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Row with Tabs matching reference Frame 00:15 */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-800">
          {/* Scrollable Playlist Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {currentCategoryPlaylists.map((pl) => {
              const isSelected = pl.id === activePlaylistId;
              const shortTitle = pl.title
                .replace('Special', '')
                .replace('Hits', '')
                .replace('Collection', '')
                .trim()
                .toUpperCase();

              return (
                <button
                  key={pl.id}
                  onClick={() => onSelectPlaylist(pl.id)}
                  className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-stone-950 shadow-md font-extrabold'
                      : 'bg-stone-900/80 text-stone-400 hover:text-white hover:bg-stone-800'
                  }`}
                >
                  {shortTitle || pl.title}
                </button>
              );
            })}
          </div>

          {/* Right Header Controls: Counter & EN/HI toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono text-stone-400 font-bold hidden sm:inline">
              {displayTracks.length} TRACKS
            </span>

            <button
              onClick={() => setLangHindi(!langHindi)}
              className="min-h-[36px] min-w-[36px] px-2.5 py-1 rounded-lg bg-stone-900 text-xs font-bold text-amber-400 border border-stone-800 hover:bg-stone-800 cursor-pointer"
            >
              {langHindi ? 'हि' : 'EN'}
            </button>

            <button
              onClick={onClose}
              aria-label="Close queue"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-stone-400 hover:text-white bg-stone-900 hover:bg-stone-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Tracklist matching reference Frame 00:15 */}
        <div className="flex-1 overflow-y-auto my-3 pr-1 space-y-1.5 max-h-[50vh]">
          {displayTracks.map((track, idx) => {
            const isCurrent = currentTrack?.id === track.id;
            const trackNum = (idx + 1).toString().padStart(2, '0');

            return (
              <div
                key={track.id}
                onClick={() => {
                  if (isCurrent) {
                    onTogglePlay();
                  } else {
                    onPlayTrack(track);
                  }
                }}
                className={`group flex items-center justify-between p-2.5 sm:p-3 rounded-2xl transition-all cursor-pointer border ${
                  isCurrent
                    ? 'bg-amber-950/60 border-amber-500/50 text-white shadow-lg shadow-amber-950/50'
                    : 'hover:bg-stone-900/70 border-transparent text-stone-300 hover:text-white'
                }`}
              >
                {/* Track Number & Title */}
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                  <span
                    className={`font-mono text-xs w-6 shrink-0 font-bold ${
                      isCurrent ? 'text-amber-400' : 'text-stone-500'
                    }`}
                  >
                    {trackNum}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs sm:text-sm font-bold truncate leading-tight ${
                        isCurrent ? 'text-amber-200' : 'text-stone-100'
                      }`}
                    >
                      {langHindi ? track.titleHindi || track.title : track.title}
                    </div>
                    <div className="text-[11px] text-stone-400 truncate mt-0.5">
                      {track.artist}
                    </div>
                  </div>
                </div>

                {/* Right: Audio Wave / Duration / Play status */}
                <div className="flex items-center gap-3 shrink-0">
                  {isCurrent && isPlaying ? (
                    <div className="flex items-center gap-0.5 h-3">
                      <span className="w-0.5 h-full bg-amber-400 animate-bounce" />
                      <span className="w-0.5 h-2 bg-amber-400 animate-pulse" />
                      <span className="w-0.5 h-3 bg-amber-400 animate-bounce" />
                    </div>
                  ) : (
                    <Play className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-stone-300 transition-opacity" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Bar */}
        <div className="pt-3 border-t border-stone-800 flex items-center justify-between gap-2">
          <button
            onClick={onMoodSwing}
            className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/45 flex items-center gap-1.5 text-xs font-bold text-amber-300 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Mood Swing</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenShare();
            }}
            className="min-h-[40px] flex items-center gap-2 text-xs font-bold text-stone-300 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share Ticket</span>
          </button>

          <span className="hidden md:inline text-[10px] text-stone-500 font-mono">
            Press [Q] to close
          </span>
        </div>
      </div>
    </div>
  );
};
