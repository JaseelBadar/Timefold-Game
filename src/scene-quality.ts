import type { SceneQuality } from './RoomScene';
// Conservative capability hints. A deliberate local override takes precedence.
export function preferredSceneQuality(): SceneQuality {
  try {
    const saved = localStorage.getItem('timefold.sceneQuality');
    if (saved === 'simple' || saved === 'full') return saved;
  } catch {
    /* Storage can be unavailable in private browsing. */
  }
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return device.connection?.saveData ||
    (device.deviceMemory !== undefined && device.deviceMemory <= 4) ||
    (device.hardwareConcurrency > 0 && device.hardwareConcurrency <= 4)
    ? 'simple'
    : 'full';
}
