export interface FullscreenPort { setFullscreen(enabled: boolean): Promise<string> }
export function createFullscreen(doc: Document): FullscreenPort {
  let desired = false;
  let revision = 0, processed = 0;
  let pending: Promise<void> | undefined;
  const settle = async () => {
    while (processed !== revision) {
      const current = revision, requested = desired;
      if (Boolean(doc.fullscreenElement) !== requested) {
        if (requested) {
          if (doc.fullscreenEnabled && doc.documentElement.requestFullscreen) await doc.documentElement.requestFullscreen();
        } else if (doc.exitFullscreen) await doc.exitFullscreen();
      }
      processed = current;
    }
  };
  return {
    async setFullscreen(enabled) {
      desired = enabled;
      revision++;
      try {
        // The first browser request is still synchronous with the user's gesture.
        do {
          pending ??= settle().finally(() => { pending = undefined; });
          await pending;
        } while (processed !== revision);
        return desired ? (doc.fullscreenElement ? 'Vollbild aktiviert.' : 'Großes Spielfeld aktiviert. Browser-Vollbild nicht verfügbar.') : 'Fensteransicht aktiviert.';
      } catch {
        return desired ? 'Großes Spielfeld aktiviert. Browser-Vollbild nicht verfügbar.' : 'Kleine Spielfeldansicht aktiviert. Browser-Vollbild gegebenenfalls mit Escape verlassen.';
      }
    },
  };
}
