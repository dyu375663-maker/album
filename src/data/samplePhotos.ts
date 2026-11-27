import { AlbumPhoto } from '../types/album';

export const SAMPLE_ALBUM_TITLE = '빛과 결의 기록';
export const SAMPLE_COVER_SUBTITLE = '조용한 계절 속에서 마주한 세 가지 장면';
export const SAMPLE_COVER_AUTHOR = '김서연';
export const SAMPLE_COVER_DATE = '2026. 11. 26';
export const SAMPLE_CLOSING_MESSAGE =
  '바쁜 하루를 지나며 무심코 스쳐 지나갈 뻔했던 빛과 온기를 한 권에 모아 두었습니다.\n오래도록 꺼내 볼 수 있는 다정한 기록으로 남기를 바랍니다.';

export const SAMPLE_PHOTOS: AlbumPhoto[] = [
  {
    id: 'sample-1',
    src: '/src/assets/images/sample_morning_window_1795745828573.jpg',
    fileName: 'morning-window.jpg',
    title: '오전 아홉 시의 창가',
    description:
      '오래된 석회 벽면 위로 길게 번지는 아침 햇살. 바람에 천천히 흔들리는 리넨 커튼 너머로 계절의 온도가 조용히 스며들던 순간을 기록했습니다.',
  },
  {
    id: 'sample-2',
    src: '/src/assets/images/sample_coastal_mist_1795745827915.jpg',
    fileName: 'coastal-mist.jpg',
    title: '안개 낀 새벽 해안',
    description:
      '해가 수평선 위로 떠오르기 직전, 검은 현무암 바위와 잔잔한 은빛 바다 사이로 옅은 해무가 낮게 깔려 고요한 풍경을 만들어 냈습니다.',
  },
  {
    id: 'sample-3',
    src: '/src/assets/images/sample_ceramic_studio_1795745829310.jpg',
    fileName: 'ceramic-studio.jpg',
    title: '북향 창 아래 작업대',
    description:
      '유약을 바르기 전 초벌을 마친 도자기들이 낡은 참나무 작업대 위에 나란히 놓여 있습니다. 손끝에 남은 흙의 질감과 작업실의 고요한 공기.',
  },
];
