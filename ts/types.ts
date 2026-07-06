/**
 * A payout recipient. `weightBps` sums to 10_000 across a payout set; `identity` is
 * an off-chain id (e.g. an ORCID) used to key escrow for recipients without a wallet.
 */
export type Payout = {
  author: `0x${string}`;
  weightBps: number;
  identity: string;
  claimed?: boolean;
};

/** Alias so the reference libs (recursive.ts, grounding.ts) read unchanged. */
export type CitationPayout = Payout;
