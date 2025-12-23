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
    name: 'CASUAL_MAX_BID',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'DEGEN_MAX_BID',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'FINALIZER_REWARD_BPS',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'FINALIZE_GRACE_PERIOD',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'HIGH_ROLLER_MAX_BID',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'MIN_CANCEL_AGE',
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
    name: 'getMinNextBid',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getPendingWithdrawal',
    inputs: [{ name: 'user', type: 'address', internalType: 'address' }],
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
          { name: 'roomType', type: 'uint8', internalType: 'uint8' },
          { name: 'creator', type: 'address', internalType: 'address' },
          { name: 'currentKing', type: 'address', internalType: 'address' },
          { name: 'token', type: 'address', internalType: 'address' },
          { name: 'currentBid', type: 'uint256', internalType: 'uint256' },
          { name: 'expiryTime', type: 'uint256', internalType: 'uint256' },
          { name: 'totalPot', type: 'uint256', internalType: 'uint256' },
          { name: 'createdTimestamp', type: 'uint256', internalType: 'uint256' },
          { name: 'startTime', type: 'uint256', internalType: 'uint256' },
          { name: 'state', type: 'uint8', internalType: 'enum PotGame.RoomState' }
        ]
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getRoomConfig',
    inputs: [{ name: 'roomType', type: 'uint8', internalType: 'uint8' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        internalType: 'struct PotGame.RoomConfig',
        components: [
          { name: 'seedAmount', type: 'uint256', internalType: 'uint256' },
          { name: 'stepBps', type: 'uint256', internalType: 'uint256' },
          { name: 'refundBps', type: 'uint256', internalType: 'uint256' },
          { name: 'protocolRakeBps', type: 'uint256', internalType: 'uint256' },
          { name: 'creatorRakeBps', type: 'uint256', internalType: 'uint256' },
          { name: 'creatorMaxReward', type: 'uint256', internalType: 'uint256' },
          { name: 'timerDuration', type: 'uint256', internalType: 'uint256' },
          { name: 'maxBid', type: 'uint256', internalType: 'uint256' }
        ]
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getRoomState',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [{ name: '', type: 'uint8', internalType: 'enum PotGame.RoomState' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getTimeRemaining',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'isValidRoom',
    inputs: [{ name: 'roomId', type: 'uint256', internalType: 'uint256' }],
    outputs: [{ name: '', type: 'bool', internalType: 'bool' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'pendingWithdrawals',
    inputs: [{ name: '', type: 'address', internalType: 'address' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'placeBid',
    inputs: [
      { name: 'roomId', type: 'uint256', internalType: 'uint256' },
      { name: 'amount', type: 'uint256', internalType: 'uint256' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'roomCounter',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'roomCreationFee',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'withdraw',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'event',
    name: 'KingDethroned',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'oldKing', type: 'address', indexed: true, internalType: 'address' },
      { name: 'newKing', type: 'address', indexed: true, internalType: 'address' },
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
      { name: 'expiryTime', type: 'uint256', indexed: false, internalType: 'uint256' }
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
      { name: 'roomType', type: 'uint8', indexed: true, internalType: 'uint8' },
      { name: 'creationFee', type: 'uint256', indexed: false, internalType: 'uint256' }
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
      { name: 'finalizer', type: 'address', indexed: true, internalType: 'address' },
      { name: 'finalizerReward', type: 'uint256', indexed: false, internalType: 'uint256' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'RoomStarted',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'firstPlayer', type: 'address', indexed: true, internalType: 'address' },
      { name: 'expiryTime', type: 'uint256', indexed: false, internalType: 'uint256' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'WithdrawalClaimed',
    inputs: [
      { name: 'user', type: 'address', indexed: true, internalType: 'address' },
      { name: 'amount', type: 'uint256', indexed: false, internalType: 'uint256' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'WithdrawalQueued',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true, internalType: 'uint256' },
      { name: 'user', type: 'address', indexed: true, internalType: 'address' },
      { name: 'amount', type: 'uint256', indexed: false, internalType: 'uint256' }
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
  },
  {
    type: 'function',
    name: 'symbol',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'name',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view'
  }
] as const;