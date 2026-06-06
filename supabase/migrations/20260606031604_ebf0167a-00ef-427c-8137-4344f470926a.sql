
-- Sequence for human-friendly ticket numbers
CREATE SEQUENCE IF NOT EXISTS public.support_ticket_seq START 1;

CREATE TABLE public.support_tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_number TEXT NOT NULL UNIQUE DEFAULT ('SK-' || lpad(nextval('public.support_ticket_seq')::text, 6, '0')),
  submitter_id TEXT NOT NULL,
  submitter_name TEXT NOT NULL,
  submitter_role TEXT NOT NULL CHECK (submitter_role IN ('student','teacher')),
  submitter_class TEXT,
  subject TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved','closed')),
  attachment_url TEXT,
  attachment_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.support_tickets TO anon, authenticated;
GRANT ALL ON public.support_tickets TO service_role;
GRANT USAGE ON SEQUENCE public.support_ticket_seq TO anon, authenticated, service_role;

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "support_tickets read all" ON public.support_tickets FOR SELECT USING (true);
CREATE POLICY "support_tickets insert all" ON public.support_tickets FOR INSERT WITH CHECK (true);
CREATE POLICY "support_tickets update all" ON public.support_tickets FOR UPDATE USING (true) WITH CHECK (true);

CREATE TRIGGER trg_support_tickets_updated_at
  BEFORE UPDATE ON public.support_tickets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_support_tickets_submitter ON public.support_tickets(submitter_id);
CREATE INDEX idx_support_tickets_status ON public.support_tickets(status);

-- Responses
CREATE TABLE public.support_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  author_role TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.support_responses TO anon, authenticated;
GRANT ALL ON public.support_responses TO service_role;

ALTER TABLE public.support_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "support_responses read all" ON public.support_responses FOR SELECT USING (true);
CREATE POLICY "support_responses insert all" ON public.support_responses FOR INSERT WITH CHECK (true);

CREATE INDEX idx_support_responses_ticket ON public.support_responses(ticket_id);
