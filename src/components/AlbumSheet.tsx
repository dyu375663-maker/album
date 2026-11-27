import { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import {
  AlbumFontStyle,
  AlbumPhoto,
  AlbumTheme,
  PageOrientation,
} from '../types/album';

interface AlbumSheetProps {
  mode: 'cover' | 'photo' | 'closing';
  photo?: AlbumPhoto;
  photoIndex: number;
  totalPhotos: number;
  albumTitle: string;
  coverSubtitle: string;
  coverAuthor: string;
  coverDate: string;
  closingMessage: string;
  orientation: PageOrientation;
  fontStyle: AlbumFontStyle;
  theme: AlbumTheme;
  coverHeroPhoto?: AlbumPhoto;
  onUpdateSettings: (
    patch: Partial<{
      albumTitle: string;
      coverSubtitle: string;
      coverAuthor: string;
      coverDate: string;
      closingMessage: string;
    }>
  ) => void;
  onUpdatePhoto: (id: string, patch: Partial<Pick<AlbumPhoto, 'title' | 'description'>>) => void;
}

const THEME_CLASSES: Record<
  AlbumTheme,
  {
    sheet: string;
    mat: string;
    primaryText: string;
    secondaryText: string;
    mutedText: string;
    placeholder: string;
    inputFocus: string;
    dividerBg: string;
    dividerBorder: string;
    opticalTrack: string;
  }
> = {
  white: {
    sheet: 'bg-white border-zinc-200',
    mat: 'bg-zinc-50 border-zinc-200',
    primaryText: 'text-zinc-900',
    secondaryText: 'text-zinc-700',
    mutedText: 'text-zinc-500',
    placeholder: 'placeholder:text-zinc-300',
    inputFocus: 'focus:bg-zinc-50',
    dividerBg: 'bg-zinc-200',
    dividerBorder: 'border-zinc-200',
    opticalTrack: '',
  },
  beige: {
    sheet: 'bg-[#F6F1E7] border-[#E3DAC9]',
    mat: 'bg-[#EFE8DA] border-[#DDD2BE]',
    primaryText: 'text-[#2C241B]',
    secondaryText: 'text-[#544739]',
    mutedText: 'text-[#7C6E5D]',
    placeholder: 'placeholder:text-[#B9AC99]',
    inputFocus: 'focus:bg-[#EFE8DA]/80',
    dividerBg: 'bg-[#DDD2BE]',
    dividerBorder: 'border-[#DDD2BE]',
    opticalTrack: '',
  },
  navy: {
    sheet: 'bg-[#152238] border-[#283B5B]',
    mat: 'bg-[#1C2C47] border-[#2F4568]',
    primaryText: 'text-[#F8FAFC]',
    secondaryText: 'text-[#CBD5E1]',
    mutedText: 'text-[#94A3B8]',
    placeholder: 'placeholder:text-[#64748B]',
    inputFocus: 'focus:bg-[#1E304D]',
    dividerBg: 'bg-[#2E4466]',
    dividerBorder: 'border-[#2E4466]',
    opticalTrack: 'tracking-[0.01em]',
  },
};

export function AlbumSheet({
  mode,
  photo,
  photoIndex,
  totalPhotos,
  albumTitle,
  coverSubtitle,
  coverAuthor,
  coverDate,
  closingMessage,
  orientation,
  fontStyle,
  theme,
  coverHeroPhoto,
  onUpdateSettings,
  onUpdatePhoto,
}: AlbumSheetProps) {
  const [imgError, setImgError] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const closingTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setImgError(false);
  }, [photo?.id, photo?.src, coverHeroPhoto?.src, mode]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 260)}px`;
  }, [photo?.description, photo?.id, orientation, fontStyle]);

  useEffect(() => {
    const el = closingTextareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 340)}px`;
  }, [closingMessage, mode, orientation, fontStyle]);

  const fontClass =
    fontStyle === 'gothic'
      ? 'font-gothic'
      : fontStyle === 'handwriting'
        ? 'font-handwriting'
        : 'font-myeongjo';

  const isHandwriting = fontStyle === 'handwriting';
  const palette = THEME_CLASSES[theme];

  const isLandscape = orientation === 'landscape';
  const sheetSizeClass = isLandscape
    ? 'w-full max-w-[920px] aspect-[297/210]'
    : 'w-full max-w-[560px] aspect-[210/297]';

  if (mode === 'cover') {
    return (
      <article
        aria-label="앨범 표지 페이지"
        className={`${sheetSizeClass} ${palette.sheet} border shadow-sm rounded-sm p-6 sm:p-10 lg:p-12 flex flex-col justify-between overflow-hidden transition-colors duration-200`}
      >
        {isLandscape ? (
          <div className="grid grid-cols-12 gap-8 items-stretch h-full min-h-0">
            <div className="col-span-6 flex flex-col justify-between py-1 min-h-0">
              <div className="space-y-4">
                <div className={`text-xs font-mono tracking-widest ${palette.mutedText}`}>
                  PHOTO ALBUM
                </div>

                <div>
                  <label className="sr-only" htmlFor="cover-title-input">
                    표지 제목
                  </label>
                  <textarea
                    id="cover-title-input"
                    value={albumTitle}
                    onChange={(e) => onUpdateSettings({ albumTitle: e.target.value })}
                    placeholder="앨범 제목을 입력하세요"
                    rows={2}
                    className={`w-full resize-none bg-transparent ${fontClass} ${
                      isHandwriting
                        ? 'text-5xl sm:text-6xl font-normal'
                        : 'text-4xl sm:text-5xl font-semibold'
                    } ${palette.primaryText} ${palette.opticalTrack} leading-[1.15] ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md p-1.5 -m-1.5 transition-colors`}
                  />
                </div>

                <div>
                  <label className="sr-only" htmlFor="cover-subtitle-input">
                    표지 부제
                  </label>
                  <textarea
                    id="cover-subtitle-input"
                    value={coverSubtitle}
                    onChange={(e) => onUpdateSettings({ coverSubtitle: e.target.value })}
                    placeholder="부제를 입력하세요"
                    rows={2}
                    className={`w-full resize-none bg-transparent ${fontClass} ${
                      isHandwriting
                        ? 'text-2xl sm:text-3xl font-normal'
                        : 'text-lg sm:text-xl font-medium'
                    } ${palette.secondaryText} ${palette.opticalTrack} leading-snug ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md p-1.5 -m-1.5 transition-colors`}
                  />
                </div>
              </div>

              <div className={`pt-5 border-t ${palette.dividerBorder} grid grid-cols-2 gap-4`}>
                <div>
                  <label
                    htmlFor="cover-author-input"
                    className={`block text-[11px] font-mono ${palette.mutedText} mb-1`}
                  >
                    이름
                  </label>
                  <input
                    id="cover-author-input"
                    type="text"
                    value={coverAuthor}
                    onChange={(e) => onUpdateSettings({ coverAuthor: e.target.value })}
                    placeholder="이름 입력"
                    className={`w-full bg-transparent ${fontClass} ${
                      isHandwriting
                        ? 'text-2xl sm:text-3xl font-normal'
                        : 'text-lg sm:text-xl font-semibold'
                    } ${palette.primaryText} ${palette.opticalTrack} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="cover-date-input"
                    className={`block text-[11px] font-mono ${palette.mutedText} mb-1`}
                  >
                    날짜
                  </label>
                  <input
                    id="cover-date-input"
                    type="text"
                    value={coverDate}
                    onChange={(e) => onUpdateSettings({ coverDate: e.target.value })}
                    placeholder="2026. 11. 26"
                    className={`w-full bg-transparent text-lg sm:text-xl font-medium font-mono tabular-nums ${palette.secondaryText} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors`}
                  />
                </div>
              </div>
            </div>

            <div
              className={`col-span-6 min-h-0 ${palette.mat} border p-3 flex items-center justify-center overflow-hidden transition-colors duration-200`}
            >
              {coverHeroPhoto && !imgError ? (
                <img
                  src={coverHeroPhoto.src}
                  alt={coverHeroPhoto.title || '표지 대표 사진'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className={`flex flex-col items-center gap-2 ${palette.mutedText}`}>
                  <ImageIcon className="w-8 h-8" aria-hidden="true" />
                  <span className="text-xs">대표 사진</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-between h-full gap-5 min-h-0">
            <div className="space-y-3">
              <div className={`text-xs font-mono tracking-widest ${palette.mutedText}`}>
                PHOTO ALBUM
              </div>

              <div>
                <label className="sr-only" htmlFor="cover-title-input">
                  표지 제목
                </label>
                <input
                  id="cover-title-input"
                  type="text"
                  value={albumTitle}
                  onChange={(e) => onUpdateSettings({ albumTitle: e.target.value })}
                  placeholder="앨범 제목을 입력하세요"
                  className={`w-full bg-transparent ${fontClass} ${
                    isHandwriting
                      ? 'text-4xl sm:text-6xl font-normal'
                      : 'text-3xl sm:text-5xl font-semibold'
                  } ${palette.primaryText} ${palette.opticalTrack} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors`}
                />
              </div>

              <div>
                <label className="sr-only" htmlFor="cover-subtitle-input">
                  표지 부제
                </label>
                <input
                  id="cover-subtitle-input"
                  type="text"
                  value={coverSubtitle}
                  onChange={(e) => onUpdateSettings({ coverSubtitle: e.target.value })}
                  placeholder="부제를 입력하세요"
                  className={`w-full bg-transparent ${fontClass} ${
                    isHandwriting
                      ? 'text-xl sm:text-2xl font-normal'
                      : 'text-base sm:text-xl font-medium'
                  } ${palette.secondaryText} ${palette.opticalTrack} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors`}
                />
              </div>
            </div>

            <div
              className={`flex-1 min-h-0 ${palette.mat} border p-3 flex items-center justify-center overflow-hidden transition-colors duration-200`}
            >
              {coverHeroPhoto && !imgError ? (
                <img
                  src={coverHeroPhoto.src}
                  alt={coverHeroPhoto.title || '표지 대표 사진'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className={`flex flex-col items-center gap-2 ${palette.mutedText}`}>
                  <ImageIcon className="w-8 h-8" aria-hidden="true" />
                  <span className="text-xs">대표 사진</span>
                </div>
              )}
            </div>

            <div
              className={`pt-3 border-t ${palette.dividerBorder} flex flex-wrap items-baseline justify-between gap-4`}
            >
              <div className="flex items-baseline gap-2 min-w-0">
                <span className={`text-[11px] font-mono ${palette.mutedText} shrink-0`}>
                  이름
                </span>
                <input
                  id="cover-author-input"
                  type="text"
                  value={coverAuthor}
                  onChange={(e) => onUpdateSettings({ coverAuthor: e.target.value })}
                  placeholder="이름 입력"
                  aria-label="이름"
                  className={`bg-transparent ${fontClass} ${
                    isHandwriting
                      ? 'text-xl sm:text-2xl font-normal'
                      : 'text-lg sm:text-xl font-semibold'
                  } ${palette.primaryText} ${palette.opticalTrack} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-0.5 transition-colors w-40 sm:w-52`}
                />
              </div>

              <div className="flex items-baseline gap-2">
                <span className={`text-[11px] font-mono ${palette.mutedText} shrink-0`}>
                  날짜
                </span>
                <input
                  id="cover-date-input"
                  type="text"
                  value={coverDate}
                  onChange={(e) => onUpdateSettings({ coverDate: e.target.value })}
                  placeholder="2026. 11. 26"
                  aria-label="날짜"
                  className={`bg-transparent text-base sm:text-lg font-medium font-mono tabular-nums ${palette.secondaryText} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-0.5 text-right transition-colors w-36 sm:w-44`}
                />
              </div>
            </div>
          </div>
        )}
      </article>
    );
  }

  if (mode === 'closing') {
    return (
      <article
        aria-label="앨범 마무리 페이지"
        className={`${sheetSizeClass} ${palette.sheet} border shadow-sm rounded-sm p-6 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden transition-colors duration-200`}
      >
        <div className={`text-xs font-mono tracking-widest ${palette.mutedText}`}>
          EPILOGUE
        </div>

        <div className="my-auto py-6 max-w-2xl w-full mx-auto flex flex-col items-center text-center gap-6">
          <div className={`w-12 h-px ${palette.dividerBg}`} />
          <label className="sr-only" htmlFor="closing-message-input">
            마무리 문구
          </label>
          <textarea
            ref={closingTextareaRef}
            id="closing-message-input"
            value={closingMessage}
            onChange={(e) => onUpdateSettings({ closingMessage: e.target.value })}
            placeholder="앨범의 마지막을 장식할 마무리 문구를 적어보세요."
            rows={4}
            className={`w-full resize-none bg-transparent ${fontClass} ${
              isHandwriting
                ? 'text-3xl sm:text-4xl font-normal'
                : 'text-2xl sm:text-3xl font-medium'
            } ${palette.primaryText} ${palette.opticalTrack} leading-relaxed text-center ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-lg p-3 transition-colors`}
          />
          <div className={`w-12 h-px ${palette.dividerBg}`} />
        </div>

        <footer
          className={`pt-4 border-t ${palette.dividerBorder} flex items-center justify-between gap-4 text-xs sm:text-sm ${palette.mutedText} shrink-0`}
        >
          <span className={`truncate font-medium ${palette.secondaryText} ${fontClass}`}>
            {albumTitle.trim() || 'Monograph Album'}
          </span>
          <div className="flex items-center gap-2 shrink-0 tabular-nums">
            {coverAuthor.trim() && (
              <span className={`font-medium ${palette.primaryText} ${fontClass}`}>
                {coverAuthor.trim()}
              </span>
            )}
            {coverAuthor.trim() && coverDate.trim() && (
              <span aria-hidden="true">·</span>
            )}
            {coverDate.trim() && (
              <span className="font-mono">{coverDate.trim()}</span>
            )}
          </div>
        </footer>
      </article>
    );
  }

  if (!photo) return null;

  const formattedIndex = String(photoIndex + 1).padStart(2, '0');
  const formattedTotal = String(totalPhotos).padStart(2, '0');

  return (
    <article
      aria-label={`${photoIndex + 1}번째 사진 페이지`}
      className={`${sheetSizeClass} ${palette.sheet} border shadow-sm rounded-sm p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-4 overflow-hidden transition-colors duration-200`}
    >
      {isLandscape ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div
            className={`md:col-span-7 lg:col-span-8 min-h-0 ${palette.mat} border p-2.5 sm:p-3 flex items-center justify-center overflow-hidden transition-colors duration-200`}
          >
            {imgError ? (
              <div
                className={`flex flex-col items-center justify-center gap-2 ${palette.mutedText} p-4 text-center`}
              >
                <ImageIcon className="w-8 h-8" aria-hidden="true" />
                <span className="text-xs">이미지를 불러올 수 없습니다 ({photo.fileName})</span>
              </div>
            ) : (
              <img
                src={photo.src}
                alt={photo.title || photo.fileName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-contain"
              />
            )}
          </div>

          <div className="md:col-span-5 lg:col-span-4 flex flex-col justify-start pt-1 min-h-0 overflow-y-auto">
            <div className={`text-xs font-mono ${palette.mutedText} tabular-nums mb-3`}>
              No. {formattedIndex}
            </div>

            <label className="sr-only" htmlFor={`title-${photo.id}`}>
              사진 제목
            </label>
            <input
              id={`title-${photo.id}`}
              type="text"
              value={photo.title}
              onChange={(e) => onUpdatePhoto(photo.id, { title: e.target.value })}
              placeholder="제목을 입력하세요"
              className={`w-full bg-transparent ${fontClass} ${
                isHandwriting
                  ? 'text-2xl sm:text-3xl font-normal'
                  : 'text-xl sm:text-2xl font-semibold'
              } ${palette.primaryText} ${palette.opticalTrack} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-1 -mx-1.5 transition-colors`}
            />

            <div className={`w-10 h-px ${palette.dividerBg} my-3.5 shrink-0`} />

            <label className="sr-only" htmlFor={`desc-${photo.id}`}>
              사진 설명
            </label>
            <textarea
              ref={textareaRef}
              id={`desc-${photo.id}`}
              value={photo.description}
              onChange={(e) => onUpdatePhoto(photo.id, { description: e.target.value })}
              placeholder="이 사진에 담긴 장소, 날짜, 이야기를 자유롭게 적어보세요."
              rows={4}
              className={`w-full resize-none bg-transparent ${fontClass} ${
                isHandwriting ? 'text-lg leading-snug' : 'text-sm leading-relaxed'
              } ${palette.secondaryText} ${palette.opticalTrack} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-1 -mx-1.5 transition-colors`}
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col gap-5">
          <div
            className={`flex-[62] min-h-0 ${palette.mat} border p-2.5 sm:p-3 flex items-center justify-center overflow-hidden transition-colors duration-200`}
          >
            {imgError ? (
              <div
                className={`flex flex-col items-center justify-center gap-2 ${palette.mutedText} p-4 text-center`}
              >
                <ImageIcon className="w-8 h-8" aria-hidden="true" />
                <span className="text-xs">이미지를 불러올 수 없습니다 ({photo.fileName})</span>
              </div>
            ) : (
              <img
                src={photo.src}
                alt={photo.title || photo.fileName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-contain"
              />
            )}
          </div>

          <div className="flex-[38] min-h-0 flex flex-col justify-start overflow-y-auto">
            <div className={`text-xs font-mono ${palette.mutedText} tabular-nums mb-1.5`}>
              No. {formattedIndex}
            </div>

            <label className="sr-only" htmlFor={`title-${photo.id}`}>
              사진 제목
            </label>
            <input
              id={`title-${photo.id}`}
              type="text"
              value={photo.title}
              onChange={(e) => onUpdatePhoto(photo.id, { title: e.target.value })}
              placeholder="제목을 입력하세요"
              className={`w-full bg-transparent ${fontClass} ${
                isHandwriting
                  ? 'text-2xl sm:text-3xl font-normal'
                  : 'text-xl sm:text-2xl font-semibold'
              } ${palette.primaryText} ${palette.opticalTrack} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors`}
            />

            <label className="sr-only" htmlFor={`desc-${photo.id}`}>
              사진 설명
            </label>
            <textarea
              ref={textareaRef}
              id={`desc-${photo.id}`}
              value={photo.description}
              onChange={(e) => onUpdatePhoto(photo.id, { description: e.target.value })}
              placeholder="이 사진에 담긴 장소, 날짜, 이야기를 자유롭게 적어보세요."
              rows={3}
              className={`w-full mt-2 resize-none bg-transparent ${fontClass} ${
                isHandwriting ? 'text-lg leading-snug' : 'text-sm leading-relaxed'
              } ${palette.secondaryText} ${palette.opticalTrack} ${palette.placeholder} focus:outline-none ${palette.inputFocus} rounded-md px-1.5 py-1 -mx-1.5 transition-colors`}
            />
          </div>
        </div>
      )}

      <footer
        className={`pt-3 border-t ${palette.dividerBorder} flex items-center justify-between text-xs ${palette.mutedText} shrink-0`}
      >
        <span className={`truncate max-w-[65%] ${fontClass}`}>
          {albumTitle.trim() || 'Monograph Album'}
        </span>
        <span className="font-mono tabular-nums">
          {formattedIndex} / {formattedTotal}
        </span>
      </footer>
    </article>
  );
}
