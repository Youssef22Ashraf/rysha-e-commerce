ALTER TABLE "order_event" DROP CONSTRAINT "order_event_kind";--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "request_print" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "keeps_rest" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "expense" ADD CONSTRAINT "expense_spent_on" CHECK ("expense"."spent_on" between '2000-01-01' and "expense"."created_at" + interval '1 day');--> statement-breakpoint
ALTER TABLE "order_event" ADD CONSTRAINT "order_event_kind" CHECK ("order_event"."kind" in ('placed', 'step', 'note', 'payment', 'payment-undone', 'rest-kept', 'details'));--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_keeps_rest" CHECK (not "orders"."keeps_rest" or "orders"."step" in ('cancelled', 'returned'));--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_placed_at" CHECK ("orders"."placed_at" between '2000-01-01' and "orders"."created_at" + interval '1 day');--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_paid_on" CHECK ("payment"."paid_on" between '2000-01-01' and "payment"."created_at" + interval '1 day');--> statement-breakpoint
-- The shop itself may only change what it has to, so each new column needs its own permission.
GRANT UPDATE (keeps_rest) ON orders TO shop_app;
