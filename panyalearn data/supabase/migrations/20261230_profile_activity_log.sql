CREATE TABLE IF NOT EXISTS public.user_activity_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type text NOT NULL CHECK (activity_type IN (
    'kana_practice',
    'kanji_practice',
    'kana_sprint',
    'kanji_sprint',
    'package_repeat',
    'package_match',
    'package_quiz',
    'favorite_added',
    'favorite_removed',
    'note_saved',
    'note_deleted',
    'video_started',
    'crossword_completed',
    'conjugation_completed'
  )),
  title text NOT NULL CHECK (length(title) <= 120),
  detail text NOT NULL DEFAULT '' CHECK (length(detail) <= 240),
  score integer CHECK (score IS NULL OR score >= 0),
  total integer CHECK (total IS NULL OR total >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (score IS NULL OR total IS NULL OR score <= total)
);

CREATE INDEX IF NOT EXISTS user_activity_events_user_created_idx
  ON public.user_activity_events (user_id, created_at DESC);

ALTER TABLE public.user_activity_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_activity_events_select_own
  ON public.user_activity_events;
CREATE POLICY user_activity_events_select_own
  ON public.user_activity_events
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS user_activity_events_insert_own
  ON public.user_activity_events;
CREATE POLICY user_activity_events_insert_own
  ON public.user_activity_events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT ON public.user_activity_events TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.user_activity_events_id_seq TO authenticated;
