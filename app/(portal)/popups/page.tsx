"use client";
import { Btn, Card, PageHead } from "@/components/ui";
import { POPUP_LIST, useGovPopup } from "@/components/gov-popups";

export default function PopupsPage() {
  const { show } = useGovPopup();
  return (
    <>
      <PageHead title="Pop-up Gallery" sub="All 15 confirmation and alert pop-ups of the Government Portal" icon="notifications" />
      <Card><div className="grid g3">{POPUP_LIST.map(([id, t], i) => <Btn key={id} variant="outline" onClick={() => show(id)}>{String(i + 1).padStart(2, "0")} · {t}</Btn>)}</div></Card>
    </>
  );
}
