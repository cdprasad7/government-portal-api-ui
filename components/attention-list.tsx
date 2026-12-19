import Link from "next/link";
import { Icon } from "./ui";
import { Empty } from "./gov-bits";
import { when, type Attention } from "@/lib/gov-data";

export function AttentionList({ items }: { items: Attention[] }) {
  if (!items.length) return <Empty icon="success">Nothing needs attention right now.</Empty>;
  return <ul className="g-alerts">{items.map((a) => <li key={a.href + a.text} className={`tone-${a.tone}`}><Icon name={a.tone === "blue" ? "records" : "warning"} size={18} /><span><Link href={a.href}>{a.text}</Link></span>{a.at && <time>{when(a.at)}</time>}</li>)}</ul>;
}
