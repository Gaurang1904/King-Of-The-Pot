import { Room, CreatorStats } from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const api = {
  // Room endpoints
  async getActiveRooms(): Promise<Room[]> {
    const res = await fetch(`${API_BASE}/rooms/active`);
    if (!res.ok) throw new Error("Failed to fetch active rooms");
    return res.json();
  },

  async getFinalizedRooms(): Promise<Room[]> {
    const res = await fetch(`${API_BASE}/rooms/finalized`);
    if (!res.ok) throw new Error("Failed to fetch finalized rooms");
    return res.json();
  },

  async getCancelledRooms(): Promise<Room[]> {
    const res = await fetch(`${API_BASE}/rooms/cancelled`);
    if (!res.ok) throw new Error("Failed to fetch cancelled rooms");
    return res.json();
  },

  async getRoom(id: string): Promise<Room> {
    const res = await fetch(`${API_BASE}/rooms/${id}`);
    if (!res.ok) throw new Error("Failed to fetch room");
    return res.json();
  },

  async getRoomEvents(id: string): Promise<any[]> {
    const res = await fetch(`${API_BASE}/rooms/${id}/events`);
    if (!res.ok) throw new Error("Failed to fetch room events");
    return res.json();
  },

  // User endpoints
  async getPendingWithdrawal(address: string): Promise<{ address: string; pendingWithdrawal: string }> {
    const res = await fetch(`${API_BASE}/users/${address}/pending-withdrawal`);
    if (!res.ok) throw new Error("Failed to fetch pending withdrawal");
    return res.json();
  },

  async getUserHistory(address: string): Promise<{
    address: string;
    wins: any[];
    losses: any[];
    withdrawals: any[];
    totalWins: number;
    totalLosses: number;
    totalWithdrawals: number;
  }> {
    const res = await fetch(`${API_BASE}/users/${address}/history`);
    if (!res.ok) throw new Error("Failed to fetch user history");
    return res.json();
  },

  // Creator stats
  async getUserCreatorStats(address: string): Promise<CreatorStats> {
    const res = await fetch(`${API_BASE}/users/${address}/creator-stats`);
    if (!res.ok) throw new Error("Failed to fetch creator stats");
    return res.json();
  },

  async getUserParticipantStats(address: string): Promise<any> {
    const res = await fetch(`${API_BASE}/users/${address}/participant-stats`);
    if (!res.ok) throw new Error("Failed to fetch participant stats");
    return res.json();
  },

  // Health check
  async getHealth(): Promise<{
    status: string;
    postgres: string;
    redis: string;
    timestamp: string;
  }> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error("Health check failed");
    return res.json();
  },
};