/** Turns a Firebase / network error into one plain sentence that says what to fix. */
export function explainCareError(e: unknown, action = 'save'): string {
  const m = e instanceof Error ? e.message : String(e ?? '');
  const code = String((e as { code?: unknown })?.code ?? '');
  const all = `${code} ${m}`;
  if (/not configured/i.test(m)) return m;
  if (/configuration-not-found/i.test(all)) return 'Firebase Authentication is not set up. In the Firebase console open Authentication, press Get started, then turn on Anonymous.';
  if (/operation-not-allowed|admin-restricted/i.test(all)) return 'Anonymous sign-in is switched off in Firebase. Turn it on under Authentication → Sign-in method.';
  if (/unauthorized-domain/i.test(all)) return 'This website address is not allowed in Firebase. Add it under Authentication → Settings → Authorized domains.';
  if (/api-key|invalid-api-key/i.test(all)) return 'The Firebase API key is wrong or restricted. Check NEXT_PUBLIC_FIREBASE_API_KEY and its key restrictions.';
  if (/permission_denied|permission-denied/i.test(all)) return 'Firebase refused the request. Publish database.rules.json (firebase deploy --only database) and make sure Anonymous sign-in is on.';
  if (/network|offline|unavailable|failed to fetch|timeout/i.test(all)) return 'No connection to the sharing service. Check your internet and try again.';
  return `Couldn’t ${action} the link${code ? ` (${code})` : m ? ` (${m.slice(0, 90)})` : ''}. Try again.`;
}
