import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

let maplibrePromise: Promise<typeof import('maplibre-gl')> | undefined;

export function loadMapLibre() {
    maplibrePromise ??= import('maplibre-gl').then((module) => {
        module.setWorkerUrl(workerUrl);
        return module;
    });
    return maplibrePromise;
}
