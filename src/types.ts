export interface NetworkConfig {
  network: "testnet" | "mainnet" | "local";
  rpcUrl: string;
  contractId: string;
  apiBaseUrl?: string;
  networkPassphrase: string;
}

export interface Community {
  id: number;
  admin: string;
  name: string;
  created_at: number;
}

export interface RoleRecord {
  role: string;
  expires_at: number | null;
  revoked: boolean;
  updated_at: number;
}

export type ConsistencyMode = "indexed" | "chain";

export interface AccessResult {
  communityId: number;
  wallet: string;
  hasAccess: boolean;
  role: string | null;
  expiresAt: number | null;
  revoked: boolean;
  source: ConsistencyMode;
  indexedLedger?: number;
  checkedAt: string;
}

export interface IndexerFreshness {
  latestLedger: number;
  latestTimestamp: string;
  lag: number;
}

export interface CommunityListParams {
  cursor?: string;
  limit?: number;
}

export interface EventListParams {
  community_id?: number;
  member?: string;
  cursor?: string;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  cursor?: string;
  hasMore: boolean;
}

export interface DiscordVerifyPayload {
  wallet: string;
  communityId: number;
  guildId?: string;
  timestamp: string;
  signature: string;
}

export interface ContractEvent {
  id: string;
  type: string;
  communityId: number;
  member?: string;
  admin?: string;
  role?: string;
  oldRole?: string;
  expiresAt?: number | null;
  wasmHash?: string;
  ledger: number;
  timestamp: string;
}
