import { Crown, Clock, TrendingUp, Loader2 } from "lucide-react";
import { memo } from "react";
import { useEffect, useState } from "react";
import {
  useAccount,
  useWriteContract,
  useWaitForTransactionReceipt,
  useReadContract,
} from "wagmi";
import { useTheme } from "../context/ThemeContext";
import { UIRoom, RoomState } from "../types";
import { CONTRACT_ADDRESS, USDC_ADDRESS } from "../config/wagmi";
import { POT_GAME_ABI, ERC20_ABI } from "../config/abis";
import {
  formatAddress,
  parseUSDC,
  formatTimeRemaining,
  formatUSDC,
} from "../config/utils";
import { useRoomSocket } from "../Hooks/useRoomSocket";

interface RoomCardProps {
  room: UIRoom;
  isFinalized?: boolean;
  onRefresh?: () => void;
}

const FINALIZE_GRACE_PERIOD = 3600;

function RoomCard({ room, isFinalized = false, onRefresh }: RoomCardProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { address, isConnected } = useAccount();
  const [timeRemaining, setTimeRemaining] = useState<string>("");
  const [bidAmount, setBidAmount] = useState<string>("");
  const [showBidInput, setShowBidInput] = useState(false);
  const [localRoom, setLocalRoom] = useState(room);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const { data: minBid } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: POT_GAME_ABI,
    functionName: "getMinNextBid",
    args: [BigInt(room.id)],
  });

  const { data: timeRemainingContract } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: POT_GAME_ABI,
    functionName: "getTimeRemaining",
    args: [BigInt(room.id)],
    query: {
      refetchInterval: 1000,
    },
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

  const { writeContract: placeBid, data: bidHash } = useWriteContract();
  const { isLoading: isBidding } = useWaitForTransactionReceipt({
    hash: bidHash,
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

    if (event.type === "ROOM_STARTED") {
      setLocalRoom((prev) => ({
        ...prev,
        state: "ACTIVE",
        stateNumber: RoomState.ACTIVE,
        currentKing: event.firstPlayer,
        expiryTime: Number(event.expiryTime) * 1000,
      }));
    }

    if (event.type === "NEW_KING") {
      setLocalRoom((prev) => ({
        ...prev,
        state: "ACTIVE",
        stateNumber: RoomState.ACTIVE,
        currentKing: event.king,
        currentBid: formatUSDC(event.bid),
        totalPot: formatUSDC(event.totalPot || prev.totalPot), // Add this
        expiryTime: Number(event.expiryTime) * 1000,
      }));
    }

    if (event.type === "KING_DETHRONED") {
      // totalPot update comes from backend already
      setLocalRoom((prev) => ({
        ...prev,
        totalPot: formatUSDC(event.totalPot || prev.totalPot),
      }));
    }

    if (event.type === "ROOM_FINALIZED") {
      setLocalRoom((prev) => ({
        ...prev,
        state: "FINALIZED",
        stateNumber: RoomState.FINALIZED,
        winner: event.winner,
        payout: event.payout,
      }));
    }

    if (event.type === "ROOM_CANCELLED") {
      setLocalRoom((prev) => ({
        ...prev,
        state: "CANCELLED",
        stateNumber: RoomState.CANCELLED,
      }));
    }
  });

  useEffect(() => {
    if (bidHash && !isBidding) {
      setShowBidInput(false);
      setBidAmount("");
      setTimeout(() => onRefresh?.(), 2000);
    }
  }, [bidHash, isBidding, onRefresh]);

  useEffect(() => {
    if (cancelHash && !isCancelling) {
      setTimeout(() => onRefresh?.(), 2000);
    }
  }, [cancelHash, isCancelling, onRefresh]);

  useEffect(() => {
    if (localRoom.state === "CREATED") {
      setTimeRemaining("Not started");
      setSecondsLeft(0);
    } else if (
      localRoom.state === "FINALIZED" ||
      localRoom.state === "CANCELLED"
    ) {
      setTimeRemaining("Ended");
      setSecondsLeft(0);
    } else if (timeRemainingContract !== undefined) {
      const seconds = Number(timeRemainingContract);
      setSecondsLeft(seconds);
      setTimeRemaining(formatTimeRemaining(seconds));
    }
  }, [timeRemainingContract, localRoom.state]);

  const getRoomTypeColor = () => {
    switch (localRoom.roomType) {
      case "casual":
        return isDark ? "text-blue-400" : "text-blue-600";
      case "degen":
        return isDark ? "text-purple-400" : "text-purple-700";
      case "high_roller":
        return isDark ? "text-red-400" : "text-red-700";
    }
  };

  const getRoomTypeBorder = () => {
    switch (localRoom.roomType) {
      case "casual":
        return isDark ? "border-blue-600" : "border-blue-400";
      case "degen":
        return isDark ? "border-purple-600" : "border-purple-400";
      case "high_roller":
        return isDark ? "border-red-600" : "border-red-400";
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

  const handlePlaceBid = () => {
    if (!bidAmount || !address) return;
    const amount = parseUSDC(bidAmount);
    placeBid({
      address: CONTRACT_ADDRESS,
      abi: POT_GAME_ABI,
      functionName: "placeBid",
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

  const gameEnded = secondsLeft === 0 && localRoom.state === "ACTIVE";
  const timeSinceExpiry = localRoom.expiryTime
    ? Math.floor((Date.now() - localRoom.expiryTime) / 1000)
    : 0;
  const isInGracePeriod = timeSinceExpiry < FINALIZE_GRACE_PERIOD;

  const canFinalizeAsWinner = gameEnded && isWinner && isInGracePeriod;
  const canFinalizeAsAnyone = gameEnded && !isInGracePeriod;
  const canPlaceBid =
    (localRoom.state === "CREATED" || localRoom.state === "ACTIVE") &&
    !gameEnded &&
    !isCreator;
  const canCancel = localRoom.state === "CREATED" && isCreator;

  const bidAmountBigInt = bidAmount ? parseUSDC(bidAmount) : BigInt(0);
  const hasAllowance = allowance && allowance >= bidAmountBigInt;

  // Calculate 48-hour hard deadline
  const MAX_ROOM_DURATION = 48 * 60 * 60; // 48 hours in seconds
  const roomDeadline = localRoom.startTime
    ? localRoom.startTime + MAX_ROOM_DURATION * 1000 // Convert to ms
    : null;

  const timeUntilDeadline = roomDeadline
    ? Math.max(0, Math.floor((roomDeadline - Date.now()) / 1000))
    : 0;

  const formatDeadline = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m remaining`;
  };

  const deadlineFormatted =
    roomDeadline && localRoom.state === "ACTIVE"
      ? formatDeadline(timeUntilDeadline)
      : null;

  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-xl border-2 ${getRoomTypeBorder()} p-6 space-y-4 hover:shadow-lg transition-all`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className={`text-lg font-bold uppercase ${getRoomTypeColor()}`}>
            {localRoom.roomTypeName}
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
              timeRemaining === "Expired" || timeRemaining === "Ended"
                ? "text-red-500"
                : secondsLeft < 60
                ? "text-orange-500 animate-pulse"
                : isDark
                ? "text-green-400"
                : "text-green-600"
            }`}
          />
          <span
            className={`text-sm font-mono font-semibold ${
              timeRemaining === "Expired" || timeRemaining === "Ended"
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


        <div
          className={`text-xs ${
            isDark ? "text-gray-400" : "text-gray-600"
          } -mt-2`}
        >
          Room hard deadline:<label className="font-bold text-sm pl-4 align-center justify-center text-red-700">

            {deadlineFormatted}
            </label> 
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

      {showBidInput && canPlaceBid && (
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
              onClick={handlePlaceBid}
              disabled={!hasAllowance || isBidding || !bidAmount}
              className={`flex-1 py-2 rounded-lg font-semibold border-2 transition-all disabled:opacity-50 ${
                isDark
                  ? "bg-red-900/20 border-red-600 text-red-400"
                  : "bg-red-50 border-red-500 text-red-700"
              }`}
            >
              {isBidding ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                "Confirm"
              )}
            </button>
          </div>
        </div>
      )}

      {!isFinalized &&
        localRoom.state !== "FINALIZED" &&
        localRoom.state !== "CANCELLED" &&
        !showBidInput && (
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

            {canPlaceBid && (
              <button
                onClick={() => setShowBidInput(true)}
                disabled={!isConnected}
                className={`w-full py-3 rounded-lg font-semibold border-2 transition-all disabled:opacity-50 ${
                  isDark
                    ? "bg-red-900/20 border-red-600 text-red-400 hover:bg-red-900/40"
                    : "bg-red-50 border-red-500 text-red-700 hover:bg-red-100"
                }`}
              >
                {localRoom.state === "CREATED" ? "Start Game" : "Place Bid"}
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
                ) : !isInGracePeriod ? (
                  "Finalize & Earn Reward"
                ) : (
                  "Finalize & Claim"
                )}
              </button>
            )}
          </>
        )}

      {(isFinalized ||
        localRoom.state === "FINALIZED" ||
        localRoom.state === "CANCELLED") && (
        <div
          className={`w-full py-3 rounded-lg font-semibold text-center border-2 ${
            isDark
              ? "border-gray-700 bg-gray-800 text-gray-400"
              : "border-gray-300 bg-gray-100 text-gray-600"
          }`}
        >
          {localRoom.state === "CANCELLED" ? "Cancelled" : "Finalized"}
        </div>
      )}
    </div>
  );
}
export default memo(RoomCard);
