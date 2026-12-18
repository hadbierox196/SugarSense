export {};
declare global {
  interface Window {
    __ss?: { setView: (view: string) => void };
    __pendingView?: string;
    __ssNav?: (href: string) => void;
    __fact?: () => string;
    claude?: { use: (name: string) => Promise<unknown> };
    _st?: MediaStream | null;
  }
}
