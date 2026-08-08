import { Networks } from "@stellar/stellar-sdk";
import { createApiClient } from "./api.js";
import { createContractClient } from "./contract.js";
import type { ApiClient } from "./api.js";
import type { ContractClient } from "./contract.js";
import type { NetworkConfig } from "./types.js";

export type { NetworkConfig } from "./types.js";
export type {
  Community,
  RoleRecord,
  AccessResult,
  ConsistencyMode,
  IndexerFreshness,
  CommunityListParams,
  EventListParams,
  PaginatedResponse,
  DiscordVerifyPayload,
  ContractEvent,
} from "./types.js";

export interface StellarPassClient {
  contract: ContractClient;
  api: ApiClient | null;
  config: NetworkConfig;
}

export function createStellarPassClient(
  config: Partial<NetworkConfig> & Pick<NetworkConfig, "rpcUrl" | "contractId">,
): StellarPassClient {
  const network = config.network || "testnet";
  const passphrase =
    config.networkPassphrase ||
    (network === "mainnet" ? Networks.PUBLIC : Networks.TESTNET);

  const fullConfig: NetworkConfig = {
    network,
    rpcUrl: config.rpcUrl,
    contractId: config.contractId,
    networkPassphrase: passphrase,
    apiBaseUrl: config.apiBaseUrl,
  };

  return {
    contract: createContractClient(fullConfig),
    api: fullConfig.apiBaseUrl ? createApiClient(fullConfig.apiBaseUrl) : null,
    config: fullConfig,
  };
}
