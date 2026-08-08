# StellarPass SDK

`@stellarpass/sdk` — TypeScript SDK for wallet-native community access control on Stellar.

## Install

```bash
npm install @stellarpass/sdk @stellar/stellar-sdk
```

## Quick Start

```ts
import { createStellarPassClient } from "@stellarpass/sdk";

const client = createStellarPassClient({
  rpcUrl: "https://soroban-testnet.stellar.org",
  contractId: "CBQH2NMUDNV5BPFRSBR2F4AQZPDAD36BICWUBBRFYGRJO7ZKNHPF5RUI",
});

// Direct contract reads
const hasAccess = await client.contract.hasAccess(walletAddress, communityId);
const role = await client.contract.getRole(walletAddress, communityId);
const community = await client.contract.getCommunity(communityId);
```

## API Integration (optional)

```ts
const client = createStellarPassClient({
  rpcUrl: "https://soroban-testnet.stellar.org",
  contractId: "...",
  apiBaseUrl: "https://api.stellarpass.dev",
});

// Indexed community data and events
const communities = await client.api!.listCommunities();
const access = await client.api!.getAccess(wallet, communityId, "indexed");
const chainAccess = await client.api!.getAccess(wallet, communityId, "chain");
const events = await client.api!.listEvents({ community_id: 1n });
```

## Building Transaction

```ts
// These return unsigned XDR. Sign with your wallet before submitting.
const xdr = await client.contract.buildCreateCommunityTx(adminWallet, "MyCommunity");
const grantXdr = await client.contract.buildGrantRoleTx(adminWallet, 1n, memberWallet, "member", null);
const revokeXdr = await client.contract.buildRevokeRoleTx(adminWallet, 1n, memberWallet);
```

## Consistency Modes

| Mode | Source | Use |
|---|---|---|
| `chain` | Direct RPC read | Security-sensitive verification |
| `indexed` | API cache | UI, discovery, audit history |

API clients can request `chain` mode for current on-chain state. Contract client methods always read directly from chain.

## Development

```bash
npm install
npm run build
npm test
```

## License

MIT
