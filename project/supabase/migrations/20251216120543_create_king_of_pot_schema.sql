/*
  # King of the Pot Game Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `wallet_address` (text, unique)
      - `username` (text)
      - `avatar_url` (text)
      - `games_played` (integer, default 0)
      - `games_won` (integer, default 0)
      - `total_profit_loss` (numeric, default 0)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())
    
    - `rooms`
      - `id` (uuid, primary key)
      - `room_type` (text) - 'casual', 'degen', 'high_roller'
      - `min_bid` (numeric)
      - `step_percentage` (numeric) - percentage increase required
      - `timer_seconds` (integer) - countdown timer
      - `current_pot` (numeric, default 0)
      - `current_king_id` (uuid, references profiles)
      - `ends_at` (timestamptz)
      - `status` (text, default 'active') - 'active', 'completed'
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamptz, default now())
    
    - `bids`
      - `id` (uuid, primary key)
      - `room_id` (uuid, references rooms)
      - `user_id` (uuid, references profiles)
      - `amount` (numeric)
      - `created_at` (timestamptz, default now())
    
    - `game_history`
      - `id` (uuid, primary key)
      - `room_id` (uuid, references rooms)
      - `user_id` (uuid, references profiles)
      - `result` (text) - 'won', 'lost'
      - `amount` (numeric) - profit or loss
      - `final_pot` (numeric)
      - `completed_at` (timestamptz, default now())

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their data
    - Public read access for rooms
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  wallet_address text UNIQUE,
  username text,
  avatar_url text,
  games_played integer DEFAULT 0,
  games_won integer DEFAULT 0,
  total_profit_loss numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_type text NOT NULL CHECK (room_type IN ('casual', 'degen', 'high_roller')),
  min_bid numeric NOT NULL,
  step_percentage numeric NOT NULL,
  timer_seconds integer NOT NULL,
  current_pot numeric DEFAULT 0,
  current_king_id uuid REFERENCES profiles(id),
  ends_at timestamptz,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

-- Create bids table
CREATE TABLE IF NOT EXISTS bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id),
  amount numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create game_history table
CREATE TABLE IF NOT EXISTS game_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES rooms(id),
  user_id uuid REFERENCES profiles(id),
  result text NOT NULL CHECK (result IN ('won', 'lost')),
  amount numeric NOT NULL,
  final_pot numeric NOT NULL,
  completed_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_history ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Rooms policies
CREATE POLICY "Rooms are viewable by everyone"
  ON rooms FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create rooms"
  ON rooms FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Room creators can update their rooms"
  ON rooms FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by OR current_king_id = auth.uid())
  WITH CHECK (auth.uid() = created_by OR current_king_id = auth.uid());

-- Bids policies
CREATE POLICY "Bids are viewable by everyone"
  ON bids FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create bids"
  ON bids FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Game history policies
CREATE POLICY "Game history is viewable by everyone"
  ON game_history FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can view own game history"
  ON game_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert game history"
  ON game_history FOR INSERT
  TO authenticated
  WITH CHECK (true);