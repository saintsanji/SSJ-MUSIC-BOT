export const DEFAULT_SEARCH_PREFIXES = ["monochrome", "dzsearch", "scsearch", "ytsearch"] as const;

export function getSearchAttempts(query: string, hasExplicitSource: boolean): string[] {
    if (hasExplicitSource || /^https?:\/\//i.test(query)) return [query];
    return DEFAULT_SEARCH_PREFIXES.map(prefix => `${prefix}:${query}`);
}

export function moveQueuedTrack<T>(tracks: readonly T[], fromPosition: number, toPosition: number): T[] | null {
    if (
        !Number.isInteger(fromPosition) ||
        !Number.isInteger(toPosition) ||
        fromPosition < 1 ||
        toPosition < 1 ||
        fromPosition > tracks.length ||
        toPosition > tracks.length
    ) {
        return null;
    }

    const reordered = [...tracks];
    const [track] = reordered.splice(fromPosition - 1, 1);
    reordered.splice(toPosition - 1, 0, track);
    return reordered;
}

export function removeQueuedTrack<T>(tracks: readonly T[], position: number): { tracks: T[]; removed: T } | null {
    if (!Number.isInteger(position) || position < 1 || position > tracks.length) return null;

    const remaining = [...tracks];
    const [removed] = remaining.splice(position - 1, 1);
    return { tracks: remaining, removed };
}

export function paginateTracks<T>(tracks: readonly T[], page: number, pageSize: number) {
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1) return null;

    const pageCount = Math.max(1, Math.ceil(tracks.length / pageSize));
    if (page > pageCount) return null;

    const startIndex = (page - 1) * pageSize;
    const pageTracks = tracks.slice(startIndex, startIndex + pageSize);
    return {
        tracks: pageTracks,
        page,
        pageCount,
        total: tracks.length,
        startPosition: pageTracks.length ? startIndex + 1 : 0
    };
}
