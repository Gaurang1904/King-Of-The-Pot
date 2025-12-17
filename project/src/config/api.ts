import { Room } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = {
  async getActiveRooms(): Promise<Room[]> {
    const res = await fetch(`${API_BASE}/rooms/active`);
    if (!res.ok) throw new Error('Failed to fetch active rooms');
    return res.json();
  },

  async getFinalizedRooms(): Promise<Room[]> {
    const res = await fetch(`${API_BASE}/rooms/finalized`);
    if (!res.ok) throw new Error('Failed to fetch finalized rooms');
    return res.json();
  },

  async getRoom(id: string): Promise<Room> {
    const res = await fetch(`${API_BASE}/rooms/${id}`);
    if (!res.ok) throw new Error('Failed to fetch room');
    return res.json();
  },

  async getMinBid(id: string): Promise<{ minBid: string }> {
    const res = await fetch(`${API_BASE}/rooms/${id}/min-bid`);
    if (!res.ok) throw new Error('Failed to fetch min bid');
    return res.json();
  },
};