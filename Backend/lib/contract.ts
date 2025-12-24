import { ethers } from 'ethers';
import * as contractABI from './contractABI.json';

export async function getRoomFromChain(roomId: number) {
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
  const RPC_URL = process.env.RPC_URL;

  if (!CONTRACT_ADDRESS || !RPC_URL) {
    throw new Error(`Missing env: CONTRACT_ADDRESS=${CONTRACT_ADDRESS}, RPC_URL=${RPC_URL}`);
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI.abi, provider);
  
  const room = await contract.getRoom(roomId);
  
  return {
    roomType: room.roomType,
    creator: room.creator.toLowerCase(),
    currentKing: room.currentKing.toLowerCase(),
    token: room.token.toLowerCase(),
    currentBid: room.currentBid.toString(),
    expiryTime: room.expiryTime.toString(),
    totalPot: room.totalPot.toString(),
    createdTimestamp: room.createdTimestamp.toString(),
    startTime: room.startTime.toString(),
    state: room.state
  };
}