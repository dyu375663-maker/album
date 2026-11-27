import { Download, Loader2 } from 'lucide-react';

interface HeaderBarProps {
  hasPhotos: boolean;
  isExporting: boolean;
  exportProgress: { current: number; total: number } | null;
  onAddPhotosClick: () => void;
  onLoadSample: () => void;
  onOpenOverview: () => void;
  onResetAlbum: () => void;
  onExportPdf: () => void;
}

export function HeaderBar({
  hasPhotos,
  isExporting,
  exportProgress,
  onAddPhotosClick,
  onLoadSample,
  onOpenOverview,
  onResetAlbum,
  onExportPdf,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          onClick={(e) => e.preventDefault()}
          className="font-editorial text-2xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          Monograph
        </a>

        <nav
          aria-label="앨범 작업 메뉴"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <button
            type="button"
            onClick={onAddPhotosClick}
            className="py-2 hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            사진 추가
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="py-2 hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            샘플 앨범
          </button>
          <button
            type="button"
            onClick={onOpenOverview}
            disabled={!hasPhotos}
            className="py-2 hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            전체 페이지
          </button>
          <button
            type="button"
            onClick={onResetAlbum}
            disabled={!hasPhotos}
            className="py-2 hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            초기화
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExportPdf}
            disabled={!hasPhotos || isExporting}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-300 disabled:text-zinc-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span className="tabular-nums">
                  {exportProgress
                    ? `PDF 생성 중 (${exportProgress.current}/${exportProgress.total})`
                    : 'PDF 생성 중'}
                </span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>PDF 저장</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
