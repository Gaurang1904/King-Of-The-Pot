import { Crown, User, Moon, Sun, LogOut } from 'lucide-react'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { useTheme } from '../context/ThemeContext'
import { formatAddress } from '../config/utils'

// ✅ PAGE TYPE (must match App.tsx)
type Page = 'landing' | 'explore' | 'create' | 'profile'

interface NavbarProps {
  currentPage: Page
  onNavigate: (page: Page) => void
}

export default function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const { address, isConnected } = useAccount()
  const { connect, connectors } = useConnect()
  const { disconnect } = useDisconnect()

  const handleConnect = () => {
    const connector = connectors[0]
    if (connector) {
      connect({ connector })
    }
  }

  return (
    <nav
      className={`${
        isDark ? 'bg-black border-red-600' : 'bg-white border-red-400'
      } border-b-2 shadow-lg`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <button
            onClick={() => onNavigate('landing')}
            className={`flex items-center space-x-2 transition-colors ${
              isDark
                ? 'text-white hover:text-yellow-400'
                : 'text-black hover:text-yellow-600'
            }`}
          >
            <Crown className="w-6 h-6 text-yellow-500 fill-yellow-500" />
            <span className="text-xl font-bold">King of the Pot</span>
          </button>

          <div className="flex items-center space-x-8">
            <button
              onClick={() => onNavigate('explore')}
              className={`text-sm font-medium transition-colors ${
                currentPage === 'explore'
                  ? isDark
                    ? 'text-white'
                    : 'text-black'
                  : isDark
                  ? 'text-gray-400 hover:text-white'
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Explore Rooms
            </button>

            <button
              onClick={() => onNavigate('create')}
              className={`text-sm font-medium transition-colors ${
                currentPage === 'create'
                  ? isDark
                    ? 'text-white'
                    : 'text-black'
                  : isDark
                  ? 'text-gray-400 hover:text-white'
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Create Room
            </button>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg border-2 transition-all ${
                isDark
                  ? 'bg-gray-900 border-gray-700 text-yellow-400 hover:border-yellow-400'
                  : 'bg-gray-100 border-gray-300 text-gray-700 hover:border-gray-500'
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {isConnected && address ? (
              <>
                <button
                  onClick={() => onNavigate('profile')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 font-medium transition-all ${
                    isDark
                      ? 'bg-green-900/20 border-green-600 text-green-400 hover:bg-green-900/40'
                      : 'bg-green-50 border-green-500 text-green-700 hover:bg-green-100'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span className="text-sm">
                    {formatAddress(address)}
                  </span>
                </button>

                <button
                  onClick={() => disconnect()}
                  className={`p-2 rounded-lg border-2 transition-all ${
                    isDark
                      ? 'bg-red-900/20 border-red-600 text-red-400 hover:bg-red-900/40'
                      : 'bg-red-50 border-red-500 text-red-700 hover:bg-red-100'
                  }`}
                  title="Disconnect"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={handleConnect}
                className={`px-6 py-2 rounded-lg border-2 font-medium transition-all ${
                  isDark
                    ? 'bg-red-900/20 border-red-600 text-red-400 hover:bg-red-900/40 hover:shadow-[0_0_20px_rgba(220,38,38,0.4)]'
                    : 'bg-red-50 border-red-500 text-red-700 hover:bg-red-100 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]'
                }`}
              >
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
