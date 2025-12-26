export const POT_GAME_ABI = [
  {
    type: "constructor",
    inputs: [
      {
        name: "_protocolWallet",
        type: "address",
        internalType: "address",
      },
      { name: "_usdcToken", type: "address", internalType: "address" },
    ],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "BPS_DENOMINATOR",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "FINALIZER_REWARD_BPS",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "FINALIZE_GRACE_PERIOD",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "MAX_ROOM_DURATION",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "MIN_CANCEL_AGE",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "USDC",
    inputs: [],
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "canFinalize",
    inputs: [
      { name: "roomId", type: "uint256", internalType: "uint256" },
      { name: "caller", type: "address", internalType: "address" },
    ],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "cancelRoom",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "createRoom",
    inputs: [{ name: "roomType", type: "uint8", internalType: "uint8" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "finalize",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "getMinNextBid",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getPendingWithdrawal",
    inputs: [{ name: "user", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getRoom",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        internalType: "struct PotGame.Room",
        components: [
          { name: "roomType", type: "uint8", internalType: "uint8" },
          { name: "creator", type: "address", internalType: "address" },
          {
            name: "currentKing",
            type: "address",
            internalType: "address",
          },
          { name: "token", type: "address", internalType: "address" },
          {
            name: "currentBid",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "expiryTime",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "totalPot",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "createdTimestamp",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "startTime",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "state",
            type: "uint8",
            internalType: "enum PotGame.RoomState",
          },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getRoomConfig",
    inputs: [{ name: "roomType", type: "uint8", internalType: "uint8" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        internalType: "struct PotGame.RoomConfig",
        components: [
          {
            name: "seedAmount",
            type: "uint256",
            internalType: "uint256",
          },
          { name: "stepBps", type: "uint256", internalType: "uint256" },
          {
            name: "refundBps",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "protocolRakeBps",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "creatorRakeBps",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "creatorMaxReward",
            type: "uint256",
            internalType: "uint256",
          },
          {
            name: "timerDuration",
            type: "uint256",
            internalType: "uint256",
          },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getRoomState",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
    outputs: [
      {
        name: "",
        type: "uint8",
        internalType: "enum PotGame.RoomState",
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getTimeRemaining",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "isValidRoom",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "owner",
    inputs: [],
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "pause",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "paused",
    inputs: [],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "pendingWithdrawals",
    inputs: [{ name: "", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "placeBid",
    inputs: [
      { name: "roomId", type: "uint256", internalType: "uint256" },
      { name: "amount", type: "uint256", internalType: "uint256" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "protocolWallet",
    inputs: [],
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "renounceOwnership",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "roomConfigs",
    inputs: [{ name: "", type: "uint8", internalType: "uint8" }],
    outputs: [
      { name: "seedAmount", type: "uint256", internalType: "uint256" },
      { name: "stepBps", type: "uint256", internalType: "uint256" },
      { name: "refundBps", type: "uint256", internalType: "uint256" },
      {
        name: "protocolRakeBps",
        type: "uint256",
        internalType: "uint256",
      },
      {
        name: "creatorRakeBps",
        type: "uint256",
        internalType: "uint256",
      },
      {
        name: "creatorMaxReward",
        type: "uint256",
        internalType: "uint256",
      },
      {
        name: "timerDuration",
        type: "uint256",
        internalType: "uint256",
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "roomCounter",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "roomCreationFee",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "rooms",
    inputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    outputs: [
      { name: "roomType", type: "uint8", internalType: "uint8" },
      { name: "creator", type: "address", internalType: "address" },
      { name: "currentKing", type: "address", internalType: "address" },
      { name: "token", type: "address", internalType: "address" },
      { name: "currentBid", type: "uint256", internalType: "uint256" },
      { name: "expiryTime", type: "uint256", internalType: "uint256" },
      { name: "totalPot", type: "uint256", internalType: "uint256" },
      {
        name: "createdTimestamp",
        type: "uint256",
        internalType: "uint256",
      },
      { name: "startTime", type: "uint256", internalType: "uint256" },
      {
        name: "state",
        type: "uint8",
        internalType: "enum PotGame.RoomState",
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "setProtocolWallet",
    inputs: [{ name: "_wallet", type: "address", internalType: "address" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "setRoomCreationFee",
    inputs: [{ name: "_fee", type: "uint256", internalType: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "transferOwnership",
    inputs: [{ name: "newOwner", type: "address", internalType: "address" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "unpause",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "withdraw",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "event",
    name: "KingDethroned",
    inputs: [
      {
        name: "roomId",
        type: "uint256",
        indexed: true,
        internalType: "uint256",
      },
      {
        name: "oldKing",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "newKing",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "refund",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
      {
        name: "loss",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "NewKing",
    inputs: [
      {
        name: "roomId",
        type: "uint256",
        indexed: true,
        internalType: "uint256",
      },
      {
        name: "king",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "bid",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
      {
        name: "expiryTime",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "OwnershipTransferred",
    inputs: [
      {
        name: "previousOwner",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "newOwner",
        type: "address",
        indexed: true,
        internalType: "address",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "Paused",
    inputs: [
      {
        name: "account",
        type: "address",
        indexed: false,
        internalType: "address",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "RoomCancelled",
    inputs: [
      {
        name: "roomId",
        type: "uint256",
        indexed: true,
        internalType: "uint256",
      },
      {
        name: "creator",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "refund",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "RoomCreated",
    inputs: [
      {
        name: "roomId",
        type: "uint256",
        indexed: true,
        internalType: "uint256",
      },
      {
        name: "creator",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "roomType",
        type: "uint8",
        indexed: true,
        internalType: "uint8",
      },
      {
        name: "creationFee",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "RoomCreationFeeUpdated",
    inputs: [
      {
        name: "oldFee",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
      {
        name: "newFee",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "RoomFinalized",
    inputs: [
      {
        name: "roomId",
        type: "uint256",
        indexed: true,
        internalType: "uint256",
      },
      {
        name: "winner",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "payout",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
      {
        name: "finalizer",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "finalizerReward",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "RoomStarted",
    inputs: [
      {
        name: "roomId",
        type: "uint256",
        indexed: true,
        internalType: "uint256",
      },
      {
        name: "firstPlayer",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "expiryTime",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "Unpaused",
    inputs: [
      {
        name: "account",
        type: "address",
        indexed: false,
        internalType: "address",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "WithdrawalClaimed",
    inputs: [
      {
        name: "user",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "amount",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "WithdrawalQueued",
    inputs: [
      {
        name: "roomId",
        type: "uint256",
        indexed: true,
        internalType: "uint256",
      },
      {
        name: "user",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "amount",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "error",
    name: "CancelTooEarly",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
  },
  {
    type: "error",
    name: "CreatorCannotPlay",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
  },
  { type: "error", name: "EnforcedPause", inputs: [] },
  { type: "error", name: "ExpectedPause", inputs: [] },
  { type: "error", name: "InsufficientAllowance", inputs: [] },
  {
    type: "error",
    name: "InsufficientBid",
    inputs: [
      { name: "provided", type: "uint256", internalType: "uint256" },
      { name: "required", type: "uint256", internalType: "uint256" },
    ],
  },
  { type: "error", name: "InvalidAmount", inputs: [] },
  {
    type: "error",
    name: "InvalidRoomState",
    inputs: [
      { name: "roomId", type: "uint256", internalType: "uint256" },
      {
        name: "currentState",
        type: "uint8",
        internalType: "enum PotGame.RoomState",
      },
    ],
  },
  {
    type: "error",
    name: "InvalidRoomType",
    inputs: [{ name: "roomType", type: "uint8", internalType: "uint8" }],
  },
  { type: "error", name: "NothingToWithdraw", inputs: [] },
  {
    type: "error",
    name: "OwnableInvalidOwner",
    inputs: [{ name: "owner", type: "address", internalType: "address" }],
  },
  {
    type: "error",
    name: "OwnableUnauthorizedAccount",
    inputs: [{ name: "account", type: "address", internalType: "address" }],
  },
  { type: "error", name: "ReentrancyGuardReentrantCall", inputs: [] },
  {
    type: "error",
    name: "RoomAlreadyFinalized",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
  },
  {
    type: "error",
    name: "RoomAlreadyStarted",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
  },
  {
    type: "error",
    name: "RoomExpired",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
  },
  {
    type: "error",
    name: "RoomNotActive",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
  },
  {
    type: "error",
    name: "RoomNotExpired",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
  },
  {
    type: "error",
    name: "RoomNotFound",
    inputs: [{ name: "roomId", type: "uint256", internalType: "uint256" }],
  },
  {
    type: "error",
    name: "SafeERC20FailedOperation",
    inputs: [{ name: "token", type: "address", internalType: "address" }],
  },
  {
    type: "error",
    name: "Unauthorized",
    inputs: [{ name: "caller", type: "address", internalType: "address" }],
  },
] as const;


export const ERC20_ABI = [
  {
    type: "function",
    name: "approve",
    inputs: [
      { name: "spender", type: "address", internalType: "address" },
      { name: "amount", type: "uint256", internalType: "uint256" }
    ],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "nonpayable"
  },
  {
    type: "function",
    name: "allowance",
    inputs: [
      { name: "owner", type: "address", internalType: "address" },
      { name: "spender", type: "address", internalType: "address" }
    ],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view"
  }
] as const;