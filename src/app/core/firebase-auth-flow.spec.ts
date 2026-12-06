import { vi, describe, it, expect, beforeEach } from 'vitest';

const popup = vi.fn();
const redirect = vi.fn();
const redirectResult = vi.fn();
vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: class {},
  signInWithPopup: (...a: unknown[]) => popup(...a),
  signInWithRedirect: (...a: unknown[]) => redirect(...a),
  getRedirectResult: (...a: unknown[]) => redirectResult(...a),
}));

import { signInWithGoogleFlow, shouldFallbackToRedirect } from './firebase.service';
const auth = {} as never;

describe('signInWithGoogleFlow (mocked firebase/auth)', () => {
  beforeEach(() => { popup.mockReset(); redirect.mockReset(); });

  it('popup success → user, bez redirectu', async () => {
    popup.mockResolvedValue({ user: { uid: 'u1' } });
    const u = await signInWithGoogleFlow(auth);
    expect(u).toEqual({ uid: 'u1' });
    expect(redirect).not.toHaveBeenCalled();
  });
  it('popup-blocked → redirect fallback', async () => {
    popup.mockRejectedValue({ code: 'auth/popup-blocked' });
    redirect.mockResolvedValue(undefined);
    const u = await signInWithGoogleFlow(auth);
    expect(u).toBeNull();
    expect(redirect).toHaveBeenCalled();
  });
  it('unauthorized-domain → žiadny redirect, chyba sa vyhodí (správa o konfigurácii)', async () => {
    popup.mockRejectedValue({ code: 'auth/unauthorized-domain' });
    await expect(signInWithGoogleFlow(auth)).rejects.toMatchObject({ code: 'auth/unauthorized-domain' });
    expect(redirect).not.toHaveBeenCalled();
    expect(shouldFallbackToRedirect('auth/unauthorized-domain')).toBe(false);
  });
});
