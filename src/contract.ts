import { Contract, rpc as stellarRpc, TransactionBuilder, xdr, Address, scValToNative } from "@stellar/stellar-sdk";
import type { Transaction } from "@stellar/stellar-sdk";
import type { Community, NetworkConfig, RoleRecord } from "./types.js";

export interface ContractClient {
  getCommunity(communityId: number): Promise<Community | null>;
  getRole(wallet: string, communityId: number): Promise<RoleRecord | null>;
  hasAccess(wallet: string, communityId: number): Promise<boolean>;
  buildCreateCommunityTx(adminPubKey: string, communityName: string): Promise<string>;
  buildGrantRoleTx(adminPubKey: string, communityId: number, member: string, role: string, expiresAt: number | null): Promise<string>;
  buildRevokeRoleTx(adminPubKey: string, communityId: number, member: string): Promise<string>;
}

async function buildReadTx(rpcServer: stellarRpc.Server, config: NetworkConfig, sourceKey: string, method: string, args: xdr.ScVal[]): Promise<Transaction> {
  const account = await rpcServer.getAccount(sourceKey);
  const contract = new Contract(config.contractId);
  const op = contract.call(method, ...args);
  return new TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: config.networkPassphrase,
  })
    .addOperation(op)
    .setTimeout(180)
    .build();
}

async function simulateRead(rpcServer: stellarRpc.Server, tx: Transaction): Promise<xdr.ScVal | null> {
  const sim = await rpcServer.simulateTransaction(tx);
  if (stellarRpc.Api.isSimulationSuccess(sim)) {
    return (sim as { result?: xdr.ScVal }).result ?? null;
  }
  return null;
}

function numberToScValOptionalU64(n: number | null): xdr.ScVal {
  if (n === null) {
    return xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("None")]);
  }
  return xdr.ScVal.scvVec([
    xdr.ScVal.scvSymbol("Some"),
    xdr.ScVal.scvU64(new xdr.Uint64(n)),
  ]);
}

export function createContractClient(config: NetworkConfig): ContractClient {
  const rpcServer = new stellarRpc.Server(config.rpcUrl);
  const dummySource = "GBZXM2VKEEMLUCBVORS6GK5QHGBJJNFTSU4NCAPON7WKCBWLGYDEC5IK";

  return {
    async getCommunity(communityId: number): Promise<Community | null> {
      try {
        const tx = await buildReadTx(rpcServer, config, dummySource, "get_community", [
          xdr.ScVal.scvU64(new xdr.Uint64(communityId)),
        ]);
        const result = await simulateRead(rpcServer, tx);
        if (result) {
          const native = scValToNative(result);
          if (native && typeof native === "object" && "id" in native) {
            return {
              id: Number(native.id),
              admin: String(native.admin),
              name: String(native.name),
              created_at: Number(native.created_at),
            };
          }
        }
        return null;
      } catch {
        return null;
      }
    },

    async getRole(wallet: string, communityId: number): Promise<RoleRecord | null> {
      try {
        const tx = await buildReadTx(rpcServer, config, dummySource, "get_role", [
          Address.fromString(wallet).toScVal(),
          xdr.ScVal.scvU64(new xdr.Uint64(communityId)),
        ]);
        const result = await simulateRead(rpcServer, tx);
        if (result) {
          const native = scValToNative(result);
          if (native && typeof native === "object" && "role" in native) {
            return {
              role: String(native.role),
              expires_at: native.expires_at != null ? Number(native.expires_at) : null,
              revoked: Boolean(native.revoked),
              updated_at: Number(native.updated_at),
            };
          }
        }
        return null;
      } catch {
        return null;
      }
    },

    async hasAccess(wallet: string, communityId: number): Promise<boolean> {
      try {
        const tx = await buildReadTx(rpcServer, config, dummySource, "has_access", [
          Address.fromString(wallet).toScVal(),
          xdr.ScVal.scvU64(new xdr.Uint64(communityId)),
        ]);
        const result = await simulateRead(rpcServer, tx);
        if (result) {
          return scValToNative(result) === true;
        }
        return false;
      } catch {
        return false;
      }
    },

    async buildCreateCommunityTx(adminPubKey: string, communityName: string): Promise<string> {
      const account = await rpcServer.getAccount(adminPubKey);
      const contract = new Contract(config.contractId);
      const tx = new TransactionBuilder(account, {
        fee: "100",
        networkPassphrase: config.networkPassphrase,
      })
        .addOperation(
          contract.call(
            "create_community",
            Address.fromString(adminPubKey).toScVal(),
            xdr.ScVal.scvSymbol(communityName),
          ),
        )
        .setTimeout(180)
        .build();
      const prepared = await rpcServer.prepareTransaction(tx);
      return prepared.toXDR();
    },

    async buildGrantRoleTx(
      adminPubKey: string,
      communityId: number,
      member: string,
      role: string,
      expiresAt: number | null,
    ): Promise<string> {
      const account = await rpcServer.getAccount(adminPubKey);
      const contract = new Contract(config.contractId);
      const tx = new TransactionBuilder(account, {
        fee: "100",
        networkPassphrase: config.networkPassphrase,
      })
        .addOperation(
          contract.call(
            "grant_role",
            Address.fromString(adminPubKey).toScVal(),
            xdr.ScVal.scvU64(new xdr.Uint64(communityId)),
            Address.fromString(member).toScVal(),
            xdr.ScVal.scvSymbol(role),
            numberToScValOptionalU64(expiresAt),
          ),
        )
        .setTimeout(180)
        .build();
      const prepared = await rpcServer.prepareTransaction(tx);
      return prepared.toXDR();
    },

    async buildRevokeRoleTx(
      adminPubKey: string,
      communityId: number,
      member: string,
    ): Promise<string> {
      const account = await rpcServer.getAccount(adminPubKey);
      const contract = new Contract(config.contractId);
      const tx = new TransactionBuilder(account, {
        fee: "100",
        networkPassphrase: config.networkPassphrase,
      })
        .addOperation(
          contract.call(
            "revoke_role",
            Address.fromString(adminPubKey).toScVal(),
            xdr.ScVal.scvU64(new xdr.Uint64(communityId)),
            Address.fromString(member).toScVal(),
          ),
        )
        .setTimeout(180)
        .build();
      const prepared = await rpcServer.prepareTransaction(tx);
      return prepared.toXDR();
    },
  };
}
