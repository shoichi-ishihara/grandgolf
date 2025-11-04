-- Create teams table
CREATE TABLE IF NOT EXISTS teams (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    share_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create team_members table
CREATE TABLE IF NOT EXISTS team_members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create games table
CREATE TABLE IF NOT EXISTS games (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create scores table
CREATE TABLE IF NOT EXISTS scores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    member_id UUID REFERENCES team_members(id) ON DELETE CASCADE,
    hole_number INTEGER NOT NULL CHECK (hole_number >= 1 AND hole_number <= 16),
    strokes INTEGER NOT NULL CHECK (strokes >= 1),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(game_id, member_id, hole_number)
);

-- Create player_records table (個人記録テーブル)
CREATE TABLE IF NOT EXISTS player_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    team_name TEXT NOT NULL,
    member_id UUID REFERENCES team_members(id) ON DELETE CASCADE,
    member_name TEXT NOT NULL,
    total_score INTEGER NOT NULL,
    hole_in_ones INTEGER DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(game_id, member_id)
);

-- Enable Row Level Security
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies for teams
CREATE POLICY "Users can view their own teams" ON teams
    FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert their own teams" ON teams
    FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own teams" ON teams
    FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own teams" ON teams
    FOR DELETE USING (auth.uid() = owner_id);

-- RLS Policies for team_members
CREATE POLICY "Users can view team members of their teams" ON team_members
    FOR SELECT USING (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Users can insert team members to their teams" ON team_members
    FOR INSERT WITH CHECK (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Users can update team members of their teams" ON team_members
    FOR UPDATE USING (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Users can delete team members from their teams" ON team_members
    FOR DELETE USING (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

-- RLS Policies for games
CREATE POLICY "Users can view games of their teams" ON games
    FOR SELECT USING (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Users can insert games for their teams" ON games
    FOR INSERT WITH CHECK (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Users can update games of their teams" ON games
    FOR UPDATE USING (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Users can delete games of their teams" ON games
    FOR DELETE USING (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

-- RLS Policies for scores
CREATE POLICY "Users can view scores of their teams" ON scores
    FOR SELECT USING (
        game_id IN (
            SELECT g.id FROM games g 
            JOIN teams t ON g.team_id = t.id 
            WHERE t.owner_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert scores for their teams" ON scores
    FOR INSERT WITH CHECK (
        game_id IN (
            SELECT g.id FROM games g 
            JOIN teams t ON g.team_id = t.id 
            WHERE t.owner_id = auth.uid()
        )
    );

CREATE POLICY "Users can update scores of their teams" ON scores
    FOR UPDATE USING (
        game_id IN (
            SELECT g.id FROM games g 
            JOIN teams t ON g.team_id = t.id 
            WHERE t.owner_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete scores of their teams" ON scores
    FOR DELETE USING (
        game_id IN (
            SELECT g.id FROM games g 
            JOIN teams t ON g.team_id = t.id 
            WHERE t.owner_id = auth.uid()
        )
    );

-- Public access policies for shared teams (read-only)
CREATE POLICY "Public can view shared teams" ON teams
    FOR SELECT USING (true);

CREATE POLICY "Public can view members of shared teams" ON team_members
    FOR SELECT USING (true);

CREATE POLICY "Public can view games of shared teams" ON games
    FOR SELECT USING (true);

CREATE POLICY "Public can view scores of shared teams" ON scores
    FOR SELECT USING (true);

-- Allow shared users to insert/update scores
CREATE POLICY "Shared users can insert scores" ON scores
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Shared users can update scores" ON scores
    FOR UPDATE USING (true);

-- RLS Policies for player_records
CREATE POLICY "Users can view player records of their teams" ON player_records
    FOR SELECT USING (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Users can insert player records for their teams" ON player_records
    FOR INSERT WITH CHECK (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Users can delete player records of their teams" ON player_records
    FOR DELETE USING (
        team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
    );

CREATE POLICY "Public can view all player records" ON player_records
    FOR SELECT USING (true);

CREATE POLICY "Shared users can insert player records" ON player_records
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can delete all player records" ON player_records
    FOR DELETE USING (true);

