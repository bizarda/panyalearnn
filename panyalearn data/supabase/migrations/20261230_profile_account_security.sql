ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  v_policy record;
BEGIN
  FOR v_policy IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
  LOOP
    EXECUTE format('DROP POLICY %I ON public.profiles', v_policy.policyname);
  END LOOP;
END;
$$;

CREATE POLICY profiles_select_own
  ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));

CREATE POLICY profiles_update_own
  ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (display_name, avatar_url) ON TABLE public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.delete_current_user()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication is required';
  END IF;

  DELETE FROM public.flashcard_quiz_items WHERE user_id = v_user_id;
  DELETE FROM public.flashcard_quiz_sessions WHERE user_id = v_user_id;
  DELETE FROM public.user_answers WHERE user_id = v_user_id;
  DELETE FROM public.quiz_scores WHERE user_id = v_user_id;
  DELETE FROM public.user_notes WHERE user_id = v_user_id;
  DELETE FROM public.favorites WHERE user_id = v_user_id;
  DELETE FROM public.review_history WHERE user_id = v_user_id;
  DELETE FROM public.user_progress WHERE user_id = v_user_id;
  DELETE FROM public.user_streaks WHERE user_id = v_user_id;
  DELETE FROM public.flashcards WHERE user_id = v_user_id;
  DELETE FROM public.flashcard_folders WHERE user_id = v_user_id;
  DELETE FROM public.profiles WHERE id = v_user_id;

  DELETE FROM auth.users WHERE id = v_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Account was not found';
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.delete_current_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_current_user() TO authenticated;
