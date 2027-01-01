CREATE TABLE IF NOT EXISTS public.minigame_scores (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id text NOT NULL CHECK (game_id IN (
    'quiz', 'conjugation', 'kana', 'kanji', 'crossword', 'wow', 'word_order'
  )),
  variant text NOT NULL CHECK (length(variant) BETWEEN 1 AND 120),
  display_name text NOT NULL CHECK (length(display_name) <= 40),
  score integer NOT NULL CHECK (score >= 0),
  total integer NOT NULL CHECK (total >= 0),
  elapsed_ms integer NOT NULL CHECK (elapsed_ms > 0),
  accuracy integer CHECK (accuracy IS NULL OR accuracy BETWEEN 0 AND 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (score <= total),
  UNIQUE (game_id, variant, user_id)
);

CREATE INDEX IF NOT EXISTS minigame_scores_ranking_idx
  ON public.minigame_scores (game_id, variant, score DESC, accuracy DESC, elapsed_ms, created_at);
CREATE INDEX IF NOT EXISTS minigame_scores_time_ranking_idx
  ON public.minigame_scores (game_id, variant, elapsed_ms, score DESC, accuracy DESC, created_at);

ALTER TABLE public.minigame_scores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS minigame_scores_select_authenticated
  ON public.minigame_scores;
CREATE POLICY minigame_scores_select_authenticated
  ON public.minigame_scores
  FOR SELECT
  TO authenticated
  USING (true);

REVOKE ALL ON TABLE public.minigame_scores FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.minigame_scores TO authenticated;

CREATE OR REPLACE FUNCTION public.submit_minigame_score(
  p_game_id text,
  p_variant text,
  p_score integer,
  p_total integer,
  p_elapsed_ms integer,
  p_accuracy integer DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_display_name text;
  v_saved boolean := false;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication is required';
  END IF;
  IF p_game_id NOT IN ('quiz', 'conjugation', 'kana', 'kanji', 'crossword', 'wow', 'word_order') THEN
    RAISE EXCEPTION 'Unknown minigame';
  END IF;
  IF p_variant IS NULL OR length(p_variant) NOT BETWEEN 1 AND 120 OR
     p_score IS NULL OR p_score < 0 OR p_total IS NULL OR p_total < p_score OR
     p_elapsed_ms IS NULL OR p_elapsed_ms <= 0 OR
     (p_accuracy IS NOT NULL AND p_accuracy NOT BETWEEN 0 AND 100) THEN
    RAISE EXCEPTION 'Invalid minigame score';
  END IF;

  SELECT COALESCE(NULLIF(btrim(display_name), ''), 'Pengguna')
    INTO v_display_name
    FROM public.profiles
    WHERE id = v_user_id;
  v_display_name := left(COALESCE(v_display_name, 'Pengguna'), 40);

  INSERT INTO public.minigame_scores AS current_score
    (user_id, game_id, variant, display_name, score, total, elapsed_ms, accuracy)
  VALUES
    (v_user_id, p_game_id, p_variant, v_display_name, p_score, p_total, p_elapsed_ms, p_accuracy)
  ON CONFLICT (game_id, variant, user_id) DO UPDATE
    SET display_name = EXCLUDED.display_name,
        score = EXCLUDED.score,
        total = EXCLUDED.total,
        elapsed_ms = EXCLUDED.elapsed_ms,
        accuracy = EXCLUDED.accuracy,
        created_at = now()
    WHERE
      (
        EXCLUDED.game_id IN ('kana', 'kanji') AND
        (
          EXCLUDED.score > current_score.score OR
          (EXCLUDED.score = current_score.score AND COALESCE(EXCLUDED.accuracy, -1) > COALESCE(current_score.accuracy, -1)) OR
          (EXCLUDED.score = current_score.score AND COALESCE(EXCLUDED.accuracy, -1) = COALESCE(current_score.accuracy, -1) AND EXCLUDED.elapsed_ms < current_score.elapsed_ms)
        )
      )
      OR
      (
        EXCLUDED.game_id NOT IN ('kana', 'kanji') AND
        (
          EXCLUDED.elapsed_ms < current_score.elapsed_ms OR
          (EXCLUDED.elapsed_ms = current_score.elapsed_ms AND EXCLUDED.score > current_score.score) OR
          (EXCLUDED.elapsed_ms = current_score.elapsed_ms AND EXCLUDED.score = current_score.score AND COALESCE(EXCLUDED.accuracy, -1) > COALESCE(current_score.accuracy, -1))
        )
      )
  RETURNING true INTO v_saved;

  RETURN COALESCE(v_saved, false);
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_minigame_score(text, text, integer, integer, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_minigame_score(text, text, integer, integer, integer, integer)
  TO authenticated;
