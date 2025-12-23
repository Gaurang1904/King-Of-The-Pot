import { Crown, Clock, TrendingUp, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  useAccount,
  useWriteContract,
  useWaitForTransactionReceipt,
  useReadContract,
  useBlockNumber,
} from "wagmi";
import { useTheme } from "../context/ThemeContext";
import { UIRoom } from "../types";
import { CONTRACT_ADDRESS, USDC_ADDRESS, BLOCK_TIME } from "../config/wagmi";
import { POT_GAME_ABI, ERC20_ABI } from "../config/abis";
import { formatAddress, parseUSDC } from "../config/utils";
import { useRoomSocket } from "../Hooks/useRoomSocket";

interface RoomCardProps {
  room: UIRoom;
  isFinalized?: boolean;
  onRefresh?: () => void;
}

const FALLBACK_BLOCKS = 43200;

export default function RoomCard({
  room,
  isFinalized = false,
  onRefresh,
}: RoomCardProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { address, isConnected } = useAccount();
  const [timeRemaining, setTimeRemaining] = useState<string>("");
  const [bidAmount, setBidAmount] = useState<string>("");
  const [showBidInput, setShowBidInput] = useState(false);
  const [localRoom, setLocalRoom] = useState(room);
  const [blocksLeft, setBlocksLeft] = useState<number>(0);

  const { data: currentBlock } = useBlockNumber({ watch: true });

  const { data: minBid } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: POT_GAME_ABI,
    functionName: "getMinNextBid",
    args: [BigInt(room.id)],
  });

  const { data: allowance } = useReadContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address ? [address, CONTRACT_ADDRESS] : undefined,
  });

  const { writeContract: approve, data: approveHash } = useWriteContract();
  const { isLoading: isApproving } = useWaitForTransactionReceipt({
    hash: approveHash,
  });

  const { writeContract: overtake, data: overtakeHash } = useWriteContract();
  const { isLoading: isOvertaking } = useWaitForTransactionReceipt({
    hash: overtakeHash,
  });

  const { writeContract: finalize, data: finalizeHash } = useWriteContract();
  const { isLoading: isFinalizing } = useWaitForTransactionReceipt({
    hash: finalizeHash,
  });

  const { writeContract: cancelRoom, data: cancelHash } = useWriteContract();
  const { isLoading: isCancelling } = useWaitForTransactionReceipt({
    hash: cancelHash,
  });

  useRoomSocket(room.id, (event) => {
    console.log(`Room ${room.id} received event:`, event);
    if (event.type === "NEW_KING") {
      setLocalRoom((prev) => ({
        ...prev,
        currentKing: event.king,
        currentBid: event.bid,
        expiryBlock: event.expiryBlock,
        started: true,
      }));
    }

    if (event.type === "FINALIZED") {
      setLocalRoom((prev) => ({
        ...prev,
        finalized: true,
      }));
    }
  });

  // Auto-hide bid input and clear amount after successful overtake
  useEffect(() => {
    if (overtakeHash && !isOvertaking) {
      setShowBidInput(false);
      setBidAmount("");
      setTimeout(() => onRefresh?.(), 2000);
    }
  }, [overtakeHash, isOvertaking]);

  useEffect(() => {
    if (cancelHash && !isCancelling) {
      setTimeout(() => {
        if (onRefresh) onRefresh();
      }, 2000);
    }
  }, [cancelHash, isCancelling, onRefresh]);

  useEffect(() => {
    if (!localRoom.expiryBlock || !currentBlock || localRoom.finalized) {
      setTimeRemaining(localRoom.started ? "Ended" : "Not started");
      setBlocksLeft(0);
      return;
    }

    const expiryBlock = BigInt(localRoom.expiryBlock!);
    const blocks = Number(expiryBlock - currentBlock);
    setBlocksLeft(blocks);

    if (blocks <= 0) {
      setTimeRemaining("Ended");
      return;
    }

    let secondsLeft = blocks * BLOCK_TIME;

    const updateTimer = () => {
      if (secondsLeft <= 0) {
        setTimeRemaining("Ended");
        return;
      }

      const hours = Math.floor(secondsLeft / 3600);
      const minutes = Math.floor((secondsLeft % 3600) / 60);
      const seconds = secondsLeft % 60;

      if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeRemaining(`${minutes}m ${seconds}s`);
      } else {
        setTimeRemaining(`${seconds}s`);
      }

      secondsLeft--;
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [
    localRoom.expiryBlock,
    currentBlock,
    localRoom.finalized,
    localRoom.started,
  ]);

  const getRoomTypeColor = () => {
    switch (localRoom.roomType) {
      case "casual":
        return isDark ? "text-yellow-400" : "text-yellow-600";
      case "degen":
        return isDark ? "text-red-400" : "text-red-700";
      case "high_roller":
        return isDark ? "text-green-400" : "text-green-700";
    }
  };

  const getRoomTypeBorder = () => {
    switch (localRoom.roomType) {
      case "casual":
        return isDark ? "border-yellow-600" : "border-yellow-400";
      case "degen":
        return isDark ? "border-red-600" : "border-red-400";
      case "high_roller":
        return isDark ? "border-green-600" : "border-green-400";
    }
  };

  const handleApprove = () => {
    if (!bidAmount || !address) return;
    const amount = parseUSDC(bidAmount);
    approve({
      address: USDC_ADDRESS,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [CONTRACT_ADDRESS, amount],
    });
  };

  const handleOvertake = () => {
    if (!bidAmount || !address) return;
    const amount = parseUSDC(bidAmount);
    overtake({
      address: CONTRACT_ADDRESS,
      abi: POT_GAME_ABI,
      functionName: "overtake",
      args: [BigInt(room.id), amount],
    });
  };

  const handleFinalize = () => {
    finalize({
      address: CONTRACT_ADDRESS,
      abi: POT_GAME_ABI,
      functionName: "finalize",
      args: [BigInt(room.id)],
    });
  };

  const handleCancel = () => {
    cancelRoom({
      address: CONTRACT_ADDRESS,
      abi: POT_GAME_ABI,
      functionName: "cancelRoom",
      args: [BigInt(room.id)],
    });
  };

  const isCreator = address?.toLowerCase() === localRoom.creator.toLowerCase();
  const isWinner =
    address?.toLowerCase() === localRoom.currentKing?.toLowerCase();

  const blocksSinceExpiry =
    currentBlock && localRoom.expiryBlock
      ? Number(currentBlock - BigInt(localRoom.expiryBlock))
      : 0;
  const is24HoursPassed = blocksSinceExpiry >= FALLBACK_BLOCKS;

  const gameEnded =
    timeRemaining === "Ended" && localRoom.started && !localRoom.finalized;
  const canFinalizeAsWinner = gameEnded && isWinner && !is24HoursPassed;
  const canFinalizeAsAnyone = gameEnded && is24HoursPassed;
  const canOvertake = !localRoom.finalized && !isCreator;
  const canCancel = !localRoom.started && !localRoom.finalized && isCreator;

  const bidAmountBigInt = bidAmount ? parseUSDC(bidAmount) : BigInt(0);
  const hasAllowance = allowance && allowance >= bidAmountBigInt;

  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-xl border-2 ${getRoomTypeBorder()} p-6 space-y-4 hover:shadow-lg transition-all`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className={`text-lg font-bold uppercase ${getRoomTypeColor()}`}>
            {localRoom.roomType.replace("_", " ")}
          </h3>
          <p
            className={`text-xs mt-1 ${
              isDark ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Room #{room.id}
          </p>
        </div>
        <div
          className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
            isDark
              ? "bg-gray-800 border border-gray-700"
              : "bg-white border border-gray-300"
          }`}
        >
          <Clock
            className={`w-4 h-4 ${
              timeRemaining === "Ended"
                ? "text-red-500"
                : blocksLeft < 30
                ? "text-orange-500 animate-pulse"
                : isDark
                ? "text-green-400"
                : "text-green-600"
            }`}
          />
          <span
            className={`text-sm font-mono font-semibold ${
              timeRemaining === "Ended"
                ? "text-red-500"
                : isDark
                ? "text-white"
                : "text-black"
            }`}
          >
            {timeRemaining}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-baseline space-x-2">
          <TrendingUp
            className={`w-5 h-5 ${
              isDark ? "text-green-400" : "text-green-600"
            }`}
          />
          <span
            className={`text-3xl font-bold ${
              isDark ? "text-white" : "text-black"
            }`}
          >
            {localRoom.totalPot}
          </span>
          <span
            className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            USDC
          </span>
        </div>

        {localRoom.currentKing && (
          <div
            className={`flex items-center space-x-2 p-3 border-2 rounded-lg ${
              isDark
                ? "border-gray-700 bg-gray-800"
                : "border-gray-300 bg-gray-100"
            }`}
          >
            <Crown className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <div>
              <p
                className={`text-xs ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Current King
              </p>
              <p
                className={`text-sm font-medium ${
                  isDark ? "text-white" : "text-black"
                }`}
              >
                {formatAddress(localRoom.currentKing)}
              </p>
            </div>
          </div>
        )}
      </div>

      {showBidInput && canOvertake && (
        <div className="space-y-2">
          <input
            type="number"
            step="0.01"
            placeholder={`Min: ${
              minBid ? (Number(minBid) / 1e6).toFixed(2) : "0"
            } USDC`}
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            className={`w-full px-4 py-2 rounded-lg border-2 ${
              isDark
                ? "bg-gray-800 border-gray-700 text-white"
                : "bg-white border-gray-300 text-black"
            }`}
          />
          <div className="flex gap-2">
            {!hasAllowance && (
              <button
                onClick={handleApprove}
                disabled={isApproving || !bidAmount}
                className={`flex-1 py-2 rounded-lg font-semibold border-2 transition-all disabled:opacity-50 ${
                  isDark
                    ? "bg-yellow-900/20 border-yellow-600 text-yellow-400"
                    : "bg-yellow-50 border-yellow-500 text-yellow-700"
                }`}
              >
                {isApproving ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  "Approve"
                )}
              </button>
            )}
            <button
              onClick={handleOvertake}
              disabled={!hasAllowance || isOvertaking || !bidAmount}
              className={`flex-1 py-2 rounded-lg font-semibold border-2 transition-all disabled:opacity-50 ${
                isDark
                  ? "bg-red-900/20 border-red-600 text-red-400"
                  : "bg-red-50 border-red-500 text-red-700"
              }`}
            >
              {isOvertaking ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                "Confirm"
              )}
            </button>
          </div>
        </div>
      )}

      {!isFinalized && !localRoom.finalized && !showBidInput && (
        <>
          {canCancel && (
            <button
              onClick={handleCancel}
              disabled={isCancelling}
              className={`w-full py-3 rounded-lg font-semibold border-2 transition-all disabled:opacity-50 ${
                isDark
                  ? "bg-yellow-900/20 border-yellow-600 text-yellow-400 hover:bg-yellow-900/40"
                  : "bg-yellow-50 border-yellow-500 text-yellow-700 hover:bg-yellow-100"
              }`}
            >
              {isCancelling ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                "Cancel Room"
              )}
            </button>
          )}

          {canOvertake && (
            <button
              onClick={() => setShowBidInput(true)}
              disabled={!isConnected}
              className={`w-full py-3 rounded-lg font-semibold border-2 transition-all disabled:opacity-50 ${
                isDark
                  ? "bg-red-900/20 border-red-600 text-red-400 hover:bg-red-900/40"
                  : "bg-red-50 border-red-500 text-red-700 hover:bg-red-100"
              }`}
            >
              {localRoom.started || localRoom.currentKing
                ? "Overtake"
                : "Start Game"}
            </button>
          )}

          {(canFinalizeAsWinner || canFinalizeAsAnyone) && (
            <button
              onClick={handleFinalize}
              disabled={isFinalizing}
              className={`w-full py-3 rounded-lg font-semibold border-2 transition-all ${
                isDark
                  ? "bg-green-900/20 border-green-600 text-green-400 hover:bg-green-900/40"
                  : "bg-green-50 border-green-500 text-green-700 hover:bg-green-100"
              }`}
            >
              {isFinalizing ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : is24HoursPassed ? (
                "Finalize & Earn Reward"
              ) : (
                "Finalize & Claim"
              )}
            </button>
          )}
        </>
      )}

      {(isFinalized || localRoom.finalized) && (
        <div
          className={`w-full py-3 rounded-lg font-semibold text-center border-2 ${
            isDark
              ? "border-gray-700 bg-gray-800 text-gray-400"
              : "border-gray-300 bg-gray-100 text-gray-600"
          }`}
        >
          Finalized
        </div>
      )}
    </div>
  );
}
