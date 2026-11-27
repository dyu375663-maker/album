import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Trash2, Plus } from 'lucide-react';
import { AlbumPhoto } from '../types/album';

interface OverviewModalProps {
  isOpen: boolean;
  photos: AlbumPhoto[];
  activePhotoIndex: number;
  onClose: () => void;
  onSelectPhoto: (index: number) => void;
  onMovePhoto: (index: number, direction: -1 | 1) => void;
  onDeletePhoto: (id: string) => void;
  onAddMoreClick: () => void;
}

export function OverviewModal({
  isOpen,
  photos,
  activePhotoIndex,
  onClose,
  onSelectPhoto,
  onMovePhoto,
  onDeletePhoto,
  onAddMoreClick,
}: OverviewModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="전체 페이지 보기"
      className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="bg-white border border-zinc-200 rounded-2xl shadow-xl w-full max-w-5xl max-h-[86vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
              전체 페이지 구성
            </h2>
            <span className="text-xs font-mono text-zinc-500 tabular-nums">
              총 {photos.length}쪽
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onAddMoreClick}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>사진 추가</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="전체 페이지 보기 닫기"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {photos.map((photo, idx) => {
            const isActive = idx === activePhotoIndex;
            return (
              <div
                key={photo.id}
                className={`rounded-xl border bg-white overflow-hidden flex flex-col transition-colors ${
                  isActive
                    ? 'border-blue-600 ring-1 ring-blue-600'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectPhoto(idx);
                    onClose();
                  }}
                  className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="aspect-[4/3] w-full bg-zinc-50 border-b border-zinc-100 p-2 flex items-center justify-center overflow-hidden">
                    <img
                      src={photo.src}
                      alt={photo.title || photo.fileName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="p-3.5 space-y-1">
                    <div className="text-[11px] font-mono text-zinc-400 tabular-nums">
                      Page {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="text-sm font-semibold text-zinc-900 truncate">
                      {photo.title.trim() || '제목 없음'}
                    </div>
                    <p className="text-xs text-zinc-500 line-clamp-2 min-h-[2rem]">
                      {photo.description.trim() || '설명이 아직 없습니다.'}
                    </p>
                  </div>
                </button>

                <div className="px-3.5 py-2.5 border-t border-zinc-100 flex items-center justify-between bg-zinc-50/70">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onMovePhoto(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`${idx + 1}번 페이지 앞으로 이동`}
                      className="p-1.5 text-zinc-600 hover:text-zinc-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed rounded"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMovePhoto(idx, 1)}
                      disabled={idx === photos.length - 1}
                      aria-label={`${idx + 1}번 페이지 뒤로 이동`}
                      className="p-1.5 text-zinc-600 hover:text-zinc-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed rounded"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeletePhoto(photo.id)}
                    aria-label={`${idx + 1}번 페이지 삭제`}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs text-zinc-500 hover:text-red-600 cursor-pointer rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>삭제</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
