import { supabase } from "@/integrations/supabase/client";

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high";
export type TicketRole = "student" | "teacher";

export const TICKET_CATEGORIES = [
  "Account Issues",
  "Login Problems",
  "Document Access",
  "Tutorials",
  "Discussion Groups",
  "Announcements",
  "Academic Calendar",
  "Technical Problems",
  "Other",
] as const;
export type TicketCategory = typeof TICKET_CATEGORIES[number];

export const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

export interface SupportTicket {
  id: string;
  ticket_number: string;
  submitter_id: string;
  submitter_name: string;
  submitter_role: TicketRole;
  submitter_class: string | null;
  subject: string;
  category: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  attachment_url: string | null;
  attachment_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupportResponse {
  id: string;
  ticket_id: string;
  author: string;
  author_role: string;
  message: string;
  created_at: string;
}

const BUCKET = "originals";

export async function uploadTicketAttachment(file: File): Promise<{ url: string; name: string }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_");
  const path = `support/${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${safeName}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, name: file.name };
}

export async function createTicket(input: Omit<SupportTicket, "id" | "ticket_number" | "status" | "created_at" | "updated_at">): Promise<SupportTicket> {
  const { data, error } = await supabase
    .from("support_tickets")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as SupportTicket;
}

export async function listTickets(opts: { submitterId?: string } = {}): Promise<SupportTicket[]> {
  let q = supabase.from("support_tickets").select("*").order("created_at", { ascending: false });
  if (opts.submitterId) q = q.eq("submitter_id", opts.submitterId);
  const { data, error } = await q;
  if (error) throw error;
  return (data || []) as SupportTicket[];
}

export async function updateTicketStatus(id: string, status: TicketStatus): Promise<void> {
  const { error } = await supabase.from("support_tickets").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function listResponses(ticketId: string): Promise<SupportResponse[]> {
  const { data, error } = await supabase
    .from("support_responses")
    .select("*")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data || []) as SupportResponse[];
}

export async function addResponse(input: Omit<SupportResponse, "id" | "created_at">): Promise<void> {
  const { error } = await supabase.from("support_responses").insert(input);
  if (error) throw error;
}

// ── Per-user "last seen" tracking for response notifications ──
const SEEN_KEY = "support_tickets_seen_v1";

function getSeenMap(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}"); } catch { return {}; }
}
function saveSeenMap(m: Record<string, number>) {
  localStorage.setItem(SEEN_KEY, JSON.stringify(m));
}

export function getUserTicketUnread(submitterId: string, tickets: SupportTicket[]): number {
  const m = getSeenMap();
  const seen = m[submitterId] || 0;
  return tickets.filter(t => new Date(t.updated_at).getTime() > seen).length;
}

export function markUserTicketsSeen(submitterId: string) {
  const m = getSeenMap();
  m[submitterId] = Date.now();
  saveSeenMap(m);
}
