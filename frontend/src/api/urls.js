// Preserve explicitly configured API paths while accepting a bare backend origin.
export function normalizeApiUrl(value) {
    const input = typeof value === 'string' ? value.trim() : '';
    if (!input) return '/api';
    if (/^https?:\/\//i.test(input)) {
        try {
            const url = new URL(input);
            if (url.pathname === '/' && !url.search && !url.hash) {
                return url.origin + '/api';
            }
        } catch {
            // Retain explicit configuration so a malformed value fails visibly.
        }
    }
    return input.replace(/\/+$/, '') || '/api';
}

// Socket.IO connects to the server origin, not the REST API prefix.
export function resolveSocketUrl(socketUrl, apiUrl, isDev = false) {
    const explicit = typeof socketUrl === 'string' ? socketUrl.trim() : '';
    if (explicit) return explicit;
    const input = typeof apiUrl === 'string' ? apiUrl.trim() : '';
    if (/^https?:\/\//i.test(input)) {
        try {
            return new URL(input).origin;
        } catch {
            // Fall back to the normal development or same-origin behavior.
        }
    }
    return isDev ? 'http://localhost:5000' : '';
}
