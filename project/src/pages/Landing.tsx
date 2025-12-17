import { Crown, Zap, Trophy } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface LandingProps {
  onNavigate: (page: string) => void;
}

export default function Landing({ onNavigate }: LandingProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className={`min-h-[calc(100vh-4rem)] ${isDark ? 'bg-black' : 'bg-white'} flex flex-col items-center justify-center px-4`}>
      <div className="max-w-4xl mx-auto text-center space-y-12">
        <div className="space-y-6">
          <div className="flex justify-center">
            <div className={`p-4 rounded-2xl border-4 ${isDark ? 'border-red-600 bg-gray-900' : 'border-red-400 bg-gray-50'}`}>
              <Crown className="w-20 h-20 text-yellow-500 fill-yellow-500" />
            </div>
          </div>

          <h1 className={`text-6xl md:text-7xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-black'}`}>
            King of the Pot
          </h1>

          <p className={`text-2xl font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Outbid. Overtake. Hold the crown.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => onNavigate('explore')}
            className={`px-8 py-4 rounded-lg text-lg font-semibold border-2 transition-all ${
              isDark
                ? 'bg-red-900/20 border-red-600 text-red-400 hover:bg-red-900/40 hover:shadow-[0_0_20px_rgba(220,38,38,0.4)]'
                : 'bg-red-50 border-red-500 text-red-700 hover:bg-red-100 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]'
            }`}
          >
            Explore Rooms
          </button>

          <button
            onClick={() => onNavigate('create')}
            className={`px-8 py-4 rounded-lg text-lg font-semibold border-2 transition-all ${
              isDark
                ? 'bg-green-900/20 border-green-600 text-green-400 hover:bg-green-900/40 hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]'
                : 'bg-green-50 border-green-500 text-green-700 hover:bg-green-100 hover:shadow-[0_0_20px_rgba(34,197,94,0.3)]'
            }`}
          >
            Create Room
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          <div className={`p-6 rounded-xl border-2 ${isDark ? 'border-red-600 bg-gray-900' : 'border-red-400 bg-gray-50'}`}>
            <Zap className="w-8 h-8 text-yellow-500 mb-3" />
            <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-black'}`}>Fast-Paced</h3>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Real-time bidding with countdown timers</p>
          </div>

          <div className={`p-6 rounded-xl border-2 ${isDark ? 'border-green-600 bg-gray-900' : 'border-green-400 bg-gray-50'}`}>
            <Trophy className="w-8 h-8 text-yellow-500 mb-3" />
            <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-black'}`}>High Stakes</h3>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Winner takes the entire pot</p>
          </div>

          <div className={`p-6 rounded-xl border-2 ${isDark ? 'border-yellow-600 bg-gray-900' : 'border-yellow-400 bg-gray-50'}`}>
            <Crown className="w-8 h-8 text-yellow-500 mb-3 fill-yellow-500" />
            <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-black'}`}>Be the King</h3>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Hold your position until time runs out</p>
          </div>
        </div>
      </div>
    </div>
  );
}
