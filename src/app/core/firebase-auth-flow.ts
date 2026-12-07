/** Pure Google-auth flow orchestration. Firebase SDK functions are injected by the browser service. */
export interface GoogleAuthFlowDependencies<Auth, User, Provider> {
  createGoogleProvider: () => Provider;
  signInWithPopup: (auth: Auth, provider: Provider) => Promise<{ user: User }>;
  signInWithRedirect: (auth: Auth, provider: Provider) => Promise<unknown>;
}

/** Redirect is a fallback only for browser environments where popup auth cannot run. */
export function shouldFallbackToRedirect(code: string): boolean {
  return (
    code.includes('popup-blocked') ||
    code.includes('operation-not-supported-in-this-environment')
  );
}

/** Popup first; redirect fallback returns null because its result arrives after navigation. */
export async function signInWithGoogleFlow<Auth, User, Provider>(
  auth: Auth,
  dependencies: GoogleAuthFlowDependencies<Auth, User, Provider>,
): Promise<User | null> {
  try {
    const result = await dependencies.signInWithPopup(auth, dependencies.createGoogleProvider());
    return result.user;
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error &&
      typeof error.code === 'string'
        ? error.code
        : '';

    if (shouldFallbackToRedirect(code)) {
      await dependencies.signInWithRedirect(auth, dependencies.createGoogleProvider());
      return null;
    }

    throw error;
  }
}
