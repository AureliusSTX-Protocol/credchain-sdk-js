import { describe, it, expect } from "vitest";
import { createStellarPassClient } from "../index.js";
import { Networks } from "@stellar/stellar-sdk";

describe("createStellarPassClient", () => {
  const rpcUrl = "https://soroban-testnet.stellar.org";
  const contractId = "CBQH2NMUDNV5BPFRSBR2F4AQZPDAD36BICWUBBRFYGRJO7ZKNHPF5RUI";

  it("creates a client with default testnet config", () => {
    const client = createStellarPassClient({ rpcUrl, contractId });
    expect(client.config.network).toBe("testnet");
    expect(client.config.networkPassphrase).toBe(Networks.TESTNET);
    expect(client.config.contractId).toBe(contractId);
    expect(client.contract).toBeDefined();
    expect(client.api).toBeNull();
  });

  it("creates a client with API URL", () => {
    const client = createStellarPassClient({
      rpcUrl,
      contractId,
      apiBaseUrl: "https://api.example.com",
    });
    expect(client.api).toBeDefined();
  });

  it("creates a client with explicit mainnet config", () => {
    const client = createStellarPassClient({
      network: "mainnet",
      rpcUrl: "https://mainnet.rpc.example.com",
      contractId: "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    });
    expect(client.config.network).toBe("mainnet");
    expect(client.config.networkPassphrase).toBe(Networks.PUBLIC);
  });

  it("exposes contract methods", () => {
    const client = createStellarPassClient({ rpcUrl, contractId });
    expect(typeof client.contract.hasAccess).toBe("function");
    expect(typeof client.contract.getRole).toBe("function");
    expect(typeof client.contract.getCommunity).toBe("function");
    expect(typeof client.contract.buildCreateCommunityTx).toBe("function");
    expect(typeof client.contract.buildGrantRoleTx).toBe("function");
    expect(typeof client.contract.buildRevokeRoleTx).toBe("function");
  });
});
