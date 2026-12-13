/**
 * Normalizes a text value for consistent comparison and deduplication.
 * @param {string} [value]
 * @returns {string}
 */
function normalizeText(value) {
  if (!value || typeof value !== 'string') return '';
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Normalizes a URL by trimming whitespace, lowercasing host, and removing trailing slashes.
 * @param {string} [url]
 * @returns {string}
 */
function normalizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const pathname = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.protocol.toLowerCase()}//${parsed.host.toLowerCase()}${pathname}${parsed.search}`;
  } catch {
    return trimmed.toLowerCase().replace(/\/+$/, '');
  }
}

module.exports = { normalizeText, normalizeUrl };
