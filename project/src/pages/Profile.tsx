import { useState, useEffect } from "react";
import {
  useAccount,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { useTheme } from "../context/ThemeContext";
import {
  Trophy,
  Target,
  Loader2,
  User,
  Wallet,
  Crown,
  TrendingUp,
} from "lucide-react";
import { api } from "../config/api";
import { formatUSDC } from "../config/utils";
import { CONTRACT_ADDRESS } from "../config/wagmi";
import { POT_GAME_ABI } from "../config/abis";
import { UserHistory, UserWin, UserLoss, UserWithdrawal, CreatorStats } from "../types";

export default function Profile() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { address, isConnected } = useAccount();
  const [tab, setTab] = useState<"player" | "creator" | "history">("player");
  const [userHistory, setUserHistory] = useState<UserHistory | null>(null);
  const [creatorStats, setCreatorStats] = useState<CreatorStats | null>(null);
  const [pendingWithdrawal, setPendingWithdrawal] = useState<string>("0");
  const [loading, setLoading] = useState(true);

  const { writeContract: withdraw, data: withdrawHash } = useWriteContract();
  const { isLoading: isWithdrawing } = useWaitForTransactionReceipt({
    hash: withdrawHash,
  });

  useEffect(() => {
    if (!address) return;

    const fetchStats = async () => {
      setLoading(true);
      try {
        const [history, creator, withdrawal] = await Promise.all([
          api.getUserHistory(address),
          api.getUserCreatorStats(address),
          api.getPendingWithdrawal(address),
        ]);
        setUserHistory(history);
        setCreatorStats(creator);
        setPendingWithdrawal(withdrawal.pendingWithdrawal);
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [address]);

  useEffect(() => {
    if (withdrawHash && !isWithdrawing && address) {
      setTimeout(async () => {
        const withdrawal = await api.getPendingWithdrawal(address);
        setPendingWithdrawal(withdrawal.pendingWithdrawal);
      }, 2000);
    }
  }, [withdrawHash, isWithdrawing, address]);

  const handleWithdraw = () => {
    withdraw({
      address: CONTRACT_ADDRESS,
      abi: POT_GAME_ABI,
      functionName: "withdraw",
    });
  };

  if (!isConnected || !address) {
    return (
      <div
        className={`min-h-[calc(100vh-4rem)] ${
          isDark ? "bg-black" : "bg-white"
        } flex items-center justify-center px-4`}
      >
        <div className="text-center space-y-4">
          <User
            className={`w-16 h-16 mx-auto ${
              isDark ? "text-gray-500" : "text-gray-400"
            }`}
          />
          <h2
            className={`text-2xl font-bold ${
              isDark ? "text-white" : "text-black"
            }`}
          >
            Connect Wallet
          </h2>
          <p className={isDark ? "text-gray-400" : "text-gray-600"}>
            Please connect your wallet to view your profile
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div
        className={`min-h-[calc(100vh-4rem)] ${
          isDark ? "bg-black" : "bg-white"
        } py-12 px-4 flex items-center justify-center`}
      >
        <Loader2
          className={`w-8 h-8 animate-spin ${
            isDark ? "text-gray-500" : "text-gray-400"
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`min-h-[calc(100vh-4rem)] ${
        isDark ? "bg-black" : "bg-white"
      } py-12 px-4`}
    >
      <div className="max-w-6xl mx-auto">
        <h1
          className={`text-4xl font-bold mb-8 ${
            isDark ? "text-white" : "text-black"
          }`}
        >
          Your Profile
        </h1>

        {/* Tab Switcher */}
        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setTab("player")}
            className={`px-6 py-2 rounded-lg font-medium border-2 transition-all ${
              tab === "player"
                ? isDark
                  ? "bg-green-900/20 border-green-600 text-green-400"
                  : "bg-green-50 border-green-500 text-green-700"
                : isDark
                ? "bg-gray-900 border-gray-700 text-gray-400"
                : "bg-gray-100 border-gray-300 text-gray-600"
            }`}
          >
            Player Stats
          </button>
          <button
            onClick={() => setTab("creator")}
            className={`px-6 py-2 rounded-lg font-medium border-2 transition-all ${
              tab === "creator"
                ? isDark
                  ? "bg-yellow-900/20 border-yellow-600 text-yellow-400"
                  : "bg-yellow-50 border-yellow-500 text-yellow-700"
                : isDark
                ? "bg-gray-900 border-gray-700 text-gray-400"
                : "bg-gray-100 border-gray-300 text-gray-600"
            }`}
          >
            Creator Stats
          </button>
          <button
            onClick={() => setTab("history")}
            className={`px-6 py-2 rounded-lg font-medium border-2 transition-all ${
              tab === "history"
                ? isDark
                  ? "bg-blue-900/20 border-blue-600 text-blue-400"
                  : "bg-blue-50 border-blue-500 text-blue-700"
                : isDark
                ? "bg-gray-900 border-gray-700 text-gray-400"
                : "bg-gray-100 border-gray-300 text-gray-600"
            }`}
          >
            Full History
          </button>
        </div>

        {/* Player Stats Tab */}
        {tab === "player" && userHistory && (
          <div className="space-y-6">
            {/* Pending Withdrawal Card */}
            <div
              className={`${
                isDark ? "bg-gray-900" : "bg-gray-50"
              } rounded-xl border-2 ${
                isDark ? "border-yellow-600" : "border-yellow-400"
              } p-6`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Wallet
                    className={`w-8 h-8 ${
                      isDark ? "text-yellow-400" : "text-yellow-600"
                    }`}
                  />
                  <div>
                    <p
                      className={`text-sm ${
                        isDark ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      Pending Withdrawal
                    </p>
                    <p
                      className={`text-3xl font-bold ${
                        isDark ? "text-white" : "text-black"
                      }`}
                    >
                      {formatUSDC(pendingWithdrawal)} USDC
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleWithdraw}
                  disabled={pendingWithdrawal === "0" || isWithdrawing}
                  className={`px-6 py-3 rounded-lg font-semibold border-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    isDark
                      ? "bg-yellow-900/20 border-yellow-600 text-yellow-400 hover:bg-yellow-900/40"
                      : "bg-yellow-50 border-yellow-500 text-yellow-700 hover:bg-yellow-100"
                  }`}
                >
                  {isWithdrawing ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    "Withdraw"
                  )}
                </button>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard
                icon={<Trophy className="w-6 h-6 text-green-500" />}
                label="Total Wins"
                value={userHistory.totalWins}
                isDark={isDark}
                color="green"
              />
              <StatCard
                icon={<Target className="w-6 h-6 text-red-500" />}
                label="Times Dethroned"
                value={userHistory.totalLosses}
                isDark={isDark}
                color="red"
              />
              <StatCard
                icon={<Wallet className="w-6 h-6 text-blue-500" />}
                label="Total Withdrawals"
                value={userHistory.totalWithdrawals}
                isDark={isDark}
                color="blue"
              />
            </div>

            {/* Win History */}
            {userHistory.wins.length > 0 && (
              <div>
                <h2
                  className={`text-2xl font-bold mb-4 ${
                    isDark ? "text-white" : "text-black"
                  }`}
                >
                  Win History
                </h2>
                <div className="space-y-3">
                  {userHistory.wins.map((win, index) => (
                    <WinCard key={`win-${win.tx_hash}-${index}`} win={win} isDark={isDark} />
                  ))}
                </div>
              </div>
            )}

            {/* Loss History */}
            {userHistory.losses.length > 0 && (
              <div>
                <h2
                  className={`text-2xl font-bold mb-4 ${
                    isDark ? "text-white" : "text-black"
                  }`}
                >
                  Dethronement History
                </h2>
                <div className="space-y-3">
                  {userHistory.losses.map((loss, index) => (
                    <LossCard key={`loss-${loss.tx_hash}-${index}`} loss={loss} isDark={isDark} />
                  ))}
                </div>
              </div>
            )}

            {/* Withdrawal History */}
            {userHistory.withdrawals.length > 0 && (
              <div>
                <h2
                  className={`text-2xl font-bold mb-4 ${
                    isDark ? "text-white" : "text-black"
                  }`}
                >
                  Withdrawal History
                </h2>
                <div className="space-y-3">
                  {userHistory.withdrawals.map((withdrawal, index) => (
                    <WithdrawalCard
                      key={`withdrawal-${withdrawal.tx_hash}-${index}`}
                      withdrawal={withdrawal}
                      isDark={isDark}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Creator Stats Tab */}
        {tab === "creator" && creatorStats && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <StatCard
                icon={<Target className="w-6 h-6" />}
                label="Rooms Created"
                value={creatorStats.totalRoomsCreated}
                isDark={isDark}
              />
              <StatCard
                icon={<TrendingUp className="w-6 h-6 text-green-500" />}
                label="Active Rooms"
                value={creatorStats.activeRooms}
                isDark={isDark}
                color="green"
              />
              <StatCard
                icon={<Trophy className="w-6 h-6 text-blue-500" />}
                label="Finalized"
                value={creatorStats.finalizedRooms}
                isDark={isDark}
                color="blue"
              />
              <StatCard
                icon={<Crown className="w-6 h-6 text-yellow-500" />}
                label="Total Rake"
                value={`${formatUSDC(creatorStats.totalRakeEarned)} USDC`}
                isDark={isDark}
                color="yellow"
              />
            </div>

            {/* Created Rooms */}
            <div>
              <h2
                className={`text-2xl font-bold mb-4 ${
                  isDark ? "text-white" : "text-black"
                }`}
              >
                Created Rooms
              </h2>
              <div className="space-y-3">
                {creatorStats.rooms.map((room: any) => (
                  <CreatorRoomCard key={room.id} room={room} isDark={isDark} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Full History Tab */}
        {tab === "history" && userHistory && (
          <div className="space-y-6">
            <h2
              className={`text-2xl font-bold mb-4 ${
                isDark ? "text-white" : "text-black"
              }`}
            >
              Complete History
            </h2>
            
            {/* All events combined */}
            <div className="space-y-3">
              {[...userHistory.wins, ...userHistory.losses, ...userHistory.withdrawals]
                .sort((a, b) => new Date(b.block_time).getTime() - new Date(a.block_time).getTime())
                .map((event, index) => {
                  if ('winner' in event) {
                    return <WinCard key={`win-${index}`} win={event as UserWin} isDark={isDark} />;
                  } else if ('old_king' in event) {
                    return <LossCard key={`loss-${index}`} loss={event as UserLoss} isDark={isDark} />;
                  } else {
                    return <WithdrawalCard key={`withdrawal-${index}`} withdrawal={event as UserWithdrawal} isDark={isDark} />;
                  }
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper Components
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  isDark: boolean;
  color?: "green" | "blue" | "yellow" | "red";
}

function StatCard({ icon, label, value, isDark, color }: StatCardProps) {
  const colorClass =
    color === "green"
      ? "border-green-600"
      : color === "blue"
      ? "border-blue-600"
      : color === "yellow"
      ? "border-yellow-600"
      : color === "red"
      ? "border-red-600"
      : isDark
      ? "border-gray-700"
      : "border-gray-300";

  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-xl border-2 ${colorClass} p-6`}
    >
      <div className="flex items-center space-x-3 mb-2">
        {icon}
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          {label}
        </p>
      </div>
      <p
        className={`text-2xl font-bold ${isDark ? "text-white" : "text-black"}`}
      >
        {value}
      </p>
    </div>
  );
}

interface WinCardProps {
  win: UserWin;
  isDark: boolean;
}

function WinCard({ win, isDark }: WinCardProps) {
  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-lg border-2 ${
        isDark ? "border-green-700" : "border-green-300"
      } p-4 flex justify-between items-center`}
    >
      <div>
        <p className={`font-bold ${isDark ? "text-white" : "text-black"}`}>
          Room #{win.room_id}
        </p>
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          {new Date(win.block_time).toLocaleString()}
        </p>
      </div>
      <div className="text-right">
        <p className="text-green-500 font-bold">
          +{formatUSDC(win.payout)} USDC
        </p>
        <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Won
        </p>
      </div>
    </div>
  );
}

interface LossCardProps {
  loss: UserLoss;
  isDark: boolean;
}

function LossCard({ loss, isDark }: LossCardProps) {
  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-lg border-2 ${
        isDark ? "border-red-700" : "border-red-300"
      } p-4 flex justify-between items-center`}
    >
      <div>
        <p className={`font-bold ${isDark ? "text-white" : "text-black"}`}>
          Room #{loss.room_id}
        </p>
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          {new Date(loss.block_time).toLocaleString()}
        </p>
      </div>
      <div className="text-right">
        <p className="text-red-500 font-bold">
          -{formatUSDC(loss.loss)} USDC
        </p>
        <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Dethroned
        </p>
      </div>
    </div>
  );
}

interface WithdrawalCardProps {
  withdrawal: UserWithdrawal;
  isDark: boolean;
}

function WithdrawalCard({ withdrawal, isDark }: WithdrawalCardProps) {
  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-lg border-2 ${
        isDark ? "border-blue-700" : "border-blue-300"
      } p-4 flex justify-between items-center`}
    >
      <div>
        <p className={`font-bold ${isDark ? "text-white" : "text-black"}`}>
          Withdrawal
        </p>
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          {new Date(withdrawal.block_time).toLocaleString()}
        </p>
      </div>
      <div className="text-right">
        <p className="text-blue-500 font-bold">
          {formatUSDC(withdrawal.amount)} USDC
        </p>
        <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Claimed
        </p>
      </div>
    </div>
  );
}

interface CreatorRoomCardProps {
  room: any;
  isDark: boolean;
}

function CreatorRoomCard({ room, isDark }: CreatorRoomCardProps) {
  const getRoomTypeColor = (roomType: number) => {
    switch (roomType) {
      case 0: return isDark ? "text-blue-400" : "text-blue-600";
      case 1: return isDark ? "text-purple-400" : "text-purple-600";
      case 2: return isDark ? "text-red-400" : "text-red-600";
      default: return isDark ? "text-gray-400" : "text-gray-600";
    }
  };

  const getRoomTypeName = (roomType: number) => {
    switch (roomType) {
      case 0: return "Casual";
      case 1: return "Degen";
      case 2: return "High Roller";
      default: return "Unknown";
    }
  };

  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-lg border-2 ${
        isDark ? "border-gray-700" : "border-gray-300"
      } p-4`}
    >
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2">
            <p className={`font-bold ${isDark ? "text-white" : "text-black"}`}>
              Room #{room.id}
            </p>
            <span className={`text-sm font-semibold ${getRoomTypeColor(room.roomType)}`}>
              {getRoomTypeName(room.roomType)}
            </span>
          </div>
          <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            Total Pot: {formatUSDC(room.totalPot)} USDC
          </p>
          <p className={`text-xs ${isDark ? "text-gray-500" : "text-gray-500"}`}>
            {room.state}
          </p>
        </div>
        <div className="text-right">
          <p className="text-yellow-500 font-bold">
            +{formatUSDC(room.rake_earned)} USDC
          </p>
          <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            Rake Earned
          </p>
        </div>
      </div>
    </div>
  );
}