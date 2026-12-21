-- Paper Tac server-authoritative online rooms (Anonymous Auth + RLS + atomic RPCs + Realtime)
-- Idempotent migration: safe to re-run.

CREATE TABLE IF NOT EXISTS public.online_rooms (
  room_code text PRIMARY KEY CHECK (room_code ~ '^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$'),
  host_id uuid NOT NULL,
  guest_id uuid,
  board text[] NOT NULL DEFAULT ARRAY[NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL]::text[],
  moves jsonb NOT NULL DEFAULT '[]'::jsonb,
  current_player text NOT NULL DEFAULT 'X' CHECK (current_player IN ('X', 'O')),
  starting_player text NOT NULL DEFAULT 'X' CHECK (starting_player IN ('X', 'O')),
  winner text CHECK (winner IS NULL OR winner IN ('X', 'O', 'draw')),
  winning_line int[],
  line_index int CHECK (line_index IS NULL OR (line_index >= 0 AND line_index <= 7)),
  score_x int NOT NULL DEFAULT 0 CHECK (score_x >= 0),
  score_o int NOT NULL DEFAULT 0 CHECK (score_o >= 0),
  score_draws int NOT NULL DEFAULT 0 CHECK (score_draws >= 0),
  revision int NOT NULL DEFAULT 0 CHECK (revision >= 0),
  rematch_votes uuid[] NOT NULL DEFAULT '{}'::uuid[],
  reset_score_votes uuid[] NOT NULL DEFAULT '{}'::uuid[],
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT online_rooms_board_len_check CHECK (array_length(board, 1) = 9)
);

ALTER TABLE public.online_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.online_rooms REPLICA IDENTITY FULL;

REVOKE ALL ON TABLE public.online_rooms FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.online_rooms TO authenticated;

DROP POLICY IF EXISTS "authenticated can read rooms" ON public.online_rooms;
CREATE POLICY "authenticated can read rooms"
  ON public.online_rooms
  FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1
       FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'online_rooms'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.online_rooms;
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.create_room(p_room_code text)
RETURNS public.online_rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_room_code, '')));
  v_room public.online_rooms;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF v_code !~ '^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$' THEN
    RAISE EXCEPTION 'Invalid room code';
  END IF;

  INSERT INTO public.online_rooms (room_code, host_id)
  VALUES (v_code, v_uid)
  RETURNING * INTO v_room;

  RETURN v_room;
END;
$$;

CREATE OR REPLACE FUNCTION public.join_room(p_room_code text)
RETURNS public.online_rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_room_code, '')));
  v_room public.online_rooms;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room
  FROM public.online_rooms
  WHERE room_code = v_code
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Room not found';
  END IF;

  IF v_room.host_id = v_uid OR v_room.guest_id = v_uid THEN
    RETURN v_room;
  END IF;

  IF v_room.guest_id IS NULL THEN
    UPDATE public.online_rooms
    SET guest_id = v_uid,
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code
    RETURNING * INTO v_room;
  END IF;

  RETURN v_room;
END;
$$;

