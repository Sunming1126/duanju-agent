import { serverI18n } from "@/lib/i18n/server";

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/sites/storyplay/shared";
import { StudioNav } from "@/components/studio/navigation";
import styles from "./tutorial.module.css";

const pageMetadata: Metadata = {
  title: "创作教程",
  description: "了解如何在 Plotloom 创建剧本或小说、生成并审阅内容。",
};

const guides = [
  { id: "novel-guide", title: "小说创作", href: "/studio/novels/new", action: "开始小说创作 ", introduction: "从故事想法到章节正文，逐步完善人物与叙述。", steps: [
    { title: "故事梗概", text: "进入“小说创作”，填写作品名称、故事想法与题材。没有完整想法时，可打开“灵感创作”，生成三个方案，选定后解析并确认回填，再核对故事梗概。" },
    { title: "参数与世界", text: "设置章数、每章目标字数、叙事视角、文风和节奏。在此填写世界设定、使用“AI完善世界”，或从世界库复制；创作地区与输出语言可以独立调整。" },
    { title: "人物", text: "手动添加人物卡片，或点击“AI生成人物”。逐个核对姓名、定位、性格、背景和人物关系，让人物的目标与故事冲突相互对应。" },
    { title: "大纲", text: "点击生成大纲，获得全篇粗纲和章节大纲。先检查故事走向，再逐章调整事件、转折与前后衔接，确认后进入正文。" },
    { title: "正文", text: "在目录选择章节，点击“AI生成本章”，按章节顺序推进。核对叙事视角、人物心理和前文衔接，再手动润色；已有正文可以使用“续写本章”。" },
  ] },
  { id: "script-guide", title: "剧本创作", href: "/studio/scripts/new", action: "开始剧本创作 ", introduction: "从核心冲突到分集正文，逐步明确场景、行动与对白。", steps: [
    { title: "故事梗概", text: "进入“剧本创作”，填写名称、主角、核心冲突与故事想法。也可通过“灵感创作”选择方案，或填写改编素材，再确认题材、受众和风格。" },
    { title: "参数与世界", text: "设置集数、每集目标字数、画幅、单集时长、场景密度和集尾钩子。补充时代、地点与世界规则，或复制世界库设定，作为后续生成的依据。" },
    { title: "人物", text: "点击“AI生成人物”或手动编辑角色卡片。明确每位人物的身份、目标、性格与关系，检查人物之间的冲突能否推动剧情。" },
    { title: "大纲", text: "生成全剧粗纲与分集大纲，逐集检查本集目标、冲突、转折和结尾钩子。调整集与集之间的因果与衔接，再开始生成正文。" },
    { title: "正文", text: "在目录选择集数，点击“AI生成本集”，查看分场、动作与对白。人工核对出场人物、场景转换和道具衔接，再修改台词与节奏；已有正文可使用“续写本集”。" },
  ] },
];

const essentials = [
  { title: "分步生成与一键生成", text: "可以逐步生成，也可以点击“一键生成全部”，依次生成故事梗概、人物、大纲和全部计划正文。开始前请先确认参数与世界，生成内容会使用当时保存的设定。" },
  { title: "检查生成结果", text: "生成结果会显示在对应编辑区，请检查并修改后再进入下一步。若生成期间你手动修改了原稿，按页面提示核对原稿与生成稿，避免覆盖需要保留的内容。" },
  { title: "保存作品", text: "新建时的输入会暂存在当前浏览器。点击“保存全部内容，创建作品”可正式创建；首次点击 AI 生成也会先创建并保存。创建后的编辑会自动保存，离开前请确认保存状态。" },
  { title: "停止与继续", text: "生成时可查看真实进度并停止任务。停止、失败或中断后，可以主动继续剩余步骤，已经完成的内容会保留；一键生成的进度也可在作品中继续查看。" },
  { title: "导出与恢复", text: "在“我的作品”中继续编辑、导出或归档。TXT 和 Word 适合阅读与分享，完整 JSON 备份用于恢复作品；需要恢复时，在作品库导入完整备份。" },
  { title: "浏览器独立空间", text: "当前无需登录即可创作，不同浏览器空间的数据互不可见，同一浏览器的多个标签页共享空间。更换浏览器或清理网站数据前，请先导出完整备份。" },
];

export default async function TutorialPage() {
  const { ui } = await serverI18n();
  return <div className="workspace-page"><Header workspace /><div className="plotloom-shell"><StudioNav /><main className={`plotloom-main ${styles.tutorial}`}>
    <div className={styles.heading}><span>{ui("创作教程")}</span><h1>{ui("教程说明")}</h1><p>{ui("从一个想法开始，逐步完成你的剧本或小说。")}</p></div>
    <nav className={styles.guideLinks} aria-label={ui("选择创作教程")}>
      {guides.map(guide => <Link key={guide.id} href={`#${guide.id}`}>{ui(guide.title)}<ArrowRight size={16} /></Link>)}
      <Link href="#save-guide">{ui("生成、保存与备份")}<ArrowRight size={16} /></Link>
    </nav>
    {guides.map(guide => <section key={guide.id} id={guide.id} className={styles.section} aria-labelledby={`${guide.id}-heading`}>
      <div className={styles.sectionHeading}><div><h2 id={`${guide.id}-heading`}>{ui(guide.title)}</h2><p>{ui(guide.introduction)}</p></div><Link className="pill light" href={guide.href}>{ui(guide.action)}<ArrowRight size={16} /></Link></div>
      <ol className={styles.steps}>{guide.steps.map((step, index) => <li key={step.title}>
        <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><div><h3>{ui(step.title)}</h3><p>{ui(step.text)}</p></div>
      </li>)}</ol>
    </section>)}
    <section id="save-guide" className={styles.section} aria-labelledby="save-guide-heading"><h2 id="save-guide-heading">{ui("生成、保存与备份")}</h2>
      <div className={styles.essentials}>{essentials.map(item => <article key={item.title}><h3>{ui(item.title)}</h3><p>{ui(item.text)}</p></article>)}</div>
    </section>
    <div className={styles.actions}><Link href="/samples">{ui("先看看官方样例 →")}</Link><Link href="/workspace">{ui("我的作品")}<ArrowRight size={16} /></Link></div>
  </main></div></div>;
}

export async function generateMetadata() { const { ui } = await serverI18n(); return { ...pageMetadata, title: ui(pageMetadata.title), description: ui(pageMetadata.description) }; }
