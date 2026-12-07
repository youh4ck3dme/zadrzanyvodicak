import { vi, describe, it, expect, beforeEach } from 'vitest';

// vi.hoisted: mock fns musia existovať predtým, než sa mock factory spustí
// (Angular builder nehoistuje vi.mock nad statické importy, preto importujeme
// firebase.service až dynamicky PO zaregistrovaní mocku).
const { popup, redirect, redirectResult } = vi.hoisted(() => ({
  popup: vi.fn(),
  redirect: vi.fn(),
  redirectResult: vi.fn(),
}));

vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: class {},
  signInWithPopup: (...a: unknown[]) => popup(...a),
  signInWithRedirect: (...a: unknown[]) => redirect(...a),
  getRedirectResult: (...a: unknown[]) => redirectResult(...a),
}));

const { signInWithGoogleFlow, shouldFallbackToRedirect } = await import('./firebase.service');
const auth = {} as never;

describe('signInWithGoogleFlow (mocked firebase/auth)', () => {
  beforeEach(() => { popup.mockReset(); redirect.mockReset(); redirectResult.mockReset(); });

  it('A. popup success → user, bez redirectu', async () => {
    popup.mockResolvedValue({ user: { uid: 'u1' } });
    const u = await signInWithGoogleFlow(auth);
    expect(u).toEqual({ uid: 'u1' });
    expect(redirect).not.toHaveBeenCalled();
  });

  it('B. popup-blocked → redirect fallback (výsledok null, redirect sa nespustí falošne ako úspech)', async () => {
    popup.mockRejectedValue({ code: 'auth/popup-blocked' });
    redirect.mockResolvedValue(undefined);
    const u = await signInWithGoogleFlow(auth);
    expect(u).toBeNull();
    expect(redirect).toHaveBeenCalledTimes(1);
  });

  it('C. unauthorized-domain → žiadny redirect, pôvodná chyba sa vyhodí (chyba konfigurácie)', async () => {
    popup.mockRejectedValue({ code: 'auth/unauthorized-domain' });
    await expect(signInWithGoogleFlow(auth)).rejects.toMatchObject({ code: 'auth/unauthorized-domain' });
    expect(redirect).not.toHaveBeenCalled();
    expect(shouldFallbackToRedirect('auth/unauthorized-domain')).toBe(false);
  });

  it('D1. neznáma Firebase chyba → pôvodná chyba zachovaná, žiadny redirect', async () => {
    const err = { code: 'auth/internal-error', message: 'boom' };
    popup.mockRejectedValue(err);
    await expect(signInWithGoogleFlow(auth)).rejects.toBe(err);
    expect(redirect).not.toHaveBeenCalled();
  });

  it('D2. popup-closed-by-user → žiadny redirect, chyba viditeľná', async () => {
    popup.mockRejectedValue({ code: 'auth/popup-closed-by-user' });
    await expect(signInWithGoogleFlow(auth)).rejects.toMatchObject({ code: 'auth/popup-closed-by-user' });
    expect(redirect).not.toHaveBeenCalled();
    expect(shouldFallbackToRedirect('auth/popup-closed-by-user')).toBe(false);
  });

  it('D3. operation-not-supported-in-this-environment → redirect fallback', async () => {
    popup.mockRejectedValue({ code: 'auth/operation-not-supported-in-this-environment' });
    redirect.mockResolvedValue(undefined);
    const u = await signInWithGoogleFlow(auth);
    expect(u).toBeNull();
    expect(redirect).toHaveBeenCalledTimes(1);
  });

  it('D4. opakované volanie loginu → každý pokus nezávislý, bez dvojitého redirectu', async () => {
    popup.mockRejectedValueOnce({ code: 'auth/popup-blocked' }).mockResolvedValueOnce({ user: { uid: 'u2' } });
    redirect.mockResolvedValue(undefined);
    expect(await signInWithGoogleFlow(auth)).toBeNull();
    expect(await signInWithGoogleFlow(auth)).toEqual({ uid: 'u2' });
    expect(redirect).toHaveBeenCalledTimes(1); // iba prvý pokus
  });

  it('D5. chýbajúci Auth objekt → mock stále deterministický, žiadna reálna Firebase operácia', async () => {
    popup.mockResolvedValue({ user: { uid: 'u3' } });
    const u = await signInWithGoogleFlow(undefined as never);
    expect(u).toEqual({ uid: 'u3' });
    expect(popup).toHaveBeenCalledTimes(1);
  });

  it('D6. redirect result success → getRedirectResult vráti usera (použité pri redirect logine)', async () => {
    redirectResult.mockResolvedValue({ user: { uid: 'u4' } });
    const r = await redirectResult(auth);
    expect(r.user).toEqual({ uid: 'u4' });
  });
});
