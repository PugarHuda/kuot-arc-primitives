# kuot-arc-primitives

Reusable, forkable payment primitives for **Arc**, extracted from [Kuot](https://github.com/PugarHuda/kuot)
for the **Arc Open Source Showcase**. MIT-licensed.

`circlefin/arc-commerce` covers **checkout**; `arc-p2p-payments` covers **person-to-person transfer**.
This repo is the layer *above* a single payment — **attribution & royalty**: pay *many* recipients, pay
*upstream* sources, pay *only on proof of delivery*, and pay people who *don't have a wallet yet*. If value
has to flow to contributors (content, data, citations, music, OSS deps, referral graphs), start here.

Everything targets **Arc testnet (chainId 5042002)**, where USDC is the native gas token.

---

## Contracts (`contracts/src/`)
Self-contained Solidity 0.8.24 (no external deps). Build/test with Foundry.

| Contract | Primitive |
|---|---|
| **`AttributionLedger.sol`** | `attestAndSplit(queryId, amount, cites[])` — one tx that records an attestation **and** splits USDC across N recipients by basis-point weights. Accumulates per-address earnings. The core "pay all contributors from one call." |
| **`GroundingRegistry.sol`** | Commit a tamper-evident `keccak256(output)` + the input identity hashes on-chain — proof that an output was grounded in specific inputs, so payout can be gated on it. |
| **`UnclaimedEscrow.sol`** | Hold a recipient's share keyed by **identity hash** (not a wallet) until they claim. Pay people before they onboard. |
| **`NameRegistry.sol`** | Bind an off-chain identity (e.g. ORCID) → a wallet, operator-relayed. The bridge from "identity hash" to "real wallet." |
| **`StableFXPool.sol`** | Oracle-priced on-chain **USDC↔EURC** swap (`quote`/`swap`/`minOut`). Multi-currency payouts on Arc where Circle App Kit has no route yet. |
| **`ShareRegistry.sol`** | On-chain key→value store — serverless-safe idempotency, shared state, and single-use markers without a database. |
| **`ReputationBond.sol`** | Directional, slashable USDC bond (`postBond` → `trustVector(from→to@context)` → `slash`) — reputation as capital at risk. |
| **`CitationYield.sol` / `CitationYieldUSYC.sol` / `MockUSYC.sol`** | ERC-4626-style yield vault so unclaimed rewards accrue until claimed (USYC-style; MockUSYC is a testnet stand-in). |
| **`BountyMarket.sol`** | Sponsor a topic with USDC (`create` / `settle` / `refund`) — escrowed, refundable-after-TTL bounties that settle a split to contributors. |
| **`AgentRegistry8004.sol`** | ERC-8004 identity + reputation for a mesh of on-chain agent principals. |

```bash
cd contracts
forge install foundry-rs/forge-std     # tests only; the contracts themselves have no deps
forge build
forge test                             # 59 tests, incl. fuzz
forge create src/AttributionLedger.sol:AttributionLedger --rpc-url "$ARC_RPC_URL" --constructor-args <usdc>
```

## TypeScript helpers (`ts/`)
Dependency-light reference implementations (`viem` + the Circle SDKs). Copy the ones you need; each is
self-contained apart from `chains.ts` (Arc config) and `types.ts` (a generic `Payout`).

| File | Primitive |
|---|---|
| **`x402pay.ts`** | `verifyPayment(txHash, payTo, amount6, maxAgeSec)` — accept an x402 payment by verifying the USDC transfer **on-chain** (fresh, ≥ price, to `payTo`). No facilitator dependency; works even if one is down. Plus `payForResource` (operator pays out). |
| **`recursive.ts`** | `recursiveSplit(amount, recipients, bps)` — route a fraction of a payment **back to upstream sources** by weight. Royalty graphs / remix economies, composable to any depth. |
| **`grounding.ts`** | `proveGrounding({ query, output, payouts })` → `{ digest, grounded[], dropped[], groundedHashes[] }`. Renormalizes the kept set and hashes it for `GroundingRegistry`. |
| **`gateway.ts`** | `makePayingAgent(maxPerPaymentUSDC)` — a spending-capped Circle Gateway paying-agent (`onBeforePaymentCreation` guardrail) + `payResource` for sub-cent batched nanopayments. |
| **`onchain-fx.ts`** | `swapOnArc` / `quoteOnArc` — approve + swap through your `StableFXPool`, decoding the **actual** on-chain output (not the pre-swap quote) with slippage protection. |
| **`sharechain.ts`** | `publishOnChain` / `readOnChain` — the `ShareRegistry` KV + single-use marker client. |
| **`errors.ts`** | `safeErrorMessage(e)` — redact URLs from API errors so a private, path-tokenized RPC never leaks in an error response. A one-line trust-boundary guard. |

```ts
import { verifyPayment } from "./ts/x402pay";
import { recursiveSplit } from "./ts/recursive";
// env: ARC_RPC_URL, OPERATOR_PRIVATE_KEY (payouts), AGENT_PRIVATE_KEY + CIRCLE_* (Gateway), ARC_FX_POOL, etc.
```

## Reference deployment (Kuot, Arc testnet 5042002)
Live proof these compile + run: `AttributionLedger 0x6a1AB9C4Cfd7bd65397DC5dDa92d19fA8D49173e`,
`GroundingRegistry 0x18FfEEbb779eDF44733C8EFcefeF70fB929636D1`,
`StableFXPool 0x3B95B94BE1F0cAE3CFF64Ebdc82cB9397deDCEff`,
`ReputationBond 0xEBfe7B62cC6e383551c61d13437157E0Fe46f463` — full set + proof txs in the
[Kuot repo](https://github.com/PugarHuda/kuot) `DEPLOYED.md`. Live app: https://kuot-azure.vercel.app

## What this adds vs the existing Arc reference code
- **Pay many** — `attestAndSplit` (weighted N-recipient payout in one tx).
- **Pay upstream** — recursive reverse-x402 royalty routing.
- **Pay on proof** — proof-of-grounding-gated payout.
- **Pay the un-onboarded** — identity-bound escrow (`UnclaimedEscrow` + `NameRegistry` + ORCID).
- **Multi-currency** — an Arc USDC↔EURC FX pool.

MIT © Kuot contributors.
