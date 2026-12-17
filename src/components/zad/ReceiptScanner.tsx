import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Camera, ScanLine, ImagePlus, LoaderCircle, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { useZad } from "@/lib/store";
import { prepareReceipt, receiptHundredths, type ReceiptResult } from "@/lib/receipt";
import { scanReceipt } from "@/lib/receipt.functions";

export function ReceiptScanner({ onApply }: { onApply: (receipt: ReceiptResult) => void }) {
  const { t } = useT();
  const { user } = useAuth();
  const currency = useZad((s) => s.settings.currency);
  const scan = useServerFn(scanReceipt);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const active = useRef(true);
  const inFlight = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const [image, setImage] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ReceiptResult | null>(null);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, [user?.id]);
  const choose = async (file: File | undefined) => {
    if (!file) return;
    setError(""); setResult(null); setImage(""); setConsent(false);
    try { const data = await prepareReceipt(file); if (active.current) setImage(data); }
    catch { if (active.current) setError(t.receiptFileError); }
  };
  const analyze = async () => {
    if (!user || !image || !consent || inFlight.current) return;
    inFlight.current = true; setBusy(true); setError(""); setResult(null);
    try {
      const response = await scan({ data: { image, consent: true } });
      if (!active.current) return;
      if (response.ok) setResult(response.receipt);
      else setError(t[response.error]);
    } catch { if (active.current) setError(t.receiptScanError); }
    finally { inFlight.current = false; if (active.current) setBusy(false); }
  };
  const mismatch = !!result?.currency && result.currency !== currency;
  return <section className="border-b border-border pb-4">
    <Button type="button" variant="outline" className="w-full" onClick={() => setExpanded(!expanded)} disabled={busy} aria-expanded={expanded}>
      <ScanLine className="size-4" />{t.receiptScan}
    </Button>
    {expanded && <div className="mt-3 flex flex-col gap-3">
      {!user ? <p className="text-sm text-muted-foreground">{t.receiptSignIn}</p> : <>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="secondary" disabled={busy} onClick={() => camera.current?.click()}><Camera className="size-4" />{t.receiptCamera}</Button>
          <Button type="button" variant="secondary" disabled={busy} onClick={() => gallery.current?.click()}><ImagePlus className="size-4" />{t.choosePhoto}</Button>
        </div>
        <input ref={camera} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" aria-label={t.receiptCamera} onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ""; }} />
        <input ref={gallery} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label={t.choosePhoto} onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ""; }} />
        {image && <>
          <div className="relative overflow-hidden rounded-lg border border-border bg-secondary">
            <img src={image} alt={t.receiptPreview} className="h-40 w-full object-contain" />
            {!busy && <Button type="button" variant="ghost" size="icon" className="absolute end-1 top-1 bg-popover" aria-label={t.removePhoto} onClick={() => { setImage(""); setResult(null); setConsent(false); }}><X className="size-4" /></Button>}
          </div>
          <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><input type="checkbox" checked={consent} disabled={busy} onChange={(e) => setConsent(e.target.checked)} className="mt-1 accent-primary" />{t.receiptConsent}</label>
          <Button type="button" variant="outline" disabled={!consent || busy} onClick={() => void analyze()}>{busy ? <LoaderCircle className="size-4 motion-safe:animate-spin" /> : <ScanLine className="size-4" />}{busy ? t.receiptScanning : t.receiptAnalyze}</Button>
        </>}
        {result && <div className="flex flex-col gap-2 text-sm">
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt className="text-muted-foreground">{t.amount}</dt><dd className="break-words">{result.amount ?? "—"} {result.currency ?? ""}</dd>
            <dt className="text-muted-foreground">{t.note}</dt><dd className="break-words">{result.merchant ?? "—"}</dd>
            <dt className="text-muted-foreground">{t.date}</dt><dd>{result.date ?? "—"}</dd>
          </dl>
          <p className="text-xs text-muted-foreground">{result.uncertain || receiptHundredths(result.amount) === null ? t.receiptUncertain : t.receiptReview}</p>
          {mismatch && <p className="text-xs text-destructive">{t.receiptCurrencyMismatch}</p>}
          <Button type="button" variant="secondary" onClick={() => { onApply({ ...result, amount: mismatch ? null : result.amount }); setExpanded(false); setImage(""); setResult(null); }}><Check className="size-4" />{t.receiptApply}</Button>
        </div>}
      </>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {busy && <p role="status" className="text-xs text-muted-foreground">{t.receiptScanning}</p>}
    </div>}
  </section>;
}
