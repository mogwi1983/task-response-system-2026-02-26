-- In-task response system: Add Samantha response fields to tasks table
-- Run this migration against your PostgreSQL database

-- Create tasks table if it doesn't exist (for fresh installs)
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  completed_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  archived BOOLEAN DEFAULT false,
  help_note TEXT,
  needs_help BOOLEAN DEFAULT false
);

-- Add new columns (safe - ignores if columns exist)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tasks' AND column_name = 'samantha_response') THEN
    ALTER TABLE tasks ADD COLUMN samantha_response TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tasks' AND column_name = 'response_at') THEN
    ALTER TABLE tasks ADD COLUMN response_at TIMESTAMP WITH TIME ZONE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tasks' AND column_name = 'response_pulled_to_chat') THEN
    ALTER TABLE tasks ADD COLUMN response_pulled_to_chat BOOLEAN DEFAULT false;
  END IF;
END $$;
