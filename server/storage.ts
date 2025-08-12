import { type ProxySettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getProxySettings(sessionId: string): Promise<ProxySettings | undefined>;
  saveProxySettings(sessionId: string, settings: ProxySettings): Promise<void>;
}

export class MemStorage implements IStorage {
  private proxySettings: Map<string, ProxySettings>;

  constructor() {
    this.proxySettings = new Map();
  }

  async getProxySettings(sessionId: string): Promise<ProxySettings | undefined> {
    return this.proxySettings.get(sessionId);
  }

  async saveProxySettings(sessionId: string, settings: ProxySettings): Promise<void> {
    this.proxySettings.set(sessionId, settings);
  }
}

export const storage = new MemStorage();
