export const POT_GAME_ABI = [
  {
    type: 'constructor',
    inputs: [
      { name: '_protocolWallet', type: 'address', internalType: 'address' },
      { name: '_usdcToken', type: 'address', internalType: 'address' }
    ],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'BPS_DENOMINATOR',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'FALLBACK_BLOCKS',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'USDC',
    inputs: [],
    outputs: [{ name: '', type: 'address', internalType: 'address' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'canFinalize',
    inputs: [
      { name: 'roomId', type: 'uint256', internalType: 'uint256' },
      { name: 'caller', type: 'address', internalType: 'address' }
    ],
    outputs: [{ name: '', type: 'bool', internalType: 'bool' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'cancelRoom',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'createRoom',
    inputs: [{ name: 'roomType', type: 'uint8', internalType: 'uint8' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'finalize',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'getBlocksRemaining',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getMinNextBid',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getRoom',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        internalType: 'struct PotGame.Room',
        components: [
          { name: 'id', type: 'uint256', internalType: 'uint256' },
          { name: 'roomType', type: 'uint8', internalType: 'uint8' },
          { name: 'token', type: 'address', internalType: 'address' },
          { name: 'creator', type: 'address', internalType: 'address' },
          { name: 'currentKing', type: 'address', internalType: 'address' },
          { name: 'currentBid', type: 'uint256', internalType: 'uint256' },
          { name: 'expiryBlock', type: 'uint256', internalType: 'uint256' },
          { name: 'totalPot', type: 'uint256', internalType: 'uint256' },
          { name: 'finalized', type: 'bool', internalType: 'bool' },
          { name: 'started', type: 'bool', internalType: 'bool' },
          { name: 'createdBlock', type: 'uint256', internalType: 'uint256' }
        ]
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'overtake',
    inputs: [
      { name: 'roomId', type: 'uint256', internalType: 'uint256' },
      { name: 'amount', type: 'uint256', internalType: 'uint256' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'roomConfigs',
    inputs: [{ name: '', type: 'uint8', internalType: 'uint8' }],
    outputs: [
      { name: 'seedAmount', type: 'uint256', internalType: 'uint256' },
      { name: 'stepBps', type: 'uint256', internalType: 'uint256' },
      { name: 'refundBps', type: 'uint256', internalType: 'uint256' },
      { name: 'rakeBps', type: 'uint256', internalType: 'uint256' },
      { name: 'timerBlocks', type: 'uint256', internalType: 'uint256' }
    ],
    stateMutability: 'view'
  },
  {
    type: 'event',
    name: 'KingDethroned',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'oldKing', type: 'address', indexed: true, internalType: 'address' },
      { name: 'refund', type: 'uint256', indexed: false, internalType: 'uint256' },
      { name: 'loss', type: 'uint256', indexed: false, internalType: 'uint256' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'NewKing',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'king', type: 'address', indexed: true, internalType: 'address' },
      { name: 'bid', type: 'uint256', indexed: false, internalType: 'uint256' },
      { name: 'expiryBlock', type: 'uint256', indexed: false, internalType: 'uint256' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'RoomCancelled',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'creator', type: 'address', indexed: true, internalType: 'address' },
      { name: 'refund', type: 'uint256', indexed: false, internalType: 'uint256' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'RoomCreated',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'creator', type: 'address', indexed: true, internalType: 'address' },
      { name: 'roomType', type: 'uint8', indexed: false, internalType: 'uint8' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'RoomFinalized',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'winner', type: 'address', indexed: true, internalType: 'address' },
      { name: 'payout', type: 'uint256', indexed: false, internalType: 'uint256' },
      { name: 'finalizer', type: 'address', indexed: false, internalType: 'address' },
      { name: 'reward', type: 'uint256', indexed: false, internalType: 'uint256' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'RoomStarted',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'firstPlayer', type: 'address', indexed: true, internalType: 'address' },
      { name: 'expiryBlock', type: 'uint256', indexed: false, internalType: 'uint256' }
    ],
    anonymous: false
  }
] as const;

export const ERC20_ABI = [
  {
    type: 'function',
    name: 'approve',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'allowance',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' }
    ],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'balanceOf',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'decimals',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view'
  }
] as const;