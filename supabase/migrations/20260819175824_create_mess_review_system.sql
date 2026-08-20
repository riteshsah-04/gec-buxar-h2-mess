/*
# GEC Buxar H2 Mess Review System — Schema

## Overview
Creates the full data model for the hostel mess feedback system. Students log in with
Hostel ID + Room Number (no email/password). Admins log in with a separate admin username +
password validated by an edge function using the service role.

## Tables

### students
- `id` (uuid, PK) — links to auth.users
- `hostel_id` (text, unique) — e.g. "H2-045"
- `room_number` (text)
- `name` (text) — internal only, not shown publicly
- `created_at` (timestamptz)

### admin_credentials
- `id` (uuid, PK)
- `username` (text, unique)
- `password_hash` (text)
- `role` (text) — 'manager' | 'warden'
- `created_at` (timestamptz)

### reviews
- `id` (uuid, PK)
- `student_id` (uuid, FK students.id, defaults to auth.uid())
- `meal_date` (date)
- `day_of_week` (text)
- `meal` (text) — breakfast|lunch|snack|dinner
- `taste`, `quantity`, `hygiene`, `timing` (int 1-5)
- `comment` (text)
- `is_urgent` (boolean)
- `created_at`
- UNIQUE (student_id, meal_date, meal)

### review_replies
- `id` (uuid, PK)
- `review_id` (uuid, FK reviews.id CASCADE)
- `admin_id` (uuid, FK admin_credentials.id)
- `body` (text)
- `created_at`

## Security (RLS)
- students: owner-scoped CRUD.
- admin_credentials: no anon/authenticated policies (service role only).
- reviews: SELECT open to authenticated (anonymous public view); INSERT/UPDATE/DELETE owner-scoped.
- review_replies: SELECT open to authenticated; writes via service role (edge function).

## Notes
1. Admin actions go through an edge function using the service role key.
2. Student names are never joined in public review queries, keeping reviews anonymous.
3. Unique constraint prevents duplicate reviews (one per student per meal per day).
*/

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  hostel_id text UNIQUE NOT NULL,
  room_number text NOT NULL,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_student" ON students;
CREATE POLICY "select_own_student" ON students FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_student" ON students;
CREATE POLICY "insert_own_student" ON students FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_student" ON students;
CREATE POLICY "update_own_student" ON students FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS admin_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'manager',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admin_credentials ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES students(id) ON DELETE CASCADE,
  meal_date date NOT NULL,
  day_of_week text NOT NULL,
  meal text NOT NULL CHECK (meal IN ('breakfast','lunch','snack','dinner')),
  taste int NOT NULL CHECK (taste BETWEEN 1 AND 5),
  quantity int NOT NULL CHECK (quantity BETWEEN 1 AND 5),
  hygiene int NOT NULL CHECK (hygiene BETWEEN 1 AND 5),
  timing int NOT NULL CHECK (timing BETWEEN 1 AND 5),
  comment text DEFAULT '',
  is_urgent boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE (student_id, meal_date, meal)
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_reviews_authenticated" ON reviews;
CREATE POLICY "select_reviews_authenticated" ON reviews FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_review" ON reviews;
CREATE POLICY "insert_own_review" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "update_own_review" ON reviews;
CREATE POLICY "update_own_review" ON reviews FOR UPDATE
  TO authenticated USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "delete_own_review" ON reviews;
CREATE POLICY "delete_own_review" ON reviews FOR DELETE
  TO authenticated USING (auth.uid() = student_id);

CREATE INDEX IF NOT EXISTS idx_reviews_meal_date ON reviews(meal_date);
CREATE INDEX IF NOT EXISTS idx_reviews_meal ON reviews(meal);
CREATE INDEX IF NOT EXISTS idx_reviews_urgent ON reviews(is_urgent) WHERE is_urgent = true;
CREATE INDEX IF NOT EXISTS idx_reviews_created ON reviews(created_at DESC);

CREATE TABLE IF NOT EXISTS review_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  admin_id uuid REFERENCES admin_credentials(id) ON DELETE SET NULL,
  body text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE review_replies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_replies_authenticated" ON review_replies;
CREATE POLICY "select_replies_authenticated" ON review_replies FOR SELECT
  TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_replies_review ON review_replies(review_id);