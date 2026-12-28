import { ChartBar, Clock, Handshake, MessageCircleReply, Quote, SlidersHorizontal, Sparkles, Users, type LucideIcon } from "lucide-react";

// One icon per setting, by its key.
const ICONS: Record<string, LucideIcon> = {
  community: Users,
  made_with_ai: Sparkles,
  paid_partnership: Handshake,
  poll: ChartBar,
  poll_length: Clock,
  quote: Quote,
  reply_settings: MessageCircleReply,
};

export function FieldIcon({ k }: { k: string }) {
  const I = ICONS[k] ?? SlidersHorizontal;
  return <I aria-hidden="true" />;
}
