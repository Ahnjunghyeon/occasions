export const occasionGroups = {
  celebration: {
    name: '경사(慶事)',
    description: '결혼, 출산, 돌잔치, 칠순·팔순 등 축하할 일.',
    color: '#d3b8af',
    occasions: [
      { name: '결혼', mark: '祝結婚' },
      { name: '출산', mark: '축하합니다' },
      { name: '돌잔치', mark: '첫돌을 축하합니다' },
      { name: '칠순', mark: '축하합니다' },
      { name: '팔순', mark: '축하합니다' },
      { name: '기타 경사', mark: '축하합니다' },
    ],
  },
  condolence: {
    name: '조사(弔事)',
    description: '장례식, 추모식 등 슬픔을 함께 나누고 위로할 일.',
    color: '#bac4bb',
    occasions: [
      { name: '장례식', mark: '賻儀' },
      { name: '추모식', mark: '추모' },
      { name: '기타 조사', mark: '마음을 전합니다' },
    ],
  },
} as const;

export type OccasionKind = keyof typeof occasionGroups;
export type Occasion = (typeof occasionGroups)[OccasionKind]['occasions'][number] & { liner: string };
