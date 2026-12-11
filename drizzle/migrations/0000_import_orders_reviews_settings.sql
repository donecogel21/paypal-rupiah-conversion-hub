CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Roles
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own profile or admin" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Insert own profile" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());
CREATE POLICY "Update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, whatsapp)
  VALUES (
    NEW.id,
    left(coalesce(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', ''), 120),
    left(coalesce(NEW.raw_user_meta_data ->> 'whatsapp', ''), 30)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Top up orders
CREATE TABLE public.transactions (
  id text PRIMARY KEY,
  user_id uuid,
  customer_name text NOT NULL,
  whatsapp text NOT NULL,
  paypal_email text NOT NULL,
  payment_method text NOT NULL,
  amount_usd numeric(12,2) NOT NULL CHECK (amount_usd > 0),
  rate_idr integer NOT NULL CHECK (rate_idr > 0),
  total_idr bigint NOT NULL CHECK (total_idr > 0),
  status text NOT NULL DEFAULT 'Menunggu Pembayaran'
    CHECK (status IN ('Menunggu Pembayaran', 'Memvalidasi Pembayaran', 'Selesai', 'Dibatalkan')),
  admin_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX transactions_user_id_idx ON public.transactions (user_id);
CREATE INDEX transactions_created_at_idx ON public.transactions (created_at DESC);
CREATE INDEX transactions_status_idx ON public.transactions (status);
GRANT SELECT, UPDATE ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own orders or admin" ON public.transactions FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin updates orders" ON public.transactions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER transactions_set_updated_at BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Anyone may place an order; the row is written here so status, owner and total cannot be forged.
CREATE OR REPLACE FUNCTION public.create_order(
  p_name text, p_whatsapp text, p_paypal_email text, p_payment_method text,
  p_amount_usd numeric, p_rate_idr integer
) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id text;
BEGIN
  IF p_amount_usd IS NULL OR p_amount_usd <= 0 OR p_amount_usd > 100000 THEN
    RAISE EXCEPTION 'Nominal tidak valid';
  END IF;
  IF p_rate_idr IS NULL OR p_rate_idr <= 0 OR p_rate_idr > 1000000 THEN
    RAISE EXCEPTION 'Rate tidak valid';
  END IF;
  IF length(trim(coalesce(p_name, ''))) < 2 OR length(p_name) > 120 THEN
    RAISE EXCEPTION 'Nama tidak valid';
  END IF;
  IF trim(coalesce(p_whatsapp, '')) !~ '^\+?[0-9 -]{8,20}$' THEN
    RAISE EXCEPTION 'Nomor WhatsApp tidak valid';
  END IF;
  IF length(p_paypal_email) > 254 OR trim(coalesce(p_paypal_email, '')) !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Email PayPal tidak valid';
  END IF;
  IF length(trim(coalesce(p_payment_method, ''))) < 2 OR length(p_payment_method) > 40 THEN
    RAISE EXCEPTION 'Metode pembayaran tidak valid';
  END IF;
  LOOP
    v_id := 'TC-' || upper(substr(md5(gen_random_uuid()::text), 1, 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.transactions WHERE id = v_id);
  END LOOP;
  INSERT INTO public.transactions (id, user_id, customer_name, whatsapp, paypal_email, payment_method, amount_usd, rate_idr, total_idr)
  VALUES (v_id, auth.uid(), trim(p_name), trim(p_whatsapp), lower(trim(p_paypal_email)), trim(p_payment_method),
          round(p_amount_usd, 2), p_rate_idr, round(round(p_amount_usd, 2) * p_rate_idr));
  RETURN v_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.create_order(text, text, text, text, numeric, integer) FROM public;
GRANT EXECUTE ON FUNCTION public.create_order(text, text, text, text, numeric, integer) TO anon, authenticated, service_role;

-- Anyone holding an order ID may see its progress; contact details stay hidden.
CREATE OR REPLACE FUNCTION public.track_order(p_id text)
RETURNS TABLE (id text, status text, amount_usd numeric, total_idr bigint, payment_method text,
               paypal_email_masked text, admin_note text, created_at timestamptz, updated_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.id, t.status, t.amount_usd, t.total_idr, t.payment_method,
         left(t.paypal_email, 2) || '***@' || split_part(t.paypal_email, '@', 2),
         t.admin_note, t.created_at, t.updated_at
  FROM public.transactions t
  WHERE t.id = upper(trim(p_id))
$$;
REVOKE EXECUTE ON FUNCTION public.track_order(text) FROM public;
GRANT EXECUTE ON FUNCTION public.track_order(text) TO anon, authenticated, service_role;

-- Reviews
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  name text NOT NULL CHECK (length(name) BETWEEN 2 AND 80),
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  payment_method text NOT NULL DEFAULT '' CHECK (length(payment_method) <= 40),
  comment text NOT NULL CHECK (length(comment) BETWEEN 5 AND 600),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reviews_status_created_idx ON public.reviews (status, created_at DESC);
CREATE INDEX reviews_user_id_idx ON public.reviews (user_id);
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads approved reviews" ON public.reviews FOR SELECT TO anon, authenticated
  USING (status = 'approved');
CREATE POLICY "Read own reviews or admin" ON public.reviews FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Customers submit pending reviews" ON public.reviews FOR INSERT TO authenticated
  WITH CHECK ((user_id = auth.uid() AND status = 'pending') OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin updates reviews" ON public.reviews FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin deletes reviews" ON public.reviews FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.review_stats()
RETURNS TABLE (total bigint, average numeric)
LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT count(*), coalesce(round(avg(rating), 1), 0) FROM public.reviews WHERE status = 'approved'
$$;
GRANT EXECUTE ON FUNCTION public.review_stats() TO anon, authenticated, service_role;

ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;
ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;

CREATE TABLE public.admin_emails (
  email text PRIMARY KEY
);
GRANT ALL ON public.admin_emails TO service_role;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_emails (email) VALUES ('makakxy@gmail.com');

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, whatsapp)
  VALUES (
    NEW.id,
    left(coalesce(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', ''), 120),
    left(coalesce(NEW.raw_user_meta_data ->> 'whatsapp', ''), 30)
  )
  ON CONFLICT (id) DO NOTHING;
  IF EXISTS (SELECT 1 FROM public.admin_emails a WHERE a.email = lower(NEW.email)) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;

ALTER TABLE public.transactions
  ADD COLUMN service text NOT NULL DEFAULT 'topup' CHECK (service IN ('topup', 'convert')),
  ADD COLUMN payout_account text NOT NULL DEFAULT '' CHECK (length(payout_account) <= 60);

CREATE OR REPLACE FUNCTION public.create_convert_order(
  p_name text, p_whatsapp text, p_paypal_email text, p_payout_method text, p_payout_account text,
  p_amount_usd numeric, p_rate_idr integer
) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id text;
BEGIN
  IF p_amount_usd IS NULL OR p_amount_usd <= 0 OR p_amount_usd > 100000 THEN
    RAISE EXCEPTION 'Nominal tidak valid';
  END IF;
  IF p_rate_idr IS NULL OR p_rate_idr <= 0 OR p_rate_idr > 1000000 THEN
    RAISE EXCEPTION 'Rate tidak valid';
  END IF;
  IF length(trim(coalesce(p_name, ''))) < 2 OR length(p_name) > 120 THEN
    RAISE EXCEPTION 'Nama tidak valid';
  END IF;
  IF trim(coalesce(p_whatsapp, '')) !~ '^\+?[0-9 -]{8,20}$' THEN
    RAISE EXCEPTION 'Nomor WhatsApp tidak valid';
  END IF;
  IF length(p_paypal_email) > 254 OR trim(coalesce(p_paypal_email, '')) !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Email PayPal tidak valid';
  END IF;
  IF length(trim(coalesce(p_payout_method, ''))) < 2 OR length(p_payout_method) > 40 THEN
    RAISE EXCEPTION 'Metode pencairan tidak valid';
  END IF;
  IF trim(coalesce(p_payout_account, '')) !~ '^[0-9 -]{5,30}$' THEN
    RAISE EXCEPTION 'Nomor rekening tidak valid';
  END IF;
  LOOP
    v_id := 'TC-' || upper(substr(md5(gen_random_uuid()::text), 1, 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.transactions WHERE id = v_id);
  END LOOP;
  INSERT INTO public.transactions (id, user_id, service, customer_name, whatsapp, paypal_email, payment_method, payout_account, amount_usd, rate_idr, total_idr)
  VALUES (v_id, auth.uid(), 'convert', trim(p_name), trim(p_whatsapp), lower(trim(p_paypal_email)), trim(p_payout_method), trim(p_payout_account),
          round(p_amount_usd, 2), p_rate_idr, round(round(p_amount_usd, 2) * p_rate_idr));
  RETURN v_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.create_convert_order(text, text, text, text, text, numeric, integer) FROM public;
GRANT EXECUTE ON FUNCTION public.create_convert_order(text, text, text, text, text, numeric, integer) TO anon, authenticated, service_role;

DROP FUNCTION public.track_order(text);
CREATE FUNCTION public.track_order(p_id text)
RETURNS TABLE (id text, service text, status text, amount_usd numeric, total_idr bigint, payment_method text,
               paypal_email_masked text, admin_note text, created_at timestamptz, updated_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.id, t.service, t.status, t.amount_usd, t.total_idr, t.payment_method,
         left(t.paypal_email, 2) || '***@' || split_part(t.paypal_email, '@', 2),
         t.admin_note, t.created_at, t.updated_at
  FROM public.transactions t
  WHERE t.id = upper(trim(p_id))
$$;
REVOKE EXECUTE ON FUNCTION public.track_order(text) FROM public;
GRANT EXECUTE ON FUNCTION public.track_order(text) TO anon, authenticated, service_role;

CREATE TABLE public.settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  topup_rate integer NOT NULL CHECK (topup_rate > 0 AND topup_rate <= 1000000),
  convert_rate_small integer NOT NULL CHECK (convert_rate_small > 0 AND convert_rate_small <= 1000000),
  convert_rate_large integer CHECK (convert_rate_large IS NULL OR (convert_rate_large > 0 AND convert_rate_large <= 1000000)),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.settings TO anon, authenticated;
GRANT UPDATE ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads rates" ON public.settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin updates rates" ON public.settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER settings_set_updated_at BEFORE UPDATE ON public.settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
INSERT INTO public.settings (id, topup_rate, convert_rate_small, convert_rate_large) VALUES (true, 18500, 14000, NULL);

ALTER TABLE public.transactions DROP CONSTRAINT transactions_rate_idr_check;
ALTER TABLE public.transactions DROP CONSTRAINT transactions_total_idr_check;
ALTER TABLE public.transactions ADD CONSTRAINT transactions_rate_idr_check CHECK (rate_idr >= 0);
ALTER TABLE public.transactions ADD CONSTRAINT transactions_total_idr_check CHECK (total_idr >= 0);

-- The rate always comes from settings; the p_rate_idr argument is kept for compatibility and ignored.
CREATE OR REPLACE FUNCTION public.create_order(
  p_name text, p_whatsapp text, p_paypal_email text, p_payment_method text,
  p_amount_usd numeric, p_rate_idr integer
) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id text;
  v_rate integer;
BEGIN
  SELECT topup_rate INTO v_rate FROM public.settings WHERE id;
  IF v_rate IS NULL THEN RAISE EXCEPTION 'Rate belum diatur'; END IF;
  IF p_amount_usd IS NULL OR p_amount_usd <= 0 OR p_amount_usd > 100000 THEN
    RAISE EXCEPTION 'Nominal tidak valid';
  END IF;
  IF length(trim(coalesce(p_name, ''))) < 2 OR length(p_name) > 120 THEN
    RAISE EXCEPTION 'Nama tidak valid';
  END IF;
  IF trim(coalesce(p_whatsapp, '')) !~ '^\+?[0-9 -]{8,20}$' THEN
    RAISE EXCEPTION 'Nomor WhatsApp tidak valid';
  END IF;
  IF length(p_paypal_email) > 254 OR trim(coalesce(p_paypal_email, '')) !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Email PayPal tidak valid';
  END IF;
  IF length(trim(coalesce(p_payment_method, ''))) < 2 OR length(p_payment_method) > 40 THEN
    RAISE EXCEPTION 'Metode pembayaran tidak valid';
  END IF;
  LOOP
    v_id := 'TC-' || upper(substr(md5(gen_random_uuid()::text), 1, 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.transactions WHERE id = v_id);
  END LOOP;
  INSERT INTO public.transactions (id, user_id, customer_name, whatsapp, paypal_email, payment_method, amount_usd, rate_idr, total_idr)
  VALUES (v_id, auth.uid(), trim(p_name), trim(p_whatsapp), lower(trim(p_paypal_email)), trim(p_payment_method),
          round(p_amount_usd, 2), v_rate, round(round(p_amount_usd, 2) * v_rate));
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.create_convert_order(
  p_name text, p_whatsapp text, p_paypal_email text, p_payout_method text, p_payout_account text,
  p_amount_usd numeric, p_rate_idr integer
) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id text;
  v_rate integer;
BEGIN
  IF p_amount_usd IS NULL OR p_amount_usd <= 0 OR p_amount_usd > 100000 THEN
    RAISE EXCEPTION 'Nominal tidak valid';
  END IF;
  -- From $100 the rate is the large-amount rate; when the admin has not set one it stays 0 until confirmed.
  SELECT CASE WHEN p_amount_usd >= 100 THEN coalesce(convert_rate_large, 0) ELSE convert_rate_small END
    INTO v_rate FROM public.settings WHERE id;
  IF v_rate IS NULL THEN RAISE EXCEPTION 'Rate belum diatur'; END IF;
  IF length(trim(coalesce(p_name, ''))) < 2 OR length(p_name) > 120 THEN
    RAISE EXCEPTION 'Nama tidak valid';
  END IF;
  IF trim(coalesce(p_whatsapp, '')) !~ '^\+?[0-9 -]{8,20}$' THEN
    RAISE EXCEPTION 'Nomor WhatsApp tidak valid';
  END IF;
  IF length(p_paypal_email) > 254 OR trim(coalesce(p_paypal_email, '')) !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Email PayPal tidak valid';
  END IF;
  IF length(trim(coalesce(p_payout_method, ''))) < 2 OR length(p_payout_method) > 40 THEN
    RAISE EXCEPTION 'Metode pencairan tidak valid';
  END IF;
  IF trim(coalesce(p_payout_account, '')) !~ '^[0-9 -]{5,30}$' THEN
    RAISE EXCEPTION 'Nomor rekening tidak valid';
  END IF;
  LOOP
    v_id := 'TC-' || upper(substr(md5(gen_random_uuid()::text), 1, 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.transactions WHERE id = v_id);
  END LOOP;
  INSERT INTO public.transactions (id, user_id, service, customer_name, whatsapp, paypal_email, payment_method, payout_account, amount_usd, rate_idr, total_idr)
  VALUES (v_id, auth.uid(), 'convert', trim(p_name), trim(p_whatsapp), lower(trim(p_paypal_email)), trim(p_payout_method), trim(p_payout_account),
          round(p_amount_usd, 2), v_rate, round(round(p_amount_usd, 2) * v_rate));
  RETURN v_id;
END $$;

