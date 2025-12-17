export const POT_GAME_ABI = [
  {
    type: 'function',
    name: 'createRoom',
    inputs: [{ name: 'roomType', type: 'uint8' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'cancelRoom',
    inputs: [{ name: 'roomId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'overtake',
    inputs: [
      { name: 'roomId', type: 'uint256' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'finalize',
    inputs: [{ name: 'roomId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'getRoom',
    inputs: [{ name: 'roomId', type: 'uint256' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'id', type: 'uint256' },
          { name: 'roomType', type: 'uint8' },
          { name: 'token', type: 'address' },
          { name: 'creator', type: 'address' },
          { name: 'currentKing', type: 'address' },
          { name: 'currentBid', type: 'uint256' },
          { name: 'expiryBlock', type: 'uint256' },
          { name: 'totalPot', type: 'uint256' },
          { name: 'finalized', type: 'bool' },
          { name: 'started', type: 'bool' },
          { name: 'createdBlock', type: 'uint256' },
        ],
      },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getMinNextBid',
    inputs: [{ name: 'roomId', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'canFinalize',
    inputs: [
      { name: 'roomId', type: 'uint256' },
      { name: 'caller', type: 'address' },
    ],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getBlocksRemaining',
    inputs: [{ name: 'roomId', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'roomConfigs',
    inputs: [{ name: '', type: 'uint8' }],
    outputs: [
      { name: 'seedAmount', type: 'uint256' },
      { name: 'stepBps', type: 'uint256' },
      { name: 'refundBps', type: 'uint256' },
      { name: 'rakeBps', type: 'uint256' },
      { name: 'timerBlocks', type: 'uint256' },
    ],
    stateMutability: 'view',
  },
  {
    type: 'event',
    name: 'RoomCreated',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true },
      { name: 'creator', type: 'address', indexed: true },
      { name: 'roomType', type: 'uint8', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'RoomStarted',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true },
      { name: 'firstPlayer', type: 'address', indexed: true },
      { name: 'expiryBlock', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'NewKing',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true },
      { name: 'king', type: 'address', indexed: true },
      { name: 'bid', type: 'uint256', indexed: false },
      { name: 'expiryBlock', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'RoomFinalized',
    inputs: [
      { name: 'roomId', type: 'uint256', indexed: true },
      { name: 'winner', type: 'address', indexed: true },
      { name: 'payout', type: 'uint256', indexed: false },
      { name: 'finalizer', type: 'address', indexed: false },
      { name: 'reward', type: 'uint256', indexed: false },
    ],
  },
] as const;

export const ERC20_ABI = [
  {
    type: 'function',
    name: 'approve',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'allowance',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'balanceOf',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'decimals',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
  },
] as const;