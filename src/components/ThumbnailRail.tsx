import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { AlbumPhoto } from '../types/album';

interface ThumbnailRailProps {
  photos: AlbumPhoto[];
  includeCover: boolean;
  includeClosing: boolean;
  activeSlot: number; // -1 for cover, 0..n-1 for photo, n for closing
  onSelectSlot: (slot: number) => void;
  onMovePhoto: (index: number, direction: -1 | 1) => void;
  onDeletePhoto: (id: string) => void;
  onAddMoreClick: () => void;
}

export function ThumbnailRail({
  photos,
  includeCover,
  includeClosing,
  activeSlot,
  onSelectSlot,
  onMovePhoto,
  onDeletePhoto,
  onAddMoreClick,
}: ThumbnailRailProps) {
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});

  return (
    <section
      aria-label="페이지 목록"
      className="bg-white border-t border-zinc-200 py-4 px-4 sm:px-8"
    >
      <div className="max-w-[1440px] mx-auto flex items-center gap-3 overflow-x-auto pb-1">
        {includeCover && (
          <button
            type="button"
            onClick={() => onSelectSlot(-1)}
            className={`group shrink-0 w-28 h-20 rounded-lg border text-left p-2.5 flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeSlot === -1
                ? 'border-blue-600 bg-blue-50/40'
                : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300'
            }`}
          >
            <span className="text-[11px] font-mono text-zinc-500">COVER</span>
            <span className="text-xs font-medium text-zinc-900 truncate">표지 페이지</span>
          </button>
        )}

        {photos.map((photo, idx) => {
          const isActive = activeSlot === idx;
          return (
            <div
              key={photo.id}
              className={`group relative shrink-0 w-36 rounded-lg border transition-colors bg-white overflow-hidden ${
                isActive
                  ? 'border-blue-600 ring-1 ring-blue-600'
                  : 'border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectSlot(idx)}
                className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div className="w-full h-16 bg-zinc-100 overflow-hidden flex items-center justify-center">
                  {failedMap[photo.id] ? (
                    <ImageIcon className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                  ) : (
                    <img
                      src={photo.src}
                      alt={photo.title || photo.fileName}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedMap((prev) => ({ ...prev, [photo.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="px-2 py-1.5 flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-zinc-400 tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs text-zinc-800 truncate">
                    {photo.title.trim() || '제목 없음'}
                  </span>
                </div>
              </button>

              <div
                className={`absolute top-1 right-1 flex items-center gap-0.5 bg-white/95 border border-zinc-200 rounded-md p-0.5 shadow-xs transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMovePhoto(idx, -1);
                  }}
                  disabled={idx === 0}
                  aria-label={`${idx + 1}번 사진 앞으로 이동`}
                  className="p-1 text-zinc-600 hover:text-zinc-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed rounded"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMovePhoto(idx, 1);
                  }}
                  disabled={idx === photos.length - 1}
                  aria-label={`${idx + 1}번 사진 뒤로 이동`}
                  className="p-1 text-zinc-600 hover:text-zinc-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed rounded"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePhoto(photo.id);
                  }}
                  aria-label={`${idx + 1}번 사진 삭제`}
                  className="p-1 text-zinc-500 hover:text-red-600 cursor-pointer rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}

        {includeClosing && (
          <button
            type="button"
            onClick={() => onSelectSlot(photos.length)}
            className={`group shrink-0 w-28 h-[88px] rounded-lg border text-left p-2.5 flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeSlot === photos.length
                ? 'border-blue-600 bg-blue-50/40'
                : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300'
            }`}
          >
            <span className="text-[11px] font-mono text-zinc-500">EPILOGUE</span>
            <span className="text-xs font-medium text-zinc-900 truncate">마무리 페이지</span>
          </button>
        )}

        <button
          type="button"
          onClick={onAddMoreClick}
          className="shrink-0 w-28 h-[88px] rounded-lg border border-dashed border-zinc-300 hover:border-blue-600 hover:bg-blue-50/30 text-zinc-600 hover:text-blue-600 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          <span className="text-xs font-medium whitespace-nowrap">사진 추가</span>
        </button>
      </div>
    </section>
  );
}
