import { describe, expect, it, vi } from 'vitest';
import { executeRememberCardLocation } from './useNearbyCards';

function mockPosition(lat: number, lng: number, accuracy = 15): GeolocationPosition {
  return {
    coords: {
      latitude: lat,
      longitude: lng,
      accuracy,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
      toJSON: () => ({}),
    },
    timestamp: Date.now(),
    toJSON: () => ({}),
  };
}

describe('executeRememberCardLocation', () => {
  it('skips GPS lookup when disabled and not forced', async () => {
    const fetchPosition = vi.fn();
    const saveLocation = vi.fn();

    const result = await executeRememberCardLocation({
      enabled: false,
      force: false,
      cardId: 'card-1',
      fetchPosition,
      saveLocation,
      onPoint: vi.fn(),
      onAutoEnable: vi.fn(),
      onDenied: vi.fn(),
    });

    expect(result).toBe('unavailable');
    expect(fetchPosition).not.toHaveBeenCalled();
    expect(saveLocation).not.toHaveBeenCalled();
  });

  it('auto-enables location and saves when forced by 1-tap button', async () => {
    const onAutoEnable = vi.fn();
    const onPoint = vi.fn();
    const saveLocation = vi.fn(async (_id, merge) => {
      const next = merge(undefined);
      expect(next).toHaveLength(1);
      expect(next[0].lat).toBeCloseTo(50.08137, 4);
    });

    const result = await executeRememberCardLocation({
      enabled: false,
      force: true,
      cardId: 'card-1',
      fetchPosition: async () => mockPosition(50.08137, 14.42791, 20),
      saveLocation,
      onPoint,
      onAutoEnable,
      onDenied: vi.fn(),
    });

    expect(result).toBe('saved');
    expect(onAutoEnable).toHaveBeenCalledTimes(1);
    expect(onPoint).toHaveBeenCalledWith({ lat: 50.08137, lng: 14.42791 });
    expect(saveLocation).toHaveBeenCalledTimes(1);
  });

  it('skips background save when GPS accuracy is too coarse, unless forced', async () => {
    const saveBg = vi.fn();
    const bgResult = await executeRememberCardLocation({
      enabled: true,
      force: false,
      cardId: 'card-1',
      fetchPosition: async () => mockPosition(50.08, 14.42, 250),
      saveLocation: saveBg,
      onPoint: vi.fn(),
      onAutoEnable: vi.fn(),
      onDenied: vi.fn(),
    });
    expect(bgResult).toBe('unavailable');
    expect(saveBg).not.toHaveBeenCalled();

    const saveForced = vi.fn(async () => {});
    const forcedResult = await executeRememberCardLocation({
      enabled: true,
      force: true,
      cardId: 'card-1',
      fetchPosition: async () => mockPosition(50.08, 14.42, 250),
      saveLocation: saveForced,
      onPoint: vi.fn(),
      onAutoEnable: vi.fn(),
      onDenied: vi.fn(),
    });
    expect(forcedResult).toBe('saved');
    expect(saveForced).toHaveBeenCalledTimes(1);
  });

  it('reports denied when user rejects browser location permission on force', async () => {
    const onDenied = vi.fn();
    const result = await executeRememberCardLocation({
      enabled: false,
      force: true,
      cardId: 'card-1',
      fetchPosition: async () => {
        throw { code: 1 };
      },
      saveLocation: vi.fn(),
      onPoint: vi.fn(),
      onAutoEnable: vi.fn(),
      onDenied,
    });

    expect(result).toBe('denied');
    expect(onDenied).toHaveBeenCalledTimes(1);
  });
});
