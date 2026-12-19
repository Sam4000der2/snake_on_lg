export interface PlatformInfo {
  readonly environment: string;
  readonly userAgent: string;
  readonly viewport: string;
}
export interface PlatformPort {
  info(): PlatformInfo;
  requestExit(): string;
}
export function createPlatform(win: Window, doc: Document): PlatformPort & {
  subscribeInactive(listener: (reason: string) => void): () => void;
} {
  const isTV = () => /web[o0]s/i.test(win.navigator.userAgent) || 'PalmSystem' in win;
  return {
    info: () => ({
      environment: isTV() ? 'webOS TV' : 'Browser-Vorschau',
      userAgent: win.navigator.userAgent,
      viewport: win.innerWidth + ' × ' + win.innerHeight,
    }),
    requestExit() {
      if (!isTV()) return 'Browser-Vorschau: Diesen Tab bitte selbst schließen.';
      win.close();
      return 'Beenden wurde an webOS übergeben.';
    },
    subscribeInactive(listener) {
      const visibility = () => { if (doc.hidden) listener('App im Hintergrund'); };
      const blur = () => listener('Fokus verloren');
      const relaunch = () => listener('App erneut aufgerufen');
      doc.addEventListener('visibilitychange', visibility);
      win.addEventListener('blur', blur);
      doc.addEventListener('webOSRelaunch', relaunch);
      return () => {
        doc.removeEventListener('visibilitychange', visibility);
        win.removeEventListener('blur', blur);
        doc.removeEventListener('webOSRelaunch', relaunch);
      };
    },
  };
}
