CREATE TABLE "expense" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_key" uuid NOT NULL,
	"spent_on" date NOT NULL,
	"kind" text NOT NULL,
	"amount" integer NOT NULL,
	"currency" text NOT NULL,
	"note" text,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"undone_at" timestamp with time zone,
	"undone_by" uuid,
	CONSTRAINT "expense_requestKey_unique" UNIQUE("request_key"),
	CONSTRAINT "expense_kind" CHECK ("expense"."kind" in ('materials', 'frames', 'delivery', 'advertising', 'wages', 'fees', 'tools', 'other')),
	CONSTRAINT "expense_amount" CHECK ("expense"."amount" > 0),
	CONSTRAINT "expense_currency" CHECK ("expense"."currency" in ('EGP', 'USD')),
	CONSTRAINT "expense_undone" CHECK (("expense"."undone_at" is null) = ("expense"."undone_by" is null))
);
--> statement-breakpoint
CREATE TABLE "order_contact" (
	"order_id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"phone" text,
	"address" text,
	"note" text,
	CONSTRAINT "order_contact_name" CHECK ("order_contact"."name" <> ''),
	CONSTRAINT "order_contact_phone" CHECK ("order_contact"."phone" ~ '^\+[1-9][0-9]{6,14}$')
);
--> statement-breakpoint
CREATE TABLE "order_event" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "order_event_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"order_id" uuid NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"actor_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"step" text,
	"note" text,
	CONSTRAINT "order_event_kind" CHECK ("order_event"."kind" in ('placed', 'step', 'note', 'payment', 'payment-undone', 'details')),
	CONSTRAINT "order_event_step" CHECK ("order_event"."step" in ('new', 'confirmed', 'preparing', 'ready', 'sent', 'delivered', 'cancelled', 'returned')),
	CONSTRAINT "order_event_has_step" CHECK (("order_event"."kind" in ('placed', 'step')) = ("order_event"."step" is not null))
);
--> statement-breakpoint
CREATE TABLE "order_line" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"position" smallint NOT NULL,
	"category_id" uuid NOT NULL,
	"piece_id" uuid,
	"size_id" uuid,
	"title_en" text NOT NULL,
	"title_ar" text NOT NULL,
	"width_cm" integer,
	"height_cm" integer,
	"papyrus" text,
	"cartouche_name" text,
	"quantity" integer NOT NULL,
	"unit_price" integer NOT NULL,
	"total" integer GENERATED ALWAYS AS (unit_price * quantity) STORED NOT NULL,
	"from_stock" boolean DEFAULT false NOT NULL,
	"stock_returned_at" timestamp with time zone,
	CONSTRAINT "order_line_title" CHECK ("order_line"."title_en" <> '' and "order_line"."title_ar" <> ''),
	CONSTRAINT "order_line_piece" CHECK (("order_line"."piece_id" is null) = ("order_line"."size_id" is null)),
	CONSTRAINT "order_line_size" CHECK (("order_line"."width_cm" is null) = ("order_line"."height_cm" is null)),
	CONSTRAINT "order_line_papyrus" CHECK ("order_line"."papyrus" in ('natural', 'aged')),
	CONSTRAINT "order_line_cartouche" CHECK (char_length("order_line"."cartouche_name") between 1 and 40),
	CONSTRAINT "order_line_quantity" CHECK ("order_line"."quantity" between 1 and 10000),
	CONSTRAINT "order_line_price" CHECK ("order_line"."unit_price" >= 0),
	CONSTRAINT "order_line_stock" CHECK ("order_line"."stock_returned_at" is null or "order_line"."from_stock")
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" text NOT NULL,
	"request_key" uuid NOT NULL,
	"channel" text NOT NULL,
	"currency" text NOT NULL,
	"country" char(2) NOT NULL,
	"region" text,
	"subtotal" integer NOT NULL,
	"delivery_fee" integer NOT NULL,
	"total" integer GENERATED ALWAYS AS (subtotal + delivery_fee) STORED NOT NULL,
	"step" text NOT NULL,
	"end_reason" text,
	"placed_at" timestamp with time zone NOT NULL,
	"due_on" date,
	"courier" text,
	"tracking_number" text,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_number_unique" UNIQUE("number"),
	CONSTRAINT "orders_requestKey_unique" UNIQUE("request_key"),
	CONSTRAINT "orders_number" CHECK ("orders"."number" ~ '^[1-9][0-9]{7}$'),
	CONSTRAINT "orders_channel" CHECK ("orders"."channel" in ('instagram', 'whatsapp', 'facebook', 'website', 'workshop', 'market', 'other')),
	CONSTRAINT "orders_currency" CHECK ("orders"."currency" in ('EGP', 'USD')),
	CONSTRAINT "orders_country" CHECK ("orders"."country" ~ '^[A-Z]{2}$'),
	CONSTRAINT "orders_region" CHECK ("orders"."region" is null or "orders"."country" = 'EG'),
	CONSTRAINT "orders_subtotal" CHECK ("orders"."subtotal" > 0),
	CONSTRAINT "orders_delivery_fee" CHECK ("orders"."delivery_fee" >= 0),
	CONSTRAINT "orders_step" CHECK ("orders"."step" in ('new', 'confirmed', 'preparing', 'ready', 'sent', 'delivered', 'cancelled', 'returned')),
	CONSTRAINT "orders_end_reason" CHECK (("orders"."step" in ('cancelled', 'returned')) = ("orders"."end_reason" is not null))
);
--> statement-breakpoint
CREATE TABLE "payment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_key" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"method" text NOT NULL,
	"amount" integer NOT NULL,
	"paid_on" date NOT NULL,
	"reference" text,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"undone_at" timestamp with time zone,
	"undone_by" uuid,
	CONSTRAINT "payment_requestKey_unique" UNIQUE("request_key"),
	CONSTRAINT "payment_kind" CHECK ("payment"."kind" in ('in', 'back')),
	CONSTRAINT "payment_method" CHECK ("payment"."method" in ('cash', 'instapay', 'wallet', 'bank', 'card')),
	CONSTRAINT "payment_amount" CHECK ("payment"."amount" > 0),
	CONSTRAINT "payment_undone" CHECK (("payment"."undone_at" is null) = ("payment"."undone_by" is null))
);
--> statement-breakpoint
CREATE TABLE "shop_state" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"is_example" boolean DEFAULT false NOT NULL,
	CONSTRAINT "shop_state_one_row" CHECK ("shop_state"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "account" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"password" text,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"scope" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "account_userId_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "audit_log_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"source" text NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"subject_id" uuid,
	"subject" text,
	"before" jsonb,
	"after" jsonb,
	CONSTRAINT "audit_log_source" CHECK ("audit_log"."source" in ('dashboard', 'sign-in', 'script')),
	CONSTRAINT "audit_log_actor" CHECK ("audit_log"."source" <> 'dashboard' or "audit_log"."actor_id" is not null)
);
--> statement-breakpoint
CREATE TABLE "invitation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"purpose" text NOT NULL,
	"token_hash" text NOT NULL,
	"email" text,
	"role" text,
	"person_id" uuid,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	CONSTRAINT "invitation_tokenHash_unique" UNIQUE("token_hash"),
	CONSTRAINT "invitation_purpose" CHECK ("invitation"."purpose" in ('join', 'reset')),
	CONSTRAINT "invitation_token" CHECK ("invitation"."token_hash" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "invitation_email" CHECK ("invitation"."email" = lower("invitation"."email")),
	CONSTRAINT "invitation_role" CHECK ("invitation"."role" in ('owner', 'staff', 'artist')),
	CONSTRAINT "invitation_expires" CHECK ("invitation"."expires_at" > "invitation"."created_at"),
	CONSTRAINT "invitation_fields" CHECK (case "invitation"."purpose" when 'join' then num_nulls("invitation"."email", "invitation"."role") = 0 and "invitation"."person_id" is null else "invitation"."person_id" is not null and num_nonnulls("invitation"."email", "invitation"."role") = 0 end)
);
--> statement-breakpoint
CREATE TABLE "person" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"two_factor_enabled" boolean DEFAULT false NOT NULL,
	"role" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "person_email_unique" UNIQUE("email"),
	CONSTRAINT "person_name" CHECK (char_length("person"."name") between 1 and 80),
	CONSTRAINT "person_email" CHECK ("person"."email" = lower("person"."email")),
	CONSTRAINT "person_role" CHECK ("person"."role" in ('owner', 'staff', 'artist'))
);
--> statement-breakpoint
CREATE TABLE "rate_limit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	"last_request" bigint NOT NULL,
	CONSTRAINT "rate_limit_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"second_factor_at" timestamp with time zone,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "two_factor" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"secret" text NOT NULL,
	"backup_codes" text NOT NULL,
	"verified" boolean DEFAULT true,
	"failed_verification_count" integer DEFAULT 0,
	"locked_until" timestamp with time zone,
	CONSTRAINT "two_factor_userId_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "category" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name_en" text NOT NULL,
	"name_ar" text NOT NULL,
	"colour" smallint NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "category_slug_unique" UNIQUE("slug"),
	CONSTRAINT "category_slug" CHECK ("category"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "category_names" CHECK ("category"."name_en" <> '' and "category"."name_ar" <> ''),
	CONSTRAINT "category_colour" CHECK ("category"."colour" between 0 and 6)
);
--> statement-breakpoint
CREATE TABLE "piece" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"category_id" uuid NOT NULL,
	"name_en" text NOT NULL,
	"name_ar" text NOT NULL,
	"photo" text,
	"takes_name" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "piece_slug_unique" UNIQUE("slug"),
	CONSTRAINT "piece_slug" CHECK ("piece"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "piece_names" CHECK ("piece"."name_en" <> '' and "piece"."name_ar" <> ''),
	CONSTRAINT "piece_photo" CHECK ("piece"."photo" ~ '^/products/[a-z0-9-]+\.(jpg|png|webp)$')
);
--> statement-breakpoint
CREATE TABLE "piece_size" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"piece_id" uuid NOT NULL,
	"width_cm" integer NOT NULL,
	"height_cm" integer NOT NULL,
	"price_egp" integer,
	"price_usd" integer,
	"available" integer,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "piece_size_once" UNIQUE("piece_id","width_cm","height_cm"),
	CONSTRAINT "piece_size_cm" CHECK ("piece_size"."width_cm" between 1 and 500 and "piece_size"."height_cm" between 1 and 500),
	CONSTRAINT "piece_size_price_egp" CHECK ("piece_size"."price_egp" > 0),
	CONSTRAINT "piece_size_price_usd" CHECK ("piece_size"."price_usd" > 0),
	CONSTRAINT "piece_size_available" CHECK ("piece_size"."available" >= 0)
);
--> statement-breakpoint
ALTER TABLE "expense" ADD CONSTRAINT "expense_created_by_person_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expense" ADD CONSTRAINT "expense_undone_by_person_id_fk" FOREIGN KEY ("undone_by") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_contact" ADD CONSTRAINT "order_contact_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_event" ADD CONSTRAINT "order_event_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_event" ADD CONSTRAINT "order_event_actor_id_person_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_line" ADD CONSTRAINT "order_line_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_line" ADD CONSTRAINT "order_line_category_id_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."category"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_line" ADD CONSTRAINT "order_line_piece_id_piece_id_fk" FOREIGN KEY ("piece_id") REFERENCES "public"."piece"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_line" ADD CONSTRAINT "order_line_size_id_piece_size_id_fk" FOREIGN KEY ("size_id") REFERENCES "public"."piece_size"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_created_by_person_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_created_by_person_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_undone_by_person_id_fk" FOREIGN KEY ("undone_by") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_person_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."person"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_actor_id_person_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_created_by_person_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_person_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."person"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "two_factor" ADD CONSTRAINT "two_factor_user_id_person_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."person"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "piece" ADD CONSTRAINT "piece_category_id_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."category"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "piece_size" ADD CONSTRAINT "piece_size_piece_id_piece_id_fk" FOREIGN KEY ("piece_id") REFERENCES "public"."piece"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "expense_by_day" ON "expense" USING btree ("spent_on");--> statement-breakpoint
CREATE INDEX "order_contact_by_phone" ON "order_contact" USING btree ("phone");--> statement-breakpoint
CREATE INDEX "order_event_by_order" ON "order_event" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "order_line_by_order" ON "order_line" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "order_line_by_piece" ON "order_line" USING btree ("piece_id");--> statement-breakpoint
CREATE INDEX "orders_by_time" ON "orders" USING btree ("placed_at");--> statement-breakpoint
CREATE INDEX "orders_by_step" ON "orders" USING btree ("step");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_reference_once" ON "payment" USING btree ("method","reference") WHERE "payment"."reference" is not null and "payment"."undone_at" is null and "payment"."kind" = 'in';--> statement-breakpoint
CREATE INDEX "payment_by_order" ON "payment" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "payment_by_day" ON "payment" USING btree ("paid_on");--> statement-breakpoint
CREATE INDEX "audit_log_by_subject" ON "audit_log" USING btree ("subject_id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_invitation_to_join" ON "invitation" USING btree ("email") WHERE "invitation"."used_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_invitation_to_reset" ON "invitation" USING btree ("person_id") WHERE "invitation"."used_at" is null;--> statement-breakpoint
CREATE INDEX "session_by_user" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_by_identifier" ON "verification" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "piece_by_category" ON "piece" USING btree ("category_id");