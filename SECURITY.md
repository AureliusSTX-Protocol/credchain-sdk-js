# Security

Report vulnerabilities privately. See the [organization security policy](https://github.com/StellarPass/.github/blob/main/SECURITY.md).

## Package Integrity

- This SDK communicates with Stellar RPC nodes and StellarPass API servers.
- Contract interaction methods build unsigned transactions. Wallet signing and transaction submission are the caller's responsibility.
- Never pass private keys, seed phrases, or signed transactions to SDK methods that accept public addresses.
- Direct `chain` reads should be used for access enforcement. Indexed `api` reads provide eventual consistency and should not be the sole authority for protected access.

## License

MIT
