/** Turns a Firebase / network error into one plain sentence that says what to fix. */
export function explainCareError(e: unknown, action = 'save'): string {
  const base = explainBase(e, action);
  const code = String((e as { code?: unknown })?.code ?? '');
  const m = e instanceof Error ? e.message : String(e ?? '');
  const tech = (code || m).replace(/\s+/g, ' ').slice(0, 120);
  return tech && !/not configured/i.test(m) && !base.includes(tech) ? `${base} [${tech}]` : base;
}

function explainBase(e: unknown, action: string): string {
  const m = e instanceof Error ? e.message : String(e ?? '');
  const code = String((e as { code?: unknown })?.code ?? '');
  const all = `${code} ${m}`;
  if (/not configured/i.test(m)) return m;
  if (/care\/timeout|timed out/i.test(all)) return 'Can’t reach Firebase (it didn’t answer in time). Usually the Database URL is wrong or in another region, the database was never created, the database was deactivated in the Firebase console, or something on this network or browser is blocking Google services. Run the connection check.';
  if (/configuration-not-found/i.test(all)) return 'Firebase Authentication is not set up. In the Firebase console open Authentication, press Get started, then turn on Anonymous.';
  if (/operation-not-allowed|admin-restricted/i.test(all)) return 'Anonymous sign-in is switched off in Firebase. Turn it on under Authentication → Sign-in method.';
  if (/unauthorized-domain/i.test(all)) return 'This website address is not allowed in Firebase. Add it under Authentication → Settings → Authorized domains.';
  if (/referer|referrer|requests-from/i.test(all)) return 'The Firebase API key is restricted and blocks this website. In Google Cloud → APIs & Services → Credentials, add this site’s address to the key’s allowed websites (or remove the restriction).';
  if (/api-key|invalid-api-key/i.test(all)) return 'The Firebase API key is wrong or restricted. Check NEXT_PUBLIC_FIREBASE_API_KEY and its key restrictions.';
  if (/permission_denied|permission-denied/i.test(all)) return 'Firebase refused the request. Publish database.rules.json (firebase deploy --only database) and make sure Anonymous sign-in is on.';
  if (/network|offline|unavailable|failed to fetch|timeout/i.test(all)) return 'No connection to the sharing service. Check your internet and try again.';
  return `${action === 'step' ? 'Something went wrong' : `Couldn’t ${action} the link`}${code ? ` (${code})` : m ? ` (${m.slice(0, 90)})` : ''}. Try again.`;
}
