import { shouldFallbackToRedirect } from './firebase.service';

describe('Google sign-in fallback decision', () => {
  it('popup-blocked → redirect fallback', () => {
    expect(shouldFallbackToRedirect('auth/popup-blocked')).toBe(true);
  });
  it('operation-not-supported → redirect fallback', () => {
    expect(shouldFallbackToRedirect('auth/operation-not-supported-in-this-environment')).toBe(true);
  });
  it('unauthorized-domain → ŽIADNY redirect (vyžaduje Firebase Console config)', () => {
    expect(shouldFallbackToRedirect('auth/unauthorized-domain')).toBe(false);
  });
  it('bežná chyba (wrong-password) → žiadny fallback', () => {
    expect(shouldFallbackToRedirect('auth/wrong-password')).toBe(false);
  });
  it('popup-closed-by-user → žiadny fallback', () => {
    expect(shouldFallbackToRedirect('auth/popup-closed-by-user')).toBe(false);
  });
});
