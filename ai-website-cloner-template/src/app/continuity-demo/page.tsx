import Link from "next/link";
import ContinuityPanel from "@/components/studio/continuity-panel";
import { Header } from "@/components/sites/storyplay/shared";
export default function ContinuityDemoPage() {
  return <div className="workspace-page"><Header workspace /><main className="studio-container"><Link href="/studio/scripts/new">Plotloom</Link><ContinuityPanel demo /></main></div>;
}
