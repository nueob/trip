import { describe, expect, it } from 'vitest';
import type { Day } from '../types';
import { moveStep, moveTo } from './plan';

const P = (id: string) => ({ id, name: id, cat: 'sight' as const, time: '', memo: '', lat: null, lng: null });
const ids = (days: Day[]) => days.map((d) => d.items.map((p) => p.id).join(''));

describe('장소 순서', () => {
  it('같은 일차 안에서 위/아래', () => {
    const days = [{ items: [P('a'), P('b'), P('c')] }];
    expect(moveStep(days, 0, 1, -1)).toBe(true);
    expect(ids(days)).toEqual(['bac']);
  });
  it('처음에서 위로 → 이전 일차 끝, 끝에서 아래로 → 다음 일차 앞', () => {
    const days = [{ items: [P('a')] }, { items: [P('b'), P('c')] }, { items: [P('d')] }];
    moveStep(days, 1, 0, -1);
    expect(ids(days)).toEqual(['ab', 'c', 'd']);
    moveStep(days, 1, 0, 1);
    expect(ids(days)).toEqual(['ab', '', 'cd']);
  });
  it('첫 일차 맨 위, 마지막 일차 맨 아래는 그대로', () => {
    const days = [{ items: [P('a')] }];
    expect(moveStep(days, 0, 0, -1)).toBe(false);
    expect(moveStep(days, 0, 0, 1)).toBe(false);
  });
  it('moveTo는 일차 사이로 옮긴다', () => {
    const days = [{ items: [P('a'), P('b')] }, { items: [P('c')] }];
    moveTo(days, { d: 0, k: 0 }, { d: 1, k: 1 });
    expect(ids(days)).toEqual(['b', 'ca']);
  });
});
