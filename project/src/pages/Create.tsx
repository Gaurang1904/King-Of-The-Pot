import { useState } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { RoomType, ROOM_TYPE_TO_ID } from '../types';
import { CONTRACT_ADDRESS, USDC_ADDRESS } from '../config/wagmi';
import { POT_GAME_ABI, ERC20_ABI } from '../config/abis';
import { parseUSDC } from '../config/utils';

interface CreateProps {
  onNavigate: (page: string) => void;
}

const ROOM_CONFIGS = {
  casual: {
    label: 'Casual',
    description: 'Low stakes, perfect for beginners',
    seedAmount: '10',
    stepPercentage: 15,
    timerBlocks: 150,
    color: 'border-yellow-600',
  },
  degen: {
    label: 'Degen',
    description: 'Medium stakes, faster pace',
    seedAmount: '20',
    stepPercentage: 20,
    timerBlocks: 90,
    color: 'border-red-600',
  },
  high_roller: {
    label: 'High Roller',
    description: 'High stakes, winner takes all',
    seedAmount: '100',
    stepPercentage: 15,
    timerBlocks: 150,
    color: 'border-green-600',
  },
};

export default function Create({ onNavigate }: CreateProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { address, isConnected } = useAccount();
  const [selectedType, setSelectedType] = useState<RoomType>('casual');
  const [step, setStep] = useState<'approve' | 'create'>('approve');
  const [success, setSuccess] = useState(false);

  const config = ROOM_CONFIGS[selectedType];
  const seedAmount = parseUSDC(config.seedAmount);

  // Check current allowance
  const { data: allowance } = useReadContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address ? [address, CONTRACT_ADDRESS] : undefined,
  });

  // Approve USDC
  const { writeContract: approve, data: approveHash } = useWriteContract();
  const { isLoading: isApproving } = useWaitForTransactionReceipt({
    hash: approveHash,
  });

  // Create Room
  const { writeContract: createRoom, data: createHash } = useWriteContract();
  const { isLoading: isCreating } = useWaitForTransactionReceipt({
    hash: createHash,
  });

  const handleApprove = async () => {
    if (!address) return;
    
    approve({
      address: USDC_ADDRESS,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [CONTRACT_ADDRESS, seedAmount],
    });
  };

  const handleCreate = async () => {
    if (!address) return;

    const hasAllowance = allowance && allowance >= seedAmount;
    
    if (!hasAllowance) {
      setStep('approve');
      return;
    }

    createRoom({
      address: CONTRACT_ADDRESS,
      abi: POT_GAME_ABI,
      functionName: 'createRoom',
      args: [ROOM_TYPE_TO_ID[selectedType]],
    });
  };

  // Success handling
  if (createHash && !isCreating && !success) {
    setSuccess(true);
    setTimeout(() => onNavigate('explore'), 2000);
  }

  // Check if approved
  const isApproved = allowance && allowance >= seedAmount;

  return (
    <div className={`min-h-[calc(100vh-4rem)] ${isDark ? 'bg-black' : 'bg-white'} py-12 px-4`}>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-black'}`}>Create Room</h1>
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Set up a new game and become the first king</p>
        </div>

        {success ? (
          <div className={`rounded-xl border-2 p-12 text-center space-y-4 ${isDark ? 'bg-green-900/20 border-green-600' : 'bg-green-50 border-green-500'}`}>
            <CheckCircle2 className={`w-16 h-16 mx-auto ${isDark ? 'text-green-400' : 'text-green-600'}`} />
            <h2 className={`text-2xl font-bold ${isDark ? 'text-green-400' : 'text-green-700'}`}>Room Created!</h2>
            <p className={isDark ? 'text-green-300' : 'text-green-600'}>Redirecting to explore...</p>
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <label className={`block font-semibold mb-4 text-lg ${isDark ? 'text-white' : 'text-black'}`}>
                Select Room Type
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(Object.keys(ROOM_CONFIGS) as RoomType[]).map((type) => {
                  const roomConfig = ROOM_CONFIGS[type];
                  return (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        selectedType === type
                          ? `${roomConfig.color} ${isDark ? 'bg-gray-900' : 'bg-gray-50'} shadow-lg`
                          : isDark ? 'border-gray-700 bg-gray-900 hover:border-gray-600' : 'border-gray-300 bg-gray-50 hover:border-gray-400'
                      }`}
                    >
                      <h3 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-black'}`}>
                        {roomConfig.label}
                      </h3>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{roomConfig.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`rounded-xl border-2 p-6 space-y-4 ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-300'}`}>
              <h3 className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-black'}`}>Room Parameters</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Seed Amount</p>
                  <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>{config.seedAmount} USDC</p>
                </div>

                <div className="space-y-1">
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Step Percentage</p>
                  <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>{config.stepPercentage}%</p>
                </div>

                <div className="space-y-1">
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Timer (Blocks)</p>
                  <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                    {config.timerBlocks}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>~Duration</p>
                  <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                    {Math.floor((config.timerBlocks * 2) / 60)}min
                  </p>
                </div>
              </div>

              <div className={`pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-300'}`}>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Each bid must be at least {config.stepPercentage}% higher than the current pot.
                  The timer resets to {config.timerBlocks} blocks with each new bid.
                </p>
              </div>
            </div>

            {!isApproved && (
              <button
                onClick={handleApprove}
                disabled={isApproving || !isConnected}
                className={`w-full py-4 rounded-lg text-lg font-semibold border-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${
                  isDark
                    ? 'bg-yellow-900/20 border-yellow-600 text-yellow-400 hover:bg-yellow-900/40'
                    : 'bg-yellow-50 border-yellow-500 text-yellow-700 hover:bg-yellow-100'
                }`}
              >
                {isApproving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Approving USDC...</span>
                  </>
                ) : (
                  <span>Step 1: Approve USDC</span>
                )}
              </button>
            )}

            <button
              onClick={handleCreate}
              disabled={!isApproved || isCreating || !isConnected}
              className={`w-full py-4 rounded-lg text-lg font-semibold border-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${
                isDark
                  ? 'bg-green-900/20 border-green-600 text-green-400 hover:bg-green-900/40'
                  : 'bg-green-50 border-green-500 text-green-700 hover:bg-green-100'
              }`}
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Creating Room...</span>
                </>
              ) : (
                <span>{isApproved ? 'Create Room' : 'Step 2: Create Room'}</span>
              )}
            </button>

            {!isConnected && (
              <p className={`text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Please connect your wallet to create a room
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}