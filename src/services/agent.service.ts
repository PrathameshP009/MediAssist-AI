import { api, endpoint } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { Agent } from "@/types";

export const agentService = {
  async list(): Promise<Agent[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.agents.list, "Agent directory"));
    return data;
  },
};
