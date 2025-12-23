import { useEffect, useState, useCallback } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { UIRoom, ID_TO_ROOM_TYPE } from "../types";
import { api } from "../config/api";
import { formatUSDC } from "../config/utils";
import RoomCard from "../components/RoomCard";

export default function Explore() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [rooms, setRooms] = useState<UIRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"active" | "finalized">("active");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);

      const data =
        filter === "active"
          ? await api.getActiveRooms()
          : await api.getFinalizedRooms();

      const uiRooms: UIRoom[] = data.map((room: any) => ({
        id: room.roomId,
        roomType: ID_TO_ROOM_TYPE[room.roomType],
        roomTypeName: ID_TO_ROOM_TYPE[room.roomType],
        creator: room.creator,
        currentKing: room.currentKing || null,
        currentBid: formatUSDC(room.currentBid || "0"),
        totalPot: formatUSDC(room.totalPot || "0"),
        state: room.state,
        stateNumber: room.roomType,
        expiryTime: room.expiryTime || null,
        startTime: room.startTime || null,
        timeRemaining: 0,
        createdAt: room.createdAt,
        winner: room.winner,
        payout: room.payout,
      }));

      setRooms(uiRooms);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [filter, refreshKey]);

  const handleRefresh = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <div
      className={`min-h-[calc(100vh-4rem)] ${
        isDark ? "bg-black" : "bg-white"
      } py-12 px-4`}
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1
            className={`text-4xl font-bold mb-2 ${
              isDark ? "text-white" : "text-black"
            }`}
          >
            Explore Rooms
          </h1>
          <p className={`${isDark ? "text-gray-400" : "text-gray-600"}`}>
            Find a room and claim the crown
          </p>
        </div>

        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setFilter("active")}
            className={`px-6 py-2 rounded-lg font-medium border-2 transition-all ${
              filter === "active"
                ? isDark
                  ? "bg-green-900/20 border-green-600 text-green-400"
                  : "bg-green-50 border-green-500 text-green-700"
                : isDark
                ? "bg-gray-900 border-gray-700 text-gray-400 hover:text-gray-200"
                : "bg-gray-100 border-gray-300 text-gray-600 hover:text-gray-800"
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter("finalized")}
            className={`px-6 py-2 rounded-lg font-medium border-2 transition-all ${
              filter === "finalized"
                ? isDark
                  ? "bg-red-900/20 border-red-600 text-red-400"
                  : "bg-red-50 border-red-500 text-red-700"
                : isDark
                ? "bg-gray-900 border-gray-700 text-gray-400 hover:text-gray-200"
                : "bg-gray-100 border-gray-300 text-gray-600 hover:text-gray-800"
            }`}
          >
            Finalized
          </button>
        </div>

        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader2
              className={`w-8 h-8 animate-spin ${
                isDark ? "text-gray-500" : "text-gray-400"
              }`}
            />
          </div>
        )}

        {error && (
          <div
            className={`border-2 rounded-lg p-4 flex items-center space-x-3 ${
              isDark
                ? "bg-red-900/20 border-red-600"
                : "bg-red-50 border-red-500"
            }`}
          >
            <AlertCircle
              className={`w-5 h-5 ${isDark ? "text-red-400" : "text-red-700"}`}
            />
            <span className={isDark ? "text-red-400" : "text-red-700"}>
              {error}
            </span>
          </div>
        )}

        {!loading && !error && rooms.length === 0 && (
          <div className="text-center py-20">
            <p
              className={`text-lg ${
                isDark ? "text-gray-400" : "text-gray-600"
              }`}
            >
              No {filter} rooms found.{" "}
              {filter === "active" && "Create one to get started!"}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              isFinalized={filter === "finalized"}
              onRefresh={handleRefresh}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
