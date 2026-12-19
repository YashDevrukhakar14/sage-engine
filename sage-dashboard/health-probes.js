const DEFAULT_TIMEOUT_MS = 1000;

async function checkHttp(url, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { method: 'GET', signal: controller.signal });
    return {
      ok: response.status < 500,
      latencyMs: Date.now() - startedAt,
    };
  } catch {
    return { ok: false, latencyMs: Date.now() - startedAt };
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { checkHttp };
