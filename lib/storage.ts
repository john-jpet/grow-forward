/**
 * Storage adapter with automatic in-memory fallback.
 *
 * Tries @react-native-async-storage/async-storage (native persistence).
 * If the native module is unavailable (e.g. Expo Go on some platforms),
 * silently falls back to an in-memory Map so the app keeps running without
 * errors — data won't survive an app restart in that case, but the session
 * remains fully functional.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const mem = new Map<string, string>();
let nativeOk: boolean | null = null; // null = untested

async function testNative(): Promise<boolean> {
  if (nativeOk !== null) return nativeOk;
  try {
    await AsyncStorage.getItem('__probe__');
    nativeOk = true;
  } catch {
    nativeOk = false;
  }
  return nativeOk;
}

export async function storageGet(key: string): Promise<string | null> {
  if (await testNative()) {
    try { return await AsyncStorage.getItem(key); } catch { /* fall through */ }
  }
  return mem.get(key) ?? null;
}

export async function storageSet(key: string, value: string): Promise<void> {
  mem.set(key, value); // always keep memory in sync as a safety net
  if (await testNative()) {
    try { await AsyncStorage.setItem(key, value); } catch { /* already in mem */ }
  }
}
