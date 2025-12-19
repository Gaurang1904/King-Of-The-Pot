import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useTheme } from "../context/ThemeContext";
import { Crown, TrendingUp, Trophy, Target, Loader2, User } from "lucide-react";
import { api } from "../config/api";
import { formatUSDC } from "../config/utils";

export default function Profile() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { address, isConnected } = useAccount();
  const [tab, setTab] = useState<"creator" | "participant">("participant");
  const [creatorStats, setCreatorStats] = useState<any>(null);
  const [participantStats, setParticipantStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) return;

    const fetchStats = async () => {
      setLoading(true);
      try {
        const [creator, participant] = await Promise.all([
          api.getUserCreatorStats(address),
          api.getUserParticipantStats(address),
        ]);
        setCreatorStats(creator);
        setParticipantStats(participant);
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [address]);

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
            onClick={() => setTab("participant")}
            className={`px-6 py-2 rounded-lg font-medium border-2 transition-all ${
              tab === "participant"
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
        </div>

        {/* Participant Stats */}
        {tab === "participant" && participantStats && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <StatCard
                icon={<Target className="w-6 h-6" />}
                label="Rooms Played"
                value={participantStats.totalRoomsParticipated}
                isDark={isDark}
              />
              <StatCard
                icon={<Trophy className="w-6 h-6 text-green-500" />}
                label="Wins"
                value={participantStats.wins}
                isDark={isDark}
                color="green"
              />
              <StatCard
                icon={<Target className="w-6 h-6 text-red-500" />}
                label="Times Dethroned"
                value={participantStats.dethronements}
                isDark={isDark}
                color="red"
              />
              <StatCard
                icon={<TrendingUp className="w-6 h-6 text-blue-500" />}
                label="Currently In"
                value={participantStats.currentlyIn}
                isDark={isDark}
                color="blue"
              />
              <StatCard
                icon={<Crown className="w-6 h-6 text-yellow-500" />}
                label="Total Winnings"
                value={`${formatUSDC(participantStats.totalWinnings)} USDC`}
                isDark={isDark}
                color="yellow"
              />
            </div>

            {/* Win History */}
            {participantStats.winHistory.length > 0 && (
              <div>
                <h2
                  className={`text-2xl font-bold mb-4 ${
                    isDark ? "text-white" : "text-black"
                  }`}
                >
                  Win History
                </h2>
                <div className="space-y-3">
                  {participantStats.winHistory.map((room: any) => (
                    <RoomHistoryCard
                      key={room.id}
                      room={room}
                      type="win"
                      isDark={isDark}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Loss History */}
            {participantStats.lossHistory.length > 0 && (
              <div>
                <h2
                  className={`text-2xl font-bold mb-4 ${
                    isDark ? "text-white" : "text-black"
                  }`}
                >
                  Dethronement History
                </h2>
                <div className="space-y-3">
                  {participantStats.lossHistory.map((dethronement: any, index: number) => (
                    <DethronementCard
                      key={`${dethronement.room_id}-${index}`}
                      dethronement={dethronement}
                      isDark={isDark}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Active Rooms */}
            {participantStats.activeRooms.length > 0 && (
              <div>
                <h2
                  className={`text-2xl font-bold mb-4 ${
                    isDark ? "text-white" : "text-black"
                  }`}
                >
                  Currently Playing
                </h2>
                <div className="space-y-3">
                  {participantStats.activeRooms.map((room: any) => (
                    <RoomHistoryCard
                      key={room.id}
                      room={room}
                      type="active"
                      isDark={isDark}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Creator Stats */}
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
                label="Active"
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

            {/* Room History */}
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
      </div>
    </div>
  );
}

// Helper Components
function StatCard({ icon, label, value, isDark, color }: any) {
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

function RoomHistoryCard({ room, type, isDark }: any) {
  const isActive = type === "active";
  const isWin = type === "win";

  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-lg border-2 ${
        isDark ? "border-gray-700" : "border-gray-300"
      } p-4 flex justify-between items-center`}
    >
      <div>
        <p className={`font-bold ${isDark ? "text-white" : "text-black"}`}>
          Room #{room.id}
        </p>
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          {isActive
            ? "Currently Playing"
            : `Total Pot: ${formatUSDC(room.total_pot)} USDC`}
        </p>
      </div>
      {isWin && (
        <div className="text-right">
          <p className="text-green-500 font-bold">
            +{formatUSDC(room.payout)} USDC
          </p>
          <p
            className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Won
          </p>
        </div>
      )}
      {isActive && (
        <span
          className={`px-3 py-1 rounded-full text-sm font-semibold ${
            isDark
              ? "bg-blue-900/20 text-blue-400"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          Active
        </span>
      )}
    </div>
  );
}

function DethronementCard({ dethronement, isDark }: any) {
  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-lg border-2 ${
        isDark ? "border-gray-700" : "border-gray-300"
      } p-4 flex justify-between items-center`}
    >
      <div>
        <p className={`font-bold ${isDark ? "text-white" : "text-black"}`}>
          Room #{dethronement.room_id}
        </p>
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          {dethronement.finalized ? 'Finalized' : 'In Progress'}
        </p>
      </div>
      <div className="text-right">
        <p className="text-red-500 font-bold">
          -{formatUSDC(dethronement.loss)} USDC
        </p>
        <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Dethroned
        </p>
      </div>
    </div>
  );
}

function CreatorRoomCard({ room, isDark }: any) {
  return (
    <div
      className={`${
        isDark ? "bg-gray-900" : "bg-gray-50"
      } rounded-lg border-2 ${
        isDark ? "border-gray-700" : "border-gray-300"
      } p-4 flex justify-between items-center`}
    >
      <div>
        <p className={`font-bold ${isDark ? "text-white" : "text-black"}`}>
          Room #{room.id}
        </p>
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Total Pot: {formatUSDC(room.total_pot)} USDC
        </p>
      </div>
      <div className="text-right">
        <p className="text-yellow-500 font-bold">
          +{formatUSDC(room.rake_earned || "0")} USDC
        </p>
        <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Rake
        </p>
      </div>
    </div>
  );
}