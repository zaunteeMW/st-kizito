-- Helper: shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============ students ============
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  dob DATE NOT NULL,
  form TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (name, dob)
);
GRANT SELECT ON public.students TO anon, authenticated;
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "students public read" ON public.students FOR SELECT USING (true);
CREATE TRIGGER trg_students_updated BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ announcements ============
CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  priority TEXT NOT NULL DEFAULT 'medium',
  author TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.announcements TO anon, authenticated;
GRANT ALL ON public.announcements TO service_role;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "announcements public read" ON public.announcements FOR SELECT USING (true);
CREATE TRIGGER trg_announcements_updated BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ books ============
CREATE TABLE public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT,
  category TEXT,
  form TEXT,
  available BOOLEAN NOT NULL DEFAULT true,
  cover TEXT,
  file_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.books TO anon, authenticated;
GRANT ALL ON public.books TO service_role;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "books public read" ON public.books FOR SELECT USING (true);
CREATE TRIGGER trg_books_updated BEFORE UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ past_papers ============
CREATE TABLE public.past_papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  year INTEGER NOT NULL,
  term TEXT,
  form TEXT,
  file_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.past_papers TO anon, authenticated;
GRANT ALL ON public.past_papers TO service_role;
ALTER TABLE public.past_papers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "past_papers public read" ON public.past_papers FOR SELECT USING (true);
CREATE TRIGGER trg_past_papers_updated BEFORE UPDATE ON public.past_papers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ discussion_groups ============
CREATE TABLE public.discussion_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  form TEXT NOT NULL DEFAULT 'All Forms',
  color TEXT DEFAULT 'bg-primary',
  members INTEGER NOT NULL DEFAULT 0,
  posts INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (name, form)
);
GRANT SELECT ON public.discussion_groups TO anon, authenticated;
GRANT ALL ON public.discussion_groups TO service_role;
ALTER TABLE public.discussion_groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "discussion_groups public read" ON public.discussion_groups FOR SELECT USING (true);
CREATE TRIGGER trg_discussion_groups_updated BEFORE UPDATE ON public.discussion_groups
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ group_posts ============
CREATE TABLE public.group_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.discussion_groups(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.group_posts TO anon, authenticated;
GRANT ALL ON public.group_posts TO service_role;
ALTER TABLE public.group_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "group_posts public read" ON public.group_posts FOR SELECT USING (true);
CREATE INDEX idx_group_posts_group ON public.group_posts(group_id, created_at);

-- ============ activity_log ============
CREATE TABLE public.activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_name, date)
);
GRANT SELECT ON public.activity_log TO anon, authenticated;
GRANT ALL ON public.activity_log TO service_role;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activity_log public read" ON public.activity_log FOR SELECT USING (true);

-- ============ online_class_notifications ============
CREATE TABLE public.online_class_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subject TEXT,
  form TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  room_slug TEXT NOT NULL,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.online_class_notifications TO anon, authenticated;
GRANT ALL ON public.online_class_notifications TO service_role;
ALTER TABLE public.online_class_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "online_class_notifications public read" ON public.online_class_notifications FOR SELECT USING (true);
CREATE TRIGGER trg_online_class_notifications_updated BEFORE UPDATE ON public.online_class_notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();