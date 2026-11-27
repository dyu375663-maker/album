/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback, DragEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, Grid, AlertCircle, X, ImageDown, Loader2 } from 'lucide-react';
import {
  AlbumFontStyle,
  AlbumPhoto,
  AlbumSettings,
  AlbumTheme,
  PageOrientation,
} from './types/album';
import {
  SAMPLE_ALBUM_TITLE,
  SAMPLE_CLOSING_MESSAGE,
  SAMPLE_COVER_AUTHOR,
  SAMPLE_COVER_DATE,
  SAMPLE_COVER_SUBTITLE,
  SAMPLE_PHOTOS,
} from './data/samplePhotos';
import { exportAlbumToPdf, exportCurrentPageToPng } from './utils/exportAlbumPdf';
import { HeaderBar } from './components/HeaderBar';
import { EmptyAlbumStage } from './components/EmptyAlbumStage';
import { AlbumSheet } from './components/AlbumSheet';
import { ThumbnailRail } from './components/ThumbnailRail';
import { OverviewModal } from './components/OverviewModal';

function stripExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

function getDefaultDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}. ${m}. ${d}`;
}

export default function App() {
  const [photos, setPhotos] = useState<AlbumPhoto[]>([]);
  const [settings, setSettings] = useState<AlbumSettings>(() => ({
    albumTitle: '나의 포토 앨범',
    coverSubtitle: '',
    coverAuthor: '',
    coverDate: getDefaultDateString(),
    includeCover: true,
    includeClosing: true,
    closingMessage: '',
    orientation: 'landscape',
    fontStyle: 'myeongjo',
    theme: 'white',
  }));

  // activeSlot: -1 = cover page, 0..photos.length-1 = photo page, photos.length = closing page
  const [activeSlot, setActiveSlot] = useState<number>(-1);
  const [navDirection, setNavDirection] = useState<1 | -1>(1);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportProgress, setExportProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isStageDragging, setIsStageDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photosRef = useRef<AlbumPhoto[]>(photos);
  photosRef.current = photos;

  useEffect(() => {
    return () => {
      for (const p of photosRef.current) {
        if (p.isObjectUrl) URL.revokeObjectURL(p.src);
      }
    };
  }, []);

  const minSlot = settings.includeCover ? -1 : 0;
  const maxSlot = settings.includeClosing
    ? photos.length
    : Math.max(0, photos.length - 1);
  const safeActiveSlot =
    photos.length === 0 ? 0 : Math.min(Math.max(activeSlot, minSlot), maxSlot);

  const handleOpenFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFilesSelected = useCallback((fileList: FileList | File[]) => {
    const allFiles = Array.from(fileList);
    const imageFiles = allFiles.filter((f) => f.type.startsWith('image/'));

    if (imageFiles.length === 0) {
      setNotice('이미지 파일(JPG, PNG, WebP 등)만 앨범에 추가할 수 있습니다.');
      return;
    }

    if (imageFiles.length < allFiles.length) {
      setNotice('이미지가 아닌 일부 파일은 제외하고 사진을 불러왔습니다.');
    } else {
      setNotice(null);
    }

    const added: AlbumPhoto[] = imageFiles.map((file, idx) => ({
      id: `photo-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      src: URL.createObjectURL(file),
      fileName: file.name,
      title: stripExtension(file.name),
      description: '',
      isObjectUrl: true,
    }));

    setPhotos((prev) => {
      const next = [...prev, ...added];
      if (prev.length === 0) {
        setActiveSlot(settings.includeCover ? -1 : 0);
      } else {
        setNavDirection(1);
        setActiveSlot(prev.length);
      }
      return next;
    });
  }, [settings.includeCover]);

  const handleLoadSample = useCallback(() => {
    setNotice(null);
    setPhotos((prev) => {
      for (const p of prev) {
        if (p.isObjectUrl) URL.revokeObjectURL(p.src);
      }
      return SAMPLE_PHOTOS.map((item) => ({ ...item }));
    });
    setSettings((prev) => ({
      ...prev,
      albumTitle: SAMPLE_ALBUM_TITLE,
      coverSubtitle: SAMPLE_COVER_SUBTITLE,
      coverAuthor: SAMPLE_COVER_AUTHOR,
      coverDate: SAMPLE_COVER_DATE,
      includeCover: true,
      includeClosing: true,
      closingMessage: SAMPLE_CLOSING_MESSAGE,
    }));
    setNavDirection(1);
    setActiveSlot(-1);
  }, []);

  const handleResetAlbum = useCallback(() => {
    setPhotos((prev) => {
      for (const p of prev) {
        if (p.isObjectUrl) URL.revokeObjectURL(p.src);
      }
      return [];
    });
    setActiveSlot(-1);
    setSettings((prev) => ({
      ...prev,
      albumTitle: '나의 포토 앨범',
      coverSubtitle: '',
      coverAuthor: '',
      coverDate: getDefaultDateString(),
      includeCover: true,
      includeClosing: true,
      closingMessage: '',
      fontStyle: 'myeongjo',
      theme: 'white',
    }));
    setNotice(null);
  }, []);

  const handleUpdatePhoto = useCallback(
    (id: string, patch: Partial<Pick<AlbumPhoto, 'title' | 'description'>>) => {
      setPhotos((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
    },
    []
  );

  const handleMovePhoto = useCallback((index: number, direction: -1 | 1) => {
    const target = index + direction;
    setPhotos((prev) => {
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
    setActiveSlot((curr) => {
      if (curr === index) return target;
      if (curr === target) return index;
      return curr;
    });
  }, []);

  const handleDeletePhoto = useCallback((id: string) => {
    setPhotos((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx === -1) return prev;
      const target = prev[idx];
      if (target.isObjectUrl) URL.revokeObjectURL(target.src);
      const next = prev.filter((p) => p.id !== id);
      setActiveSlot((curr) => {
        if (next.length === 0) return 0;
        if (curr === prev.length) return next.length;
        if (curr >= next.length) return next.length - 1;
        if (curr > idx) return curr - 1;
        return curr;
      });
      return next;
    });
  }, []);

  const handleSelectSlot = useCallback(
    (slot: number) => {
      setNavDirection(slot >= safeActiveSlot ? 1 : -1);
      setActiveSlot(slot);
    },
    [safeActiveSlot]
  );

  const canGoPrev = photos.length > 0 && safeActiveSlot > minSlot;
  const canGoNext = photos.length > 0 && safeActiveSlot < maxSlot;

  const handlePrevPage = useCallback(() => {
    if (!canGoPrev) return;
    setNavDirection(-1);
    setActiveSlot((curr) => Math.max(minSlot, curr - 1));
  }, [canGoPrev, minSlot]);

  const handleNextPage = useCallback(() => {
    if (!canGoNext) return;
    setNavDirection(1);
    setActiveSlot((curr) => Math.min(maxSlot, curr + 1));
  }, [canGoNext, maxSlot]);

  useEffect(() => {
    if (photos.length === 0 || isOverviewOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevPage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextPage();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photos.length, isOverviewOpen, handlePrevPage, handleNextPage]);

  const handleOrientationChange = (orientation: PageOrientation) => {
    setSettings((prev) => ({ ...prev, orientation }));
  };

  const handleFontStyleChange = (fontStyle: AlbumFontStyle) => {
    setSettings((prev) => ({ ...prev, fontStyle }));
  };

  const handleThemeChange = (theme: AlbumTheme) => {
    setSettings((prev) => ({ ...prev, theme }));
  };

  const handleToggleCover = () => {
    setSettings((prev) => {
      const nextInclude = !prev.includeCover;
      if (!nextInclude && safeActiveSlot === -1) {
        setActiveSlot(0);
      } else if (nextInclude) {
        setNavDirection(-1);
        setActiveSlot(-1);
      }
      return { ...prev, includeCover: nextInclude };
    });
  };

  const handleToggleClosing = () => {
    setSettings((prev) => {
      const nextInclude = !prev.includeClosing;
      if (!nextInclude && safeActiveSlot === photos.length) {
        setActiveSlot(Math.max(0, photos.length - 1));
      } else if (nextInclude) {
        setNavDirection(1);
        setActiveSlot(photos.length);
      }
      return { ...prev, includeClosing: nextInclude };
    });
  };

  const handleExportPdf = async () => {
    if (photos.length === 0 || isExporting) return;
    setIsExporting(true);
    setNotice(null);
    const totalSteps =
      photos.length +
      (settings.includeCover ? 1 : 0) +
      (settings.includeClosing ? 1 : 0);
    setExportProgress({ current: 0, total: totalSteps });

    try {
      await exportAlbumToPdf(photos, settings, (current, total) => {
        setExportProgress({ current, total });
      });
    } catch {
      setNotice('PDF를 생성하는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsExporting(false);
      setExportProgress(null);
    }
  };

  const handleExportPng = async () => {
    if (photos.length === 0 || isExportingPng) return;
    setIsExportingPng(true);
    setNotice(null);
    try {
      await exportCurrentPageToPng(photos, settings, safeActiveSlot);
    } catch {
      setNotice('PNG 이미지를 저장하는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleStageDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isStageDragging) setIsStageDragging(true);
  };

  const handleStageDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.currentTarget === e.target) {
      setIsStageDragging(false);
    }
  };

  const handleStageDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsStageDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelected(e.dataTransfer.files);
    }
  };

  const totalDisplayPages =
    photos.length +
    (settings.includeCover ? 1 : 0) +
    (settings.includeClosing ? 1 : 0);
  const currentPageLabel =
    safeActiveSlot === -1
      ? '표지'
      : safeActiveSlot === photos.length
        ? '마무리'
        : `${String(safeActiveSlot + 1).padStart(2, '0')} / ${String(
            photos.length
          ).padStart(2, '0')}`;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-100 text-zinc-900">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />

      <HeaderBar
        hasPhotos={photos.length > 0}
        isExporting={isExporting}
        exportProgress={exportProgress}
        onAddPhotosClick={handleOpenFilePicker}
        onLoadSample={handleLoadSample}
        onOpenOverview={() => setIsOverviewOpen(true)}
        onResetAlbum={handleResetAlbum}
        onExportPdf={handleExportPdf}
      />

      {notice && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 sm:px-8 py-2.5"
        >
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="알림 닫기"
              className="p-1 rounded hover:bg-amber-100 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {photos.length === 0 ? (
        <div className="flex-1 flex items-center">
          <div className="w-full">
            <EmptyAlbumStage
              onFilesSelected={handleFilesSelected}
              onOpenFilePicker={handleOpenFilePicker}
              onLoadSample={handleLoadSample}
            />
          </div>
        </div>
      ) : (
        <div
          className="flex-1 flex flex-col justify-between relative"
          onDragOver={handleStageDragOver}
          onDragLeave={handleStageDragLeave}
          onDrop={handleStageDrop}
        >
          {isStageDragging && (
            <div className="fixed inset-0 z-40 bg-blue-600/10 border-4 border-dashed border-blue-600 pointer-events-none flex items-center justify-center">
              <div className="bg-white border border-zinc-200 shadow-lg rounded-xl px-6 py-4 text-sm font-medium text-zinc-900">
                사진을 놓으면 앨범의 다음 페이지로 추가됩니다
              </div>
            </div>
          )}

          {/* Workspace Toolbar */}
          <div className="bg-white border-b border-zinc-200 px-4 sm:px-8 py-3">
            <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0 flex-1 max-w-md">
                <label
                  htmlFor="album-title-input"
                  className="text-xs font-medium text-zinc-500 whitespace-nowrap shrink-0"
                >
                  앨범 제목
                </label>
                <input
                  id="album-title-input"
                  type="text"
                  value={settings.albumTitle}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, albumTitle: e.target.value }))
                  }
                  placeholder="앨범 제목 입력"
                  className="w-full min-w-0 text-sm font-medium text-zinc-900 bg-zinc-50 border border-zinc-200 focus:border-blue-600 focus:bg-white rounded-lg px-3 py-1.5 focus:outline-none transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="글꼴 선택"
                  className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => handleFontStyleChange('gothic')}
                    className={`font-gothic px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.fontStyle === 'gothic'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    고딕
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFontStyleChange('myeongjo')}
                    className={`font-myeongjo px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.fontStyle === 'myeongjo'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    명조
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFontStyleChange('handwriting')}
                    className={`font-handwriting px-3 py-1 text-sm rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.fontStyle === 'handwriting'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    손글씨
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="색 분위기 선택"
                  className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => handleThemeChange('white')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.theme === 'white'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    흰색(깔끔)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThemeChange('beige')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.theme === 'beige'
                        ? 'bg-[#F6F1E7] text-[#2C241B] shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    베이지(따뜻한 종이)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThemeChange('navy')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.theme === 'navy'
                        ? 'bg-[#152238] text-[#F8FAFC] shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    네이비(차분함)
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="페이지 비율"
                  className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => handleOrientationChange('landscape')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.orientation === 'landscape'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    가로형 A4
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOrientationChange('portrait')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.orientation === 'portrait'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    세로형 A4
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleToggleCover}
                  aria-pressed={settings.includeCover}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.includeCover
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  {settings.includeCover ? '표지 포함됨' : '표지 추가'}
                </button>

                <button
                  type="button"
                  onClick={handleToggleClosing}
                  aria-pressed={settings.includeClosing}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.includeClosing
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  {settings.includeClosing ? '마무리 포함됨' : '마무리 추가'}
                </button>

                <button
                  type="button"
                  onClick={handleExportPng}
                  disabled={isExportingPng}
                  title="지금 보고 있는 쪽을 PNG 그림 파일로 저장"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  {isExportingPng ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImageDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{isExportingPng ? 'PNG 생성 중' : '현재 쪽 PNG 저장'}</span>
                </button>

                <div className="flex md:hidden items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenFilePicker}
                    aria-label="사진 추가"
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 bg-white text-zinc-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>추가</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOverviewOpen(true)}
                    aria-label="전체 페이지"
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 bg-white text-zinc-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Grid className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>목록</span>
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-500 pl-2 border-l border-zinc-200 tabular-nums whitespace-nowrap shrink-0">
                  <span>총 {totalDisplayPages}쪽</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-medium text-zinc-800">
                    {currentPageLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Single-Page Album Viewer */}
          <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-6 sm:py-10">
            <div className="w-full max-w-[1160px] flex items-center justify-center gap-4 lg:gap-6">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={!canGoPrev}
                aria-label="이전 페이지"
                className="hidden md:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-35 disabled:hover:bg-white disabled:hover:border-zinc-200 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>이전</span>
              </button>

              <div className="flex-1 flex justify-center min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={
                      safeActiveSlot === -1
                        ? `cover-${settings.orientation}`
                        : safeActiveSlot === photos.length
                          ? `closing-${settings.orientation}`
                          : `${photos[safeActiveSlot]?.id}-${settings.orientation}`
                    }
                    initial={{ opacity: 0, x: navDirection * 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: navDirection * -14 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full flex justify-center"
                  >
                    <AlbumSheet
                      mode={
                        safeActiveSlot === -1
                          ? 'cover'
                          : safeActiveSlot === photos.length
                            ? 'closing'
                            : 'photo'
                      }
                      photo={
                        safeActiveSlot >= 0 && safeActiveSlot < photos.length
                          ? photos[safeActiveSlot]
                          : undefined
                      }
                      photoIndex={Math.max(0, Math.min(safeActiveSlot, photos.length - 1))}
                      totalPhotos={photos.length}
                      albumTitle={settings.albumTitle}
                      coverSubtitle={settings.coverSubtitle}
                      coverAuthor={settings.coverAuthor}
                      coverDate={settings.coverDate}
                      closingMessage={settings.closingMessage}
                      orientation={settings.orientation}
                      fontStyle={settings.fontStyle}
                      theme={settings.theme}
                      coverHeroPhoto={photos[0]}
                      onUpdateSettings={(patch) =>
                        setSettings((prev) => ({ ...prev, ...patch }))
                      }
                      onUpdatePhoto={handleUpdatePhoto}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={handleNextPage}
                disabled={!canGoNext}
                aria-label="다음 페이지"
                className="hidden md:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-35 disabled:hover:bg-white disabled:hover:border-zinc-200 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <span>다음</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Mobile & Compact Prev / Next Controls */}
            <div className="mt-5 flex md:hidden items-center justify-between w-full max-w-[560px] gap-4">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={!canGoPrev}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 disabled:opacity-35 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>이전</span>
              </button>

              <span className="text-xs font-mono text-zinc-600 tabular-nums whitespace-nowrap">
                {currentPageLabel}
              </span>

              <button
                type="button"
                onClick={handleNextPage}
                disabled={!canGoNext}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 disabled:opacity-35 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
              >
                <span>다음</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </main>

          <ThumbnailRail
            photos={photos}
            includeCover={settings.includeCover}
            includeClosing={settings.includeClosing}
            activeSlot={safeActiveSlot}
            onSelectSlot={handleSelectSlot}
            onMovePhoto={handleMovePhoto}
            onDeletePhoto={handleDeletePhoto}
            onAddMoreClick={handleOpenFilePicker}
          />
        </div>
      )}

      <OverviewModal
        isOpen={isOverviewOpen}
        photos={photos}
        activePhotoIndex={Math.max(0, Math.min(safeActiveSlot, photos.length - 1))}
        onClose={() => setIsOverviewOpen(false)}
        onSelectPhoto={(index) => handleSelectSlot(index)}
        onMovePhoto={handleMovePhoto}
        onDeletePhoto={handleDeletePhoto}
        onAddMoreClick={handleOpenFilePicker}
      />
    </div>
  );
}
