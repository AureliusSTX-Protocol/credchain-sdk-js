export type CredentialMetadata = {
  institution: string;
  course: string;
  issuedAt: number;
  credentialHash: string;
};

export async function getCredential(_tokenId: bigint): Promise<CredentialMetadata> {
  throw new Error("Not implemented");
}

export async function verifyCredentialHash(_tokenId: bigint, _hash: string): Promise<boolean> {
  throw new Error("Not implemented");
}

