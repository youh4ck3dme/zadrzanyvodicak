import { vi, describe, it, expect, beforeEach } from 'vitest';
import { signInWithGoogleFlow, shouldFallbackToRedirect } from './firebase-auth-flow';

const popup = vi.fn();
const redirect = vi.fn();
const createGoogleProvider = vi.fn(() => ({ providerId: 'google.com' }));
const auth = { currentUser: null };
const dependencies = { createGoogleProvider, signInWithPopup: popup, signInWithRedirect: redirect };

beforeEach(() => {
  popup.mockReset();
  redirect.mockReset();
  createGoogleProvider.mockClear();
});

describe('signInWithGoogleFlow', () => {
  it('popup success → returns user and never redirects', async () => {
    const user = { uid: 'u1' };
    popup.mockResolvedValue({ user });

    await expect(signInWithGoogleFlow(auth, dependencies)).resolves.toBe(user);
    expect(popup).toHaveBeenCalledWith(auth, { providerId: 'google.com' });
    expect(createGoogleProvider).toHaveBeenCalledTimes(1);
    expect(redirect).not.toHaveBeenCalled();
  });

  it('popup-blocked → starts redirect fallback and returns null', async () => {
    popup.mockRejectedValue({ code: 'auth/popup-blocked' });
    redirect.mockResolvedValue(undefined);

    await expect(signInWithGoogleFlow(auth, dependencies)).resolves.toBeNull();
    expect(redirect).toHaveBeenCalledWith(auth, { providerId: 'google.com' });
    expect(createGoogleProvider).toHaveBeenCalledTimes(2);
  });

  it('unauthorized-domain → preserves the error and never redirects', async () => {
    const error = { code: 'auth/unauthorized-domain' };
    popup.mockRejectedValue(error);

    await expect(signInWithGoogleFlow(auth, dependencies)).rejects.toBe(error);
    expect(redirect).not.toHaveBeenCalled();
    expect(shouldFallbackToRedirect('auth/unauthorized-domain')).toBe(false);
  });

  it('popup-closed-by-user → preserves cancellation without redirect', async () => {
    const error = { code: 'auth/popup-closed-by-user' };
    popup.mockRejectedValue(error);

    await expect(signInWithGoogleFlow(auth, dependencies)).rejects.toBe(error);
    expect(redirect).not.toHaveBeenCalled();
  });

  it('unknown Firebase error → preserves the original error without redirect', async () => {
    const error = new Error('network unavailable');
    popup.mockRejectedValue(error);

    await expect(signInWithGoogleFlow(auth, dependencies)).rejects.toBe(error);
    expect(redirect).not.toHaveBeenCalled();
  });

  it('operation-not-supported-in-this-environment → uses redirect fallback', async () => {
    popup.mockRejectedValue({ code: 'auth/operation-not-supported-in-this-environment' });
    redirect.mockResolvedValue(undefined);

    await expect(signInWithGoogleFlow(auth, dependencies)).resolves.toBeNull();
    expect(redirect).toHaveBeenCalledTimes(1);
  });
});
