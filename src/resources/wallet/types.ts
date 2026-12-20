import type { ChainType, Network, TransactionStatus } from "../../types.js";

/** A derived HD wallet address. */
export interface Wallet {
  id: string;
  /** Business the wallet belongs to. Absent when the business details can't be resolved. */
  businessName?: string;
  address: string;
  chainType: ChainType;
  purpose: string;
  derivationPath: string;
  addressIndex: number;
  isActive: boolean;
  createdAt: string;
  deactivatedAt: string | null;
  metadata: Record<string, unknown> | null;
}

/** The minimal shape returned immediately after deriving new addresses. */
export interface GeneratedWallet {
  address: string;
  chainType: ChainType;
  isActive: boolean;
  addressIndex: number;
}

/** A Wallet-service on-chain transaction (transfer or sponsored sign), in any lifecycle state. */
export interface WalletTransaction {
  id: string;
  type: string;
  chainType: ChainType;
  network: Network;
  /** `null` on every chain type except EVM. */
  chainId: number | null;
  signerType: string;
  fromAddress: string;
  addressIndex: number | null;
  /** `null` for transactions you sign on Solana, Stellar, or Bantu. */
  toAddress: string | null;
  amount: string | null;
  /** USD-equivalent value at execution time, when available. */
  valueUsd?: string;
  tokenAddress: string | null;
  data: string | null;
  value: string | null;
  txHash: string | null;
  status: TransactionStatus;
  gasUsed: string | null;
  /** Fee in the chain's smallest unit: wei, lamports, or stroops (Stellar and Bantu). */
  feeWei: string | null;
  explorerUrl?: string;
  explorerTxUrl?: string | null;
  /** Present only when `status` is `FAILED`. */
  error?: string;
  createdAt: string;
  updatedAt: string;
}

/** Result of `signTransaction` with `waitForCompletion: true`, once the transaction has settled. */
export interface SignedTransactionResult {
  signedTransaction: {
    txHash: string;
    /** EVM only. */
    gasUsed?: string;
    /** Fee in the chain's smallest unit: wei, lamports, or stroops (Stellar and Bantu). */
    feeWei: string;
    from: string;
    /** The paymaster that paid the fee. Absent on Stellar and Bantu, where the signing wallet pays. */
    relayer?: string;
  };
}

export interface SupportedChain {
  chainType: ChainType;
  name: string;
  chainId: number | null;
  network: Network;
}

export interface WalletBalance {
  /** Spendable USD balance as a decimal string. */
  balance: string;
  currency: "USD";
  updatedAt: string;
}

export interface WalletCount {
  count: number;
}

export interface HdEnabledStatus {
  enabled: boolean;
}

export interface GenerateWalletsParams {
  chainType: ChainType;
  /** Logical tag for the addresses, e.g. `"deposit"`. */
  purpose?: string;
}

export interface ListWalletsParams {
  chainType?: ChainType;
  isActive?: boolean;
  /** Page size. Default 50. */
  limit?: number;
  offset?: number;
}

export interface GetWalletCountParams {
  chainType?: ChainType;
}

export interface GetWalletByAddressParams {
  /** Disambiguates the chain when the same address string could exist on more than one. */
  chainType?: ChainType;
}

export interface GetWalletByAddressIndexParams {
  chainType?: ChainType;
}

/** An EVM contract call. */
export interface SignTransactionRequest {
  to: string;
  /** Must be `"0"` or omitted. To send native coins, use `initiateTransfer`. */
  value?: string;
  /** Calldata, hex-encoded. */
  data?: string;
}

export interface SignTransactionParams {
  chainType: ChainType;
  /** HD index of the signing wallet. Required on Stellar and Bantu, which have no paymaster. */
  addressIndex?: number;
  /** Target chain id (e.g. `8453`). Required for EVM. */
  chainId?: number;
  /** For Solana, Stellar, and Bantu. Defaults to `MAINNET`. EVM uses `chainId` instead. */
  network?: Network;
  /**
   * EVM: the contract call. Solana: a base64-encoded legacy transaction. Stellar and Bantu: a base64
   * transaction envelope (XDR) whose source is the signing wallet, which pays the fee.
   */
  transaction: SignTransactionRequest | string;
  /**
   * `true` = legacy synchronous mode: hold the request open for the relay outcome
   * instead of `202` + poll. Default `false`.
   */
  waitForCompletion?: boolean;
  /** HTTPS URL to receive the final transaction once execution settles. */
  webhookUrl?: string;
  /** Your own HMAC key (16-256 chars) for the webhook signature. Requires `webhookUrl`. */
  webhookSecret?: string;
}

export interface DeactivateWalletParams {
  chainType?: ChainType;
}

export interface InitiateTransferParams {
  /** Sending wallet — either its full on-chain address or its HD `addressIndex`. */
  fromAddress: string | number;
  toAddress: string;
  /** Amount in whole units, as a decimal string: `"150.00"` sends 150 USDC, not 0.00015. */
  amount: string;
  chainType: ChainType;
  /** Target chain id, e.g. `84532` for Base Sepolia. Required for EVM. */
  chainId?: number;
  /** For Solana, Stellar, and Bantu. Defaults to `MAINNET`. EVM uses `chainId` instead. */
  network?: Network;
  /**
   * ERC-20 contract, Solana mint, or `CODE:ISSUER` on Stellar and Bantu. If you omit it, the
   * native coin is sent (ETH, BNB, SOL, XLM, XBN).
   */
  tokenAddress?: string;
  /**
   * Stellar and Bantu only. Exchanges often need it to credit the right customer. Up to 28 bytes
   * of text, or a whole number when `memoType` is `"id"`.
   */
  memo?: string;
  /** Requires `memo`. Default `"text"`. */
  memoType?: "text" | "id";
  /** Set `true` to transfer cNGN. Default `false`. */
  cNGN?: boolean;
  /**
   * `true` = legacy synchronous mode: hold the request open for the final outcome
   * (`201`/`422`) instead of `202` + poll. Default `false`.
   */
  waitForCompletion?: boolean;
  webhookUrl?: string;
  webhookSecret?: string;
}

export interface GetTransactionHistoryParams {
  chainType?: ChainType;
  /** e.g. `"COMPLETED"`. */
  status?: TransactionStatus;
  /** Page size. Default 20. */
  limit?: number;
  offset?: number;
}
