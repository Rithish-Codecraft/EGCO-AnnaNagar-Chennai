-- 004_floor_and_trash_rpcs.sql
-- Atomic SECURITY DEFINER RPCs for floor layout persistence, order trash management, and demo cleanup.

CREATE OR REPLACE FUNCTION public.save_floor_layout(p_tables jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item jsonb;
  v_codes text[] := ARRAY[]::text[];
  v_code text;
  v_idx integer := 0;
BEGIN
  IF p_tables IS NULL OR jsonb_typeof(p_tables) <> 'array' THEN
    RAISE EXCEPTION 'p_tables must be a JSON array';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_tables)
  LOOP
    v_code := upper(trim(v_item->>'code'));
    IF v_code IS NULL OR v_code = '' THEN
      CONTINUE;
    END IF;
    v_codes := array_append(v_codes, v_code);
    v_idx := v_idx + 1;

    INSERT INTO public.restaurant_tables (
      code, label, capacity, zone, x, y, width, depth, rotation, shape, aligned_wall, is_locked, sort_order, updated_at
    )
    VALUES (
      v_code,
      COALESCE(NULLIF(trim(v_item->>'label'), ''), v_code),
      GREATEST(1, LEAST(COALESCE((v_item->>'capacity')::integer, 4), 16)),
      COALESCE(NULLIF(trim(v_item->>'zone'), ''), 'indoor'),
      COALESCE((v_item->>'x')::numeric, 2),
      COALESCE((v_item->>'y')::numeric, 2),
      GREATEST(0.6, COALESCE((v_item->>'width')::numeric, 1.4)),
      GREATEST(0.6, COALESCE((v_item->>'depth')::numeric, 0.9)),
      COALESCE((v_item->>'rotation')::numeric, 0),
      CASE WHEN v_item->>'shape' = 'round' THEN 'round' ELSE 'rect' END,
      NULLIF(trim(COALESCE(v_item->>'aligned_wall', '')), ''),
      COALESCE((v_item->>'is_locked')::boolean, false),
      COALESCE((v_item->>'sort_order')::integer, v_idx),
      now()
    )
    ON CONFLICT (code) DO UPDATE SET
      label = EXCLUDED.label,
      capacity = EXCLUDED.capacity,
      zone = EXCLUDED.zone,
      x = EXCLUDED.x,
      y = EXCLUDED.y,
      width = EXCLUDED.width,
      depth = EXCLUDED.depth,
      rotation = EXCLUDED.rotation,
      shape = EXCLUDED.shape,
      aligned_wall = EXCLUDED.aligned_wall,
      is_locked = EXCLUDED.is_locked,
      sort_order = EXCLUDED.sort_order,
      updated_at = now();
  END LOOP;

  IF array_length(v_codes, 1) > 0 THEN
    DELETE FROM public.restaurant_tables
    WHERE NOT (code = ANY(v_codes));
  END IF;

  RETURN COALESCE((
    SELECT jsonb_agg(to_jsonb(t.*) ORDER BY t.sort_order, t.code)
    FROM public.restaurant_tables t
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.trash_order(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.orders;
BEGIN
  UPDATE public.orders
  SET deleted_at = now(), updated_at = now()
  WHERE id = p_order_id
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  RETURN to_jsonb(v_row);
END;
$$;

CREATE OR REPLACE FUNCTION public.restore_order(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.orders;
BEGIN
  UPDATE public.orders
  SET deleted_at = NULL, updated_at = now()
  WHERE id = p_order_id
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  RETURN to_jsonb(v_row);
END;
$$;

CREATE OR REPLACE FUNCTION public.permanently_delete_order(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.orders WHERE id = p_order_id;
  RETURN jsonb_build_object('ok', true, 'id', p_order_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.empty_trashed_orders()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer := 0;
BEGIN
  DELETE FROM public.orders WHERE deleted_at IS NOT NULL;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'deleted_count', v_count);
END;
$$;

CREATE OR REPLACE FUNCTION public.clear_demo_orders_and_sessions()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.order_items;
  DELETE FROM public.orders;
  DELETE FROM public.table_sessions;
  DELETE FROM public.loyalty_members;
  ALTER SEQUENCE public.egco_order_seq RESTART WITH 1001;
  RETURN jsonb_build_object('ok', true, 'cleared_at', now());
END;
$$;

GRANT EXECUTE ON FUNCTION public.save_floor_layout(jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.trash_order(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.restore_order(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.permanently_delete_order(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.empty_trashed_orders() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clear_demo_orders_and_sessions() TO anon, authenticated;
