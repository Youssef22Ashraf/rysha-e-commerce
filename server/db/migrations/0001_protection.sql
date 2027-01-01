-- What the running shop may do. The tables belong to the role that runs the migrations, and the shop uses shop_app.
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'shop_app') THEN CREATE ROLE shop_app NOLOGIN; END IF;
END $$;
--> statement-breakpoint
INSERT INTO shop_state (id) VALUES (1);
--> statement-breakpoint
-- The history of changes only grows.
CREATE FUNCTION audit_log_only_grows() RETURNS trigger LANGUAGE plpgsql AS
$$ BEGIN RAISE EXCEPTION 'audit_log only grows'; END $$;
--> statement-breakpoint
CREATE TRIGGER audit_log_only_grows BEFORE UPDATE OR DELETE OR TRUNCATE ON audit_log
  FOR EACH STATEMENT EXECUTE FUNCTION audit_log_only_grows();
--> statement-breakpoint
-- The shop always keeps somebody who can let others in, also when two owners remove each other at the same moment.
CREATE FUNCTION keep_one_owner() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.role = 'owner' AND OLD.active AND NOT (NEW.role = 'owner' AND NEW.active) THEN
    PERFORM pg_advisory_xact_lock(1);
    IF NOT EXISTS (SELECT FROM person WHERE id <> OLD.id AND role = 'owner' AND active) THEN
      RAISE EXCEPTION 'last owner' USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER keep_one_owner BEFORE UPDATE OF role, active ON person
  FOR EACH ROW EXECUTE FUNCTION keep_one_owner();
--> statement-breakpoint
-- Stock, money and steps change only in the strict mode, in which PostgreSQL stops one of two people who meet.
CREATE FUNCTION only_strict() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF current_setting('transaction_isolation') <> 'serializable' THEN
    RAISE EXCEPTION '% changes only through the gate', TG_TABLE_NAME;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER only_strict BEFORE UPDATE OF available ON piece_size
  FOR EACH ROW EXECUTE FUNCTION only_strict();
--> statement-breakpoint
CREATE TRIGGER only_strict BEFORE INSERT OR UPDATE OF step ON orders
  FOR EACH ROW EXECUTE FUNCTION only_strict();
--> statement-breakpoint
CREATE TRIGGER only_strict BEFORE INSERT OR UPDATE ON payment
  FOR EACH ROW EXECUTE FUNCTION only_strict();
--> statement-breakpoint
GRANT USAGE ON SCHEMA public TO shop_app;
--> statement-breakpoint
GRANT SELECT ON ALL TABLES IN SCHEMA public TO shop_app;
--> statement-breakpoint
GRANT INSERT ON person, account, audit_log, category, piece, piece_size, orders, order_contact, order_line, order_event,
  payment, expense TO shop_app;
--> statement-breakpoint
GRANT INSERT, UPDATE, DELETE ON session, two_factor, verification, rate_limit, invitation TO shop_app;
--> statement-breakpoint
GRANT UPDATE ON person, account, category, piece, piece_size, order_contact TO shop_app;
--> statement-breakpoint
-- Nobody can change the number, the currency or the amounts of an order, or the amount of a payment. The database refuses.
GRANT UPDATE (step, end_reason, due_on, courier, tracking_number, updated_at) ON orders TO shop_app;
--> statement-breakpoint
GRANT UPDATE (stock_returned_at) ON order_line TO shop_app;
--> statement-breakpoint
GRANT UPDATE (undone_at, undone_by) ON payment, expense TO shop_app;
