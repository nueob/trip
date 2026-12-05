import type { ExpenseCat, PlaceCat, SeasonPref } from './types';

export const COLORS = ['#ff5a4e', '#0e8f8a', '#6c5ce7', '#e08a00', '#2f7bf6', '#2a9d4b', '#d6408f', '#8a6d3b'];
export const dayColor = (i: number) => COLORS[((i % COLORS.length) + COLORS.length) % COLORS.length];

export const CATS: Record<PlaceCat, string> = {
  sight: '관광',
  food: '맛집',
  cafe: '카페',
  shop: '쇼핑',
  stay: '숙소',
  move: '교통',
  etc: '기타',
};

export const ECATS: Record<ExpenseCat, string> = {
  air: '항공',
  stay: '숙소',
  move: '교통',
  food: '식비',
  sight: '관광',
  shop: '쇼핑',
  etc: '기타',
};

export const ECOL: Record<ExpenseCat, string> = {
  air: '#2f7bf6',
  stay: '#6c5ce7',
  move: '#0e8f8a',
  food: '#ff5a4e',
  sight: '#e08a00',
  shop: '#d6408f',
  etc: '#8a8f93',
};

export const CURS = ['KRW', 'JPY', 'USD', 'EUR', 'CNY', 'TWD', 'HKD', 'THB', 'VND', 'PHP', 'SGD', 'GBP', 'AUD'];

export const PAYS = ['카드', '현금', '트래블카드', '기타'];

export const SEASONS: Record<SeasonPref, string> = {
  auto: '자동',
  spring: '봄',
  summer: '여름',
  autumn: '가을',
  winter: '겨울',
};
