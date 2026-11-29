"use client";
import { useRef, useState, type RefObject } from "react";
import type { ContinuityAnalysis } from "@/lib/studio/continuity-engine.cjs";
import { useUI } from "@/lib/i18n/provider";
import { revealManuscriptPosition } from "./reveal-manuscript-position";
import styles from "./continuity-panel.module.css";

const sample = "第1场 走廊\n甲把钥匙交给乙。\n第2场 门前\n甲用钥匙开门。";
export default function ContinuityPanel({ text = "", chapterNumber, sourceRef, demo = false }: {
  text?: string; chapterNumber?: number; sourceRef?: RefObject<HTMLTextAreaElement | null>; demo?: boolean;
}) {
  const ui = useUI();
  const [sampleText, setSampleText] = useState(sample);
  const [report, setReport] = useState<{ text: string; analysis: ContinuityAnalysis } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sampleRef = useRef<HTMLTextAreaElement>(null);
  const current = demo ? sampleText : text;
  const stale = report?.text !== current;
  async function check() {
    if (busy || !current.trim() || current.length > 60000) return;
    setBusy(true); setError("");
    try {
      const engine = await import("@/lib/studio/continuity-engine.cjs");
      setReport({ text: current, analysis: engine.analyzeContinuity(current) });
    } catch { setError(ui("检查暂时失败，请重试；正文未改动。")); }
    finally { setBusy(false); }
  }
  function locate(line: number, sentence: string) {
    const target = demo ? sampleRef.current : sourceRef?.current;
    if (!report || stale || !target || target.disabled || target.value !== report.text) return;
    const lines = target.value.split("\n");
    const row = lines[line - 1];
    const index = row?.indexOf(sentence) ?? -1;
    if (index < 0) return;
    const start = lines.slice(0, line - 1).reduce((sum, value) => sum + value.length + 1, 0) + index;
    target.focus({ preventScroll: true });
    target.setSelectionRange(start, start + sentence.length);
    target.scrollIntoView({ block: "center" });
    revealManuscriptPosition(target, start);
  }
  function description(issue: ContinuityAnalysis["findings"][number]) {
    return issue.type === "premature-use"
      ? `${issue.user} · ${issue.item} · ${ui("使用早于取得，请核对场序。")}`
      : `${issue.user} · ${issue.item} · ${ui("与已识别的持有者冲突，请核对交接。")} (${issue.holder ?? "?"})`;
  }
  function download() {
    if (!report || stale) return;
    const content = [ui("连续性审稿"), ui("仅检查当前集中文正文中的道具交接与使用；不覆盖跨集、时间线或人物动机。"),
      ...report.analysis.findings.flatMap(issue => [description(issue), `${issue.line}: ${issue.sentence}`, issue.requiredSentence ?? ""])].join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "continuity-review.txt"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className={styles.panel} data-testid="continuity-panel" aria-label={ui("连续性审稿")}>
    <h2>{ui("连续性审稿")} {chapterNumber ? `· ${chapterNumber}` : ""}</h2>
    <p>{ui("仅检查当前集中文正文中的道具交接与使用；不覆盖跨集、时间线或人物动机。")}</p>
    <p>{ui("本地规则辅助检查，不调用模型，不改写或保存正文。疑点需人工确认。")}</p>
    {demo && <textarea ref={sampleRef} aria-label={ui("样例正文")} value={sampleText} onChange={event => setSampleText(event.target.value)} maxLength={60000} />}
    {current.length > 60000 && <p role="status">{ui("单次检查最多 60000 字符，请分段检查。")}</p>}
    <div className={styles.controls}>
      <button type="button" disabled={busy || !current.trim() || current.length > 60000} onClick={check}>{ui(busy ? "检查中…" : "检查")}</button>
      <button type="button" disabled={!report || stale || busy} onClick={download}>{ui("导出报告")}</button>
    </div>
    {error && <p role="alert">{error}</p>}
    <div aria-live="polite" data-testid="continuity-result" data-stale={Boolean(report && stale)} data-issue-count={report?.analysis.findings.length ?? 0}>
      {report && stale ? <p>{ui("正文已变化，待复核")}</p> : report ? <>
        <p>{ui("已识别事件")} {report.analysis.eventCount} · {ui("道具")} {report.analysis.itemCount} · {ui("疑点")} {report.analysis.findings.length}</p>
        {!report.analysis.eventCount ? <p>{ui("未识别到支持的道具事件，不能据此判断连续性。")}</p> : !report.analysis.findings.length && <p>{ui("已识别的道具事件中未发现疑点，不代表全文审查通过。")}</p>}
        <ul>{report.analysis.findings.map((issue, index) => <li key={index}>
          <strong>{description(issue)}</strong><p>{issue.sceneHeading} · {issue.line}</p><blockquote>{issue.sentence}</blockquote>
          <button type="button" onClick={() => locate(issue.line, issue.sentence)}>{ui("定位原句")}</button>
          {issue.requiredSentence && issue.requiredLine && <><blockquote>{issue.requiredSentence}</blockquote><button type="button" onClick={() => locate(issue.requiredLine!, issue.requiredSentence!)}>{ui("定位交接原句")}</button></>}
        </li>)}</ul>
      </> : <p>{ui("检查当前正文以生成报告。")}</p>}
    </div>
  </section>;
}
