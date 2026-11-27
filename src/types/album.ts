export type PageOrientation = 'landscape' | 'portrait';

export type AlbumFontStyle = 'gothic' | 'myeongjo' | 'handwriting';

export type AlbumTheme = 'white' | 'beige' | 'navy';

export interface AlbumPhoto {
  id: string;
  src: string;
  fileName: string;
  title: string;
  description: string;
  isObjectUrl?: boolean;
}

export interface AlbumSettings {
  albumTitle: string;
  coverSubtitle: string;
  coverAuthor: string;
  coverDate: string;
  includeCover: boolean;
  includeClosing: boolean;
  closingMessage: string;
  orientation: PageOrientation;
  fontStyle: AlbumFontStyle;
  theme: AlbumTheme;
}
