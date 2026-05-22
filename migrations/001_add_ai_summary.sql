-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)
ALTER TABLE garage_scores ADD COLUMN IF NOT EXISTS ai_summary TEXT;
