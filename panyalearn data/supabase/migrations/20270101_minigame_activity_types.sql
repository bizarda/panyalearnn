ALTER TABLE public.user_activity_events
  DROP CONSTRAINT IF EXISTS user_activity_events_activity_type_check;

ALTER TABLE public.user_activity_events
  ADD CONSTRAINT user_activity_events_activity_type_check
  CHECK (activity_type IN (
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
    'conjugation_completed',
    'word_order_completed',
    'wow_completed'
  ));
