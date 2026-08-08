import type {
  AccessResult,
  Community,
  CommunityListParams,
  ConsistencyMode,
  ContractEvent,
  DiscordVerifyPayload,
  EventListParams,
  IndexerFreshness,
  PaginatedResponse,
} from "./types.js";

export interface ApiClient {
  getHealth(): Promise<{
    healthy: boolean;
    indexer: IndexerFreshness;
    contractId: string;
  }>;
  listCommunities(params?: CommunityListParams): Promise<PaginatedResponse<Community>>;
  getCommunity(communityId: number): Promise<Community | null>;
  getAccess(
    wallet: string,
    communityId: number,
    consistency?: ConsistencyMode,
  ): Promise<AccessResult>;
  listEvents(params?: EventListParams): Promise<PaginatedResponse<ContractEvent>>;
  verifyDiscordAccess(payload: DiscordVerifyPayload): Promise<AccessResult>;
}

export function createApiClient(baseUrl: string): ApiClient {
  async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${baseUrl}${path}`, {
      headers: { "Content-Type": "application/json", ...init?.headers },
      ...init,
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`API error ${res.status}: ${body}`);
    }
    return res.json();
  }

  return {
    async getHealth() {
      return fetchJson("/health");
    },

    async listCommunities(params) {
      const search = new URLSearchParams();
      if (params?.cursor) search.set("cursor", params.cursor);
      if (params?.limit) search.set("limit", String(params.limit));
      const qs = search.toString();
      return fetchJson(`/communities${qs ? `?${qs}` : ""}`);
    },

    async getCommunity(communityId) {
      try {
        return await fetchJson(`/communities/${communityId}`);
      } catch {
        return null;
      }
    },

    async getAccess(wallet, communityId, consistency) {
      const search = new URLSearchParams();
      if (consistency) search.set("consistency", consistency);
      const qs = search.toString();
      return fetchJson(
        `/communities/${communityId}/members/${wallet}/access${qs ? `?${qs}` : ""}`,
      );
    },

    async listEvents(params) {
      const search = new URLSearchParams();
      if (params?.community_id) search.set("community_id", String(params.community_id));
      if (params?.member) search.set("member", params.member);
      if (params?.cursor) search.set("cursor", params.cursor);
      if (params?.limit) search.set("limit", String(params.limit));
      const qs = search.toString();
      return fetchJson(`/events${qs ? `?${qs}` : ""}`);
    },

    async verifyDiscordAccess(payload) {
      return fetchJson("/webhooks/discord/verify", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
  };
}