CREATE OR REPLACE FUNCTION public.play_move(p_room_code text, p_cell_index int)
RETURNS public.online_rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_room_code, '')));
  v_room public.online_rooms;
  v_role text;
  v_board text[];
  v_moves jsonb;
  v_lines int[][] := ARRAY[
    ARRAY[0, 1, 2],
    ARRAY[3, 4, 5],
    ARRAY[6, 7, 8],
    ARRAY[0, 3, 6],
    ARRAY[1, 4, 7],
    ARRAY[2, 5, 8],
    ARRAY[0, 4, 8],
    ARRAY[2, 4, 6]
  ];
  v_i int;
  v_a int;
  v_b int;
  v_c int;
  v_winner text := NULL;
  v_winning_line int[] := NULL;
  v_line_index int := NULL;
  v_is_full boolean := true;
  v_next_player text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_cell_index IS NULL OR p_cell_index < 0 OR p_cell_index > 8 THEN
    RAISE EXCEPTION 'Invalid cell index';
  END IF;

  SELECT * INTO v_room
  FROM public.online_rooms
  WHERE room_code = v_code
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Room not found';
  END IF;

  IF v_room.host_id = v_uid THEN
    v_role := 'X';
  ELSIF v_room.guest_id = v_uid THEN
    v_role := 'O';
  ELSE
    RAISE EXCEPTION 'Spectators cannot play';
  END IF;

  IF v_room.winner IS NOT NULL THEN
    RAISE EXCEPTION 'Round is already finished';
  END IF;

  IF v_room.current_player <> v_role THEN
    RAISE EXCEPTION 'Not your turn';
  END IF;

  IF v_room.board[p_cell_index + 1] IS NOT NULL THEN
    RAISE EXCEPTION 'Cell is already occupied';
  END IF;

  v_board := v_room.board;
  v_board[p_cell_index + 1] := v_role;
  v_moves := v_room.moves || jsonb_build_array(
    jsonb_build_object('index', p_cell_index, 'player', v_role)
  );

  FOR v_i IN 1..8 LOOP
    v_a := v_lines[v_i][1];
    v_b := v_lines[v_i][2];
    v_c := v_lines[v_i][3];
    IF v_board[v_a + 1] IS NOT NULL
       AND v_board[v_a + 1] = v_board[v_b + 1]
       AND v_board[v_a + 1] = v_board[v_c + 1] THEN
      v_winner := v_board[v_a + 1];
      v_winning_line := ARRAY[v_a, v_b, v_c];
      v_line_index := v_i - 1;
      EXIT;
    END IF;
  END LOOP;

  IF v_winner IS NULL THEN
    FOR v_i IN 1..9 LOOP
      IF v_board[v_i] IS NULL THEN
        v_is_full := false;
        EXIT;
      END IF;
    END LOOP;
    IF v_is_full THEN
      v_winner := 'draw';
    END IF;
  END IF;

  v_next_player := CASE WHEN v_role = 'X' THEN 'O' ELSE 'X' END;

  UPDATE public.online_rooms
  SET board = v_board,
      moves = v_moves,
      current_player = v_next_player,
      winner = v_winner,
      winning_line = v_winning_line,
      line_index = v_line_index,
      score_x = score_x + CASE WHEN v_winner = 'X' THEN 1 ELSE 0 END,
      score_o = score_o + CASE WHEN v_winner = 'O' THEN 1 ELSE 0 END,
      score_draws = score_draws + CASE WHEN v_winner = 'draw' THEN 1 ELSE 0 END,
      rematch_votes = '{}'::uuid[],
      revision = revision + 1,
      updated_at = now()
  WHERE room_code = v_code
  RETURNING * INTO v_room;

  RETURN v_room;
END;
$$;

CREATE OR REPLACE FUNCTION public.start_new_game(p_room_code text)
RETURNS public.online_rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_room_code, '')));
  v_room public.online_rooms;
  v_next_starter text;
  v_votes uuid[];
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room
  FROM public.online_rooms
  WHERE room_code = v_code
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Room not found';
  END IF;

  IF v_uid IS DISTINCT FROM v_room.host_id AND v_uid IS DISTINCT FROM v_room.guest_id THEN
    RAISE EXCEPTION 'Only seated players can start a new game';
  END IF;

  v_next_starter := CASE WHEN v_room.starting_player = 'X' THEN 'O' ELSE 'X' END;

  IF v_room.winner IS NOT NULL
     OR v_room.guest_id IS NULL
     OR jsonb_array_length(v_room.moves) = 0 THEN
    UPDATE public.online_rooms
    SET board = ARRAY[NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL]::text[],
        moves = '[]'::jsonb,
        starting_player = v_next_starter,
        current_player = v_next_starter,
        winner = NULL,
        winning_line = NULL,
        line_index = NULL,
        rematch_votes = '{}'::uuid[],
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code
    RETURNING * INTO v_room;

    RETURN v_room;
  END IF;

  v_votes := v_room.rematch_votes;
  IF NOT (v_uid = ANY(v_votes)) THEN
    v_votes := array_append(v_votes, v_uid);
  END IF;

  IF v_room.host_id = ANY(v_votes) AND v_room.guest_id = ANY(v_votes) THEN
    UPDATE public.online_rooms
    SET board = ARRAY[NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL]::text[],
        moves = '[]'::jsonb,
        starting_player = v_next_starter,
        current_player = v_next_starter,
        winner = NULL,
        winning_line = NULL,
        line_index = NULL,
        rematch_votes = '{}'::uuid[],
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code
    RETURNING * INTO v_room;
  ELSIF v_votes IS DISTINCT FROM v_room.rematch_votes THEN
    UPDATE public.online_rooms
    SET rematch_votes = v_votes,
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code
    RETURNING * INTO v_room;
  END IF;

  RETURN v_room;
