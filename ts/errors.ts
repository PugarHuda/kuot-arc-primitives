/**
 * Error message safe to return in an API response.
 *
 * viem's HTTP errors embed the RPC URL (e.g. "URL: https://.../<token>"), and the
 * server's ARC_RPC_URL is a PRIVATE, path-tokenized node — that token must never
 * leak to a caller. So redact any URL from an error before returning it. Log the
 * full error server-side if you need the detail.
 */
export function safeErrorMessage(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  return msg.replace(/https?:\/\/[^\s"'`)]+/gi, "[redacted-url]");
}
