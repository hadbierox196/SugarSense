/** Firebase never rejects when it simply can't connect: writes queue silently and listeners wait. This turns "forever" into an error. */
export class CareTimeout extends Error {
  code = 'care/timeout';
  constructor(what: string, ms: number) {
    super(`Timed out after ${Math.round(ms / 1000)}s waiting for ${what}`);
  }
}

export function withTimeout<T>(p: Promise<T>, what: string, ms = 15_000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new CareTimeout(what, ms)), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });
}