END;
$$;

CREATE OR REPLACE FUNCTION public.reset_room_scores(p_room_code text)
RETURNS public.online_rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_room_code, '')));
  v_room public.online_rooms;
  v_votes uuid[];
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room
  FROM public.online_rooms
  WHERE room_code = v_code
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Room not found';
  END IF;

  IF v_uid IS DISTINCT FROM v_room.host_id AND v_uid IS DISTINCT FROM v_room.guest_id THEN
    RAISE EXCEPTION 'Only seated players can reset scores';
  END IF;

  IF v_room.guest_id IS NULL THEN
    UPDATE public.online_rooms
    SET score_x = 0,
        score_o = 0,
        score_draws = 0,
        reset_score_votes = '{}'::uuid[],
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code
    RETURNING * INTO v_room;

    RETURN v_room;
  END IF;

  v_votes := v_room.reset_score_votes;
  IF NOT (v_uid = ANY(v_votes)) THEN
    v_votes := array_append(v_votes, v_uid);
  END IF;

  IF v_room.host_id = ANY(v_votes) AND v_room.guest_id = ANY(v_votes) THEN
    UPDATE public.online_rooms
    SET score_x = 0,
        score_o = 0,
        score_draws = 0,
        reset_score_votes = '{}'::uuid[],
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code
    RETURNING * INTO v_room;
  ELSIF v_votes IS DISTINCT FROM v_room.reset_score_votes THEN
    UPDATE public.online_rooms
    SET reset_score_votes = v_votes,
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code
    RETURNING * INTO v_room;
  END IF;

  RETURN v_room;
END;
$$;

CREATE OR REPLACE FUNCTION public.leave_room(p_room_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_room_code, '')));
  v_room public.online_rooms;
  v_rematch_votes uuid[];
  v_reset_votes uuid[];
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room
  FROM public.online_rooms
  WHERE room_code = v_code
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_rematch_votes := array_remove(v_room.rematch_votes, v_uid);
  v_reset_votes := array_remove(v_room.reset_score_votes, v_uid);

  IF v_room.guest_id = v_uid THEN
    UPDATE public.online_rooms
    SET guest_id = NULL,
        rematch_votes = v_rematch_votes,
        reset_score_votes = v_reset_votes,
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code;
  ELSIF v_rematch_votes IS DISTINCT FROM v_room.rematch_votes
     OR v_reset_votes IS DISTINCT FROM v_room.reset_score_votes THEN
    UPDATE public.online_rooms
    SET rematch_votes = v_rematch_votes,
        reset_score_votes = v_reset_votes,
        revision = revision + 1,
        updated_at = now()
    WHERE room_code = v_code;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.create_room(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_room(text) TO authenticated;

REVOKE ALL ON FUNCTION public.join_room(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_room(text) TO authenticated;

REVOKE ALL ON FUNCTION public.play_move(text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.play_move(text, int) TO authenticated;

REVOKE ALL ON FUNCTION public.start_new_game(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.start_new_game(text) TO authenticated;

REVOKE ALL ON FUNCTION public.reset_room_scores(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reset_room_scores(text) TO authenticated;

REVOKE ALL ON FUNCTION public.leave_room(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.leave_room(text) TO authenticated;
