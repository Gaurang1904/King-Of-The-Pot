import { User } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useTheme } from '../context/ThemeContext';
import { formatAddress } from '../config/utils';

export default function Profile() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { address, isConnected } = useAccount();

  if (!isConnected || !address) {
    return (
      <div className={`min-h-[calc(100vh-4rem)] ${isDark ? 'bg-black' : 'bg-white'} flex items-center justify-center px-4`}>
        <div className="text-center space-y-4">
          <User className={`w-16 h-16 mx-auto ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>Connect Wallet</h2>
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Please connect your wallet to view your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-[calc(100vh-4rem)] ${isDark ? 'bg-black' : 'bg-white'} py-12 px-4`}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div className={`rounded-xl border-2 p-8 ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-300'}`}>
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}>
                <User className={`w-8 h-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                  Player Profile
                </h1>
                <p className={`font-mono ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {formatAddress(address)}
                </p>
              </div>
            </div>
          </div>

          <div className={`rounded-lg border-2 p-6 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'}`}>
            <p className={`text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Game history and statistics are tracked on-chain. 
              <br />
              View your past games in the Explore section.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}