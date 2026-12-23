-- 003_order_and_table_rpcs.sql
-- Atomic SECURITY DEFINER RPCs for ordering, table sessions, KDS progression, and menu stock updates.

CREATE SEQUENCE IF NOT EXISTS public.egco_order_seq START 1001;

CREATE OR REPLACE FUNCTION public.place_table_order(
  p_table_code text,
  p_guest_count integer,
  p_items jsonb,
  p_notes text DEFAULT NULL,
  p_guest_name text DEFAULT NULL,
  p_guest_phone text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_session_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(10, 2) := 0;
  v_table_bill numeric(10, 2) := 0;
  v_threshold numeric(10, 2) := 600;
  v_loyalty boolean := false;
  v_clean_table text := upper(trim(COALESCE(p_table_code, 'T01')));
  v_guests integer := GREATEST(1, LEAST(COALESCE(p_guest_count, 2), 20));
  v_clean_phone text := NULLIF(regexp_replace(COALESCE(p_guest_phone, ''), '[^0-9+]', '', 'g'), '');
  v_clean_name text := NULLIF(trim(COALESCE(p_guest_name, '')), '');
  v_item jsonb;
  v_unit_price numeric(10, 2);
  v_qty integer;
  v_line_total numeric(10, 2);
  v_addons jsonb;
  v_addon_sum numeric(10, 2);
  v_result jsonb;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item';
  END IF;

  SELECT COALESCE(loyalty_threshold, 600) INTO v_threshold
  FROM public.restaurant_settings
  LIMIT 1;

  -- Reuse active session or create one
  SELECT id INTO v_session_id
  FROM public.table_sessions
  WHERE table_code = v_clean_table AND status = 'active'
  ORDER BY seated_at DESC
  LIMIT 1;

  IF v_session_id IS NULL THEN
    INSERT INTO public.table_sessions (table_code, guest_count, guest_name, guest_phone, status)
    VALUES (v_clean_table, v_guests, v_clean_name, v_clean_phone, 'active')
    RETURNING id INTO v_session_id;
  ELSE
    UPDATE public.table_sessions
    SET
      guest_count = GREATEST(guest_count, v_guests),
      guest_name = COALESCE(v_clean_name, guest_name),
      guest_phone = COALESCE(v_clean_phone, guest_phone)
    WHERE id = v_session_id;
  END IF;

  -- Pre-calculate subtotal
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_unit_price := GREATEST(0, COALESCE((v_item->>'unit_price')::numeric, 0));
    v_qty := GREATEST(1, COALESCE((v_item->>'quantity')::integer, 1));
    v_addons := COALESCE(v_item->'addons', '[]'::jsonb);
    SELECT COALESCE(SUM(COALESCE((a->>'price')::numeric, 0)), 0)
      INTO v_addon_sum
      FROM jsonb_array_elements(v_addons) AS a;
    v_line_total := (v_unit_price + v_addon_sum) * v_qty;
    v_subtotal := v_subtotal + v_line_total;
  END LOOP;

  SELECT COALESCE(SUM(total), 0) INTO v_table_bill
  FROM public.orders
  WHERE session_id = v_session_id AND deleted_at IS NULL;

  v_loyalty := (v_table_bill + v_subtotal) >= v_threshold;
  v_order_number := 'EG-' || lpad(nextval('public.egco_order_seq')::text, 4, '0');

  INSERT INTO public.orders (
    order_number, session_id, table_code, guest_count, guest_name, guest_phone,
    notes, status, subtotal, total, loyalty_unlocked
  )
  VALUES (
    v_order_number, v_session_id, v_clean_table, v_guests, v_clean_name, v_clean_phone,
    NULLIF(trim(COALESCE(p_notes, '')), ''), 'received', v_subtotal, v_subtotal, v_loyalty
  )
  RETURNING id INTO v_order_id;

  -- Insert order line items
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_unit_price := GREATEST(0, COALESCE((v_item->>'unit_price')::numeric, 0));
    v_qty := GREATEST(1, COALESCE((v_item->>'quantity')::integer, 1));
    v_addons := COALESCE(v_item->'addons', '[]'::jsonb);
    SELECT COALESCE(SUM(COALESCE((a->>'price')::numeric, 0)), 0)
      INTO v_addon_sum
      FROM jsonb_array_elements(v_addons) AS a;
    v_line_total := (v_unit_price + v_addon_sum) * v_qty;

    INSERT INTO public.order_items (
      order_id, menu_item_id, item_name, source_brand, category_name,
      dietary, unit_price, quantity, addons, line_total, notes
    )
    VALUES (
      v_order_id,
      v_item->>'menu_item_id',
      COALESCE(v_item->>'item_name', 'EGCO Item'),
      COALESCE(v_item->>'source_brand', 'Egg & Kitchen'),
      COALESCE(v_item->>'category_name', 'Specialty'),
      CASE WHEN v_item->>'dietary' IN ('veg', 'egg', 'non-veg') THEN v_item->>'dietary' ELSE 'egg' END,
      v_unit_price,
      v_qty,
      v_addons,
      v_line_total,
      NULLIF(trim(COALESCE(v_item->>'notes', '')), '')
    );
  END LOOP;

  -- Upsert loyalty member when unlocked and phone provided
  IF v_loyalty AND v_clean_phone IS NOT NULL THEN
    INSERT INTO public.loyalty_members (phone, name, visits, total_spend, last_visit_at)
    VALUES (v_clean_phone, COALESCE(v_clean_name, 'EGCO Guest'), 1, v_subtotal, now())
    ON CONFLICT (phone) DO UPDATE SET
      name = COALESCE(NULLIF(EXCLUDED.name, 'EGCO Guest'), public.loyalty_members.name),
      visits = public.loyalty_members.visits + 1,
      total_spend = public.loyalty_members.total_spend + v_subtotal,
      last_visit_at = now();
  END IF;

  SELECT jsonb_build_object(
    'id', o.id,
    'order_number', o.order_number,
    'session_id', o.session_id,
    'table_code', o.table_code,
    'guest_count', o.guest_count,
    'guest_name', o.guest_name,
    'guest_phone', o.guest_phone,
    'notes', o.notes,
    'status', o.status,
    'subtotal', o.subtotal,
    'total', o.total,
    'loyalty_unlocked', o.loyalty_unlocked,
    'created_at', o.created_at,
    'updated_at', o.updated_at,
    'delivered_at', o.delivered_at,
    'deleted_at', o.deleted_at,
    'items', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', oi.id,
        'order_id', oi.order_id,
        'menu_item_id', oi.menu_item_id,
        'item_name', oi.item_name,
        'source_brand', oi.source_brand,
        'category_name', oi.category_name,
        'dietary', oi.dietary,
        'unit_price', oi.unit_price,
        'quantity', oi.quantity,
        'addons', oi.addons,
        'line_total', oi.line_total,
        'notes', oi.notes
      ))
      FROM public.order_items oi
      WHERE oi.order_id = o.id
    ), '[]'::jsonb)
  ) INTO v_result
  FROM public.orders o
  WHERE o.id = v_order_id;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.customer_get_table_state(p_table_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_table text := upper(trim(COALESCE(p_table_code, 'T01')));
  v_session jsonb;
  v_session_id uuid;
  v_orders jsonb := '[]'::jsonb;
  v_running_bill numeric(10, 2) := 0;
BEGIN
  SELECT id, to_jsonb(ts.*) INTO v_session_id, v_session
  FROM public.table_sessions ts
  WHERE ts.table_code = v_clean_table AND ts.status = 'active'
  ORDER BY ts.seated_at DESC
  LIMIT 1;

  IF v_session_id IS NOT NULL THEN
    SELECT COALESCE(jsonb_agg(
      jsonb_build_object(
        'id', o.id,
        'order_number', o.order_number,
        'session_id', o.session_id,
        'table_code', o.table_code,
        'guest_count', o.guest_count,
        'guest_name', o.guest_name,
        'guest_phone', o.guest_phone,
        'notes', o.notes,
        'status', o.status,
        'subtotal', o.subtotal,
        'total', o.total,
        'loyalty_unlocked', o.loyalty_unlocked,
        'created_at', o.created_at,
        'updated_at', o.updated_at,
        'delivered_at', o.delivered_at,
        'deleted_at', o.deleted_at,
        'items', COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'id', oi.id,
            'order_id', oi.order_id,
            'menu_item_id', oi.menu_item_id,
            'item_name', oi.item_name,
            'source_brand', oi.source_brand,
            'category_name', oi.category_name,
            'dietary', oi.dietary,
            'unit_price', oi.unit_price,
            'quantity', oi.quantity,
            'addons', oi.addons,
            'line_total', oi.line_total,
            'notes', oi.notes
          ))
          FROM public.order_items oi
          WHERE oi.order_id = o.id
        ), '[]'::jsonb)
      ) ORDER BY o.created_at DESC
    ), '[]'::jsonb),
    COALESCE(SUM(o.total), 0)
    INTO v_orders, v_running_bill
    FROM public.orders o
    WHERE o.session_id = v_session_id AND o.deleted_at IS NULL;
  END IF;

  RETURN jsonb_build_object(
    'table_code', v_clean_table,
    'session', v_session,
    'orders', v_orders,
    'running_bill', v_running_bill
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.update_order_status(
  p_order_id uuid,
  p_status text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.orders;
BEGIN
  IF p_status NOT IN ('received', 'in_kitchen', 'delivered') THEN
    RAISE EXCEPTION 'Invalid order status: %', p_status;
  END IF;

  UPDATE public.orders
  SET
    status = p_status,
    updated_at = now(),
    delivered_at = CASE WHEN p_status = 'delivered' THEN COALESCE(delivered_at, now()) ELSE NULL END
  WHERE id = p_order_id
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  RETURN to_jsonb(v_row);
END;
$$;

CREATE OR REPLACE FUNCTION public.manage_table_session(
  p_table_code text,
  p_action text,
  p_guest_count integer DEFAULT 2,
  p_guest_name text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_table text := upper(trim(COALESCE(p_table_code, 'T01')));
  v_guests integer := GREATEST(1, LEAST(COALESCE(p_guest_count, 2), 20));
  v_session public.table_sessions;
BEGIN
  IF p_action = 'seat' THEN
    SELECT * INTO v_session
    FROM public.table_sessions
    WHERE table_code = v_clean_table AND status = 'active'
    ORDER BY seated_at DESC
    LIMIT 1;

    IF v_session.id IS NULL THEN
      INSERT INTO public.table_sessions (table_code, guest_count, guest_name, status)
      VALUES (v_clean_table, v_guests, NULLIF(trim(COALESCE(p_guest_name, '')), ''), 'active')
      RETURNING * INTO v_session;
    ELSE
      UPDATE public.table_sessions
      SET guest_count = v_guests,
          guest_name = COALESCE(NULLIF(trim(COALESCE(p_guest_name, '')), ''), guest_name)
      WHERE id = v_session.id
      RETURNING * INTO v_session;
    END IF;

    RETURN to_jsonb(v_session);
  ELSIF p_action = 'vacate' THEN
    UPDATE public.orders
    SET status = 'delivered',
        delivered_at = COALESCE(delivered_at, now()),
        updated_at = now()
    WHERE table_code = v_clean_table
      AND session_id IN (
        SELECT id FROM public.table_sessions
        WHERE table_code = v_clean_table AND status = 'active'
      )
      AND deleted_at IS NULL
      AND status <> 'delivered';

    UPDATE public.table_sessions
    SET status = 'vacated', vacated_at = now()
    WHERE table_code = v_clean_table AND status = 'active'
    RETURNING * INTO v_session;

    RETURN jsonb_build_object('ok', true, 'table_code', v_clean_table, 'action', 'vacate');
  ELSE
    RAISE EXCEPTION 'Invalid action: %', p_action;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_menu_item(
  p_item_id text,
  p_price numeric DEFAULT NULL,
  p_in_stock boolean DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item public.menu_items;
BEGIN
  UPDATE public.menu_items
  SET
    price = COALESCE(p_price, price),
    in_stock = COALESCE(p_in_stock, in_stock),
    updated_at = now()
  WHERE id = p_item_id
  RETURNING * INTO v_item;

  IF v_item.id IS NULL THEN
    RAISE EXCEPTION 'Menu item not found: %', p_item_id;
  END IF;

  RETURN to_jsonb(v_item);
END;
$$;

GRANT EXECUTE ON FUNCTION public.place_table_order(text, integer, jsonb, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.customer_get_table_state(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_order_status(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.manage_table_session(text, text, integer, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_menu_item(text, numeric, boolean) TO anon, authenticated;
