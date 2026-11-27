import { useState, DragEvent } from 'react';
import { Upload, ArrowRight, Image as ImageIcon } from 'lucide-react';
import { SAMPLE_PHOTOS } from '../data/samplePhotos';

interface EmptyAlbumStageProps {
  onFilesSelected: (files: FileList | File[]) => void;
  onOpenFilePicker: () => void;
  onLoadSample: () => void;
}

export function EmptyAlbumStage({
  onFilesSelected,
  onOpenFilePicker,
  onLoadSample,
}: EmptyAlbumStageProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const previewPhoto = SAMPLE_PHOTOS[0];
  const secondaryPhotos = SAMPLE_PHOTOS.slice(1, 3);

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <p className="text-xs font-mono tracking-wide text-zinc-500 uppercase">
              Single-Page Photo Album Studio
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-zinc-900 leading-[1.18]">
              한 장의 사진이
              <br />한 쪽의 기록으로 남도록
            </h1>
            <p className="text-base text-zinc-600 leading-relaxed max-w-lg">
              여러 장의 사진을 한 번에 올리면 한 페이지에 한 장씩 정갈하게 담아 드립니다.
              사진마다 제목과 짧은 이야기를 적고, 한 권의 인쇄용 PDF 앨범으로 저장하세요.
            </p>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 transition-colors bg-white ${
              isDragging
                ? 'border-blue-600 bg-blue-50/40'
                : 'border-zinc-300 hover:border-zinc-400'
            }`}
          >
            <div className="flex flex-col items-start gap-5">
              <div className="w-11 h-11 rounded-xl bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700">
                <Upload className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <p className="text-base font-semibold text-zinc-900">
                  여기로 사진을 끌어다 놓거나 직접 선택하세요
                </p>
                <p className="text-sm text-zinc-500">
                  JPG, PNG, WebP · 여러 장을 동시에 올릴 수 있습니다
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={onOpenFilePicker}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>사진 여러 장 올리기</span>
                </button>

                <button
                  type="button"
                  onClick={onLoadSample}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-2 py-2 text-sm font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  <span>샘플 사진 3장으로 미리보기</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500 pt-2 border-t border-zinc-200">
            <span>한 쪽에 한 장 배치</span>
            <span aria-hidden="true">·</span>
            <span>사진별 제목 및 설명 편집</span>
            <span aria-hidden="true">·</span>
            <span>가로형 · 세로형 A4 PDF 저장</span>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between text-xs text-zinc-500 border-b border-zinc-100 pb-4">
              <span className="font-mono">PREVIEW SHEET</span>
              <span className="font-mono tabular-nums">01 / 03</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center flex-1">
              <div className="md:col-span-7 aspect-[4/3] bg-zinc-50 border border-zinc-200 rounded-lg overflow-hidden">
                {failedImages[previewPhoto.id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400 p-4 text-center">
                    <ImageIcon className="w-6 h-6" aria-hidden="true" />
                    <span className="text-xs">{previewPhoto.title}</span>
                  </div>
                ) : (
                  <img
                    src={previewPhoto.src}
                    alt={previewPhoto.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [previewPhoto.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="md:col-span-5 space-y-4">
                <div className="text-xs font-mono text-zinc-400 tabular-nums">No. 01</div>
                <h2 className="font-editorial text-2xl font-semibold text-zinc-900 leading-snug">
                  {previewPhoto.title}
                </h2>
                <div className="w-10 h-px bg-zinc-200" />
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {previewPhoto.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-100">
              {secondaryPhotos.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={onLoadSample}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onLoadSample();
                    }
                  }}
                  className="group flex items-center gap-3 p-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="w-16 h-12 rounded-md overflow-hidden bg-zinc-200 shrink-0">
                    {failedImages[item.id] ? (
                      <div className="w-full h-full flex items-center justify-center text-zinc-400">
                        <ImageIcon className="w-4 h-4" aria-hidden="true" />
                      </div>
                    ) : (
                      <img
                        src={item.src}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-zinc-400 tabular-nums">
                      0{idx + 2}
                    </div>
                    <div className="text-xs font-medium text-zinc-800 truncate group-hover:text-blue-600 transition-colors">
                      {item.title}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
