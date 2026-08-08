# StellarPass SDK

`@stellarpass/sdk` is the TypeScript integration layer for StellarPass.

It gives the frontend and external developers one typed boundary for reading the Soroban contract, building wallet-signable transactions, and consuming the API’s indexed read model. It does not custody keys and it does not sign or submit transactions on behalf of callers.

## Where It Fits

```text
stellarpass-contracts  ->  contract interface and deployed IDs
          |                         |
          v                         v
   direct RPC client          @stellarpass/sdk
                                    |
                       +------------+------------+
                       v                         v
                stellarpass-app          third-party apps
                       |
                       v
                 stellarpass-api
```

The contract client is for on-chain state and unsigned transaction preparation. The API client is for indexed communities, events, freshness metadata, and chain/indexed verification modes.

## Install

```bash
npm install @stellarpass/sdk @stellar/stellar-sdk
```

## Create a Client

```ts
import { createStellarPassClient } from "@stellarpass/sdk";

const client = createStellarPassClient({
  network: "testnet",
  rpcUrl: "https://soroban-testnet.stellar.org",
  contractId: "<deployed-contract-id>",
  apiBaseUrl: "https://<stellarpass-api>",
});
```

`apiBaseUrl` is optional. Without it, the client still exposes direct contract methods.

## Contract Client

Direct reads use Stellar RPC and are the correct source for security-sensitive decisions:

```ts
const hasAccess = await client.contract.hasAccess(walletAddress, 1);
const role = await client.contract.getRole(walletAddress, 1);
const community = await client.contract.getCommunity(1);
```

Transaction builders return prepared unsigned XDR. The caller passes that XDR to Freighter or another Stellar wallet:

```ts
const xdr = await client.contract.buildGrantRoleTx(
  adminWallet,
  1,
  memberWallet,
  "Contributor",
  null,
);
// sign xdr with the user wallet, then submit through Stellar RPC
```

Available builders:

- `buildCreateCommunityTx(admin, name)`
- `buildGrantRoleTx(admin, communityId, member, role, expiresAt)`
- `buildRevokeRoleTx(admin, communityId, member)`

## API Client

```ts
const communities = await client.api?.listCommunities({ limit: 20 });
const access = await client.api?.getAccess(wallet, 1, "indexed");
const direct = await client.api?.getAccess(wallet, 1, "chain");
const events = await client.api?.listEvents({ community_id: 1 });
```

The two verification sources are explicit:

| Mode | Source | Use |
|---|---|---|
| `chain` | Direct contract read | Access enforcement and sensitive checks |
| `indexed` | API/PostgreSQL projection | UI, discovery, audit history |

Indexed responses include freshness metadata because the API can lag behind the network.

## Compatibility

The SDK must be released against a known contract spec and deployment manifest. When contract method names, arguments, return types, or event payloads change, update the SDK and API indexer together and record the compatibility change in [`stellarpass-docs`](https://github.com/StellarPass/stellarpass-docs).

## Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

## Related Repositories

- [`stellarpass-contracts`](https://github.com/StellarPass/stellarpass-contracts): authoritative contract interface.
- [`stellarpass-api`](https://github.com/StellarPass/stellarpass-api): indexed REST API consumed by the API client.
- [`stellarpass-app`](https://github.com/StellarPass/stellarpass-app): primary product consumer.
- [`stellarpass-docs`](https://github.com/StellarPass/stellarpass-docs): integration and compatibility reference.

## License

MIT
