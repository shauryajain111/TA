import { describe, expect, it } from 'vitest';
import {
  createInitialHistory,
  pushHistorySnapshot,
  redoHistory,
  undoHistory,
} from '@/features/history/historyManager';
import type { DesignObjectModel } from '@/types/design';

const makeText = (id: string, text: string): DesignObjectModel => ({
  id,
  type: 'text',
  name: text,
  x: 100,
  y: 100,
  width: 200,
  height: 50,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  flipX: false,
  flipY: false,
  text,
  fontFamily: 'Manrope',
  fontSize: 32,
  fontWeight: 700,
  fill: '#191919',
  textAlign: 'center',
  charSpacing: 0,
  lineHeight: 1.2,
});

describe('historyManager', () => {
  it('pushes snapshots, ignores identical states, and supports undo/redo', () => {
    const t1 = makeText('1', 'First');
    const t2 = makeText('1', 'Second');

    let state = createInitialHistory([]);
    state = pushHistorySnapshot(state, [t1]);
    expect(state.past).toHaveLength(1);
    expect(state.present).toHaveLength(1);

    // Identical snapshot should be ignored
    const same = pushHistorySnapshot(state, [t1]);
    expect(same).toBe(state);

    state = pushHistorySnapshot(state, [t2]);
    expect(state.past).toHaveLength(2);
    expect((state.present[0] as { text: string }).text).toBe('Second');

    state = undoHistory(state);
    expect((state.present[0] as { text: string }).text).toBe('First');
    expect(state.future).toHaveLength(1);

    state = redoHistory(state);
    expect((state.present[0] as { text: string }).text).toBe('Second');
    expect(state.future).toHaveLength(0);
  });
});
