/**
 * Arc chain + token config (standalone). Set env vars to point at your own deploy:
 *   ARC_RPC_URL   — your Arc RPC (falls back to the public tokenless endpoint)
 *   ARC_USDC / ARC_EURC / ARC_FX_POOL — override the token / pool addresses
 */
import { defineChain } from "viem";

/** Arc testnet — chainId 5042002; USDC is the native gas token (18-dec), with a
 *  6-decimal ERC-20 interface at USDC[5042002] for payments/transfers. */
export const arcTestnet = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { name: "USD Coin", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: [process.env.ARC_RPC_URL ?? "https://rpc.testnet.arc.network"] } },
  blockExplorers: { default: { name: "ArcScan", url: "https://testnet.arcscan.app" } },
  testnet: true,
});

/** Alias kept for the reference libs. */
export const PERMISSION_CHAIN = arcTestnet;
export const PAYMENT_CHAIN = arcTestnet;

/** ERC-20 USDC interface (6 decimals) per chain. */
export const USDC: Record<number, `0x${string}`> = {
  5042002: (process.env.ARC_USDC as `0x${string}`) ?? "0x3600000000000000000000000000000000000000",
};

/** EURC (6 decimals) per chain. */
export const EURC: Record<number, `0x${string}`> = {
  5042002: (process.env.ARC_EURC as `0x${string}`) ?? "0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a",
};

/** Your deployed StableFXPool address (deploy via contracts/src/StableFXPool.sol). */
export const FX_POOL: Record<number, `0x${string}` | undefined> = {
  5042002: process.env.ARC_FX_POOL as `0x${string}` | undefined,
};

export const USDC_DECIMALS = 6;
export const EURC_DECIMALS = 6;
