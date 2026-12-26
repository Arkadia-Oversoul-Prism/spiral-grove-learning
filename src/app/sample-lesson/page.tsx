import Link from "next/link";
import { courseLessons } from "@/lib/course-content";

export const metadata = { title: "Free lesson preview" };

export default function SampleLessonPage() {
  const lesson = courseLessons[0];
  const previewBlocks = lesson.content.blocks.slice(0, 4);
  return <main className="shell section"><p className="section-index">A free taste of the programme</p><h1 className="display-md">Sample lesson: {lesson.title}</h1>
    <p className="lede">{lesson.summary} This preview shows the teaching style and one practical idea from AI for Everyday Work.</p>
    <section className="lesson-body"><div className="objective"><strong>Learning objective</strong><p>{lesson.content.objective}</p></div>
      {previewBlocks.map((block, index) => block.type === "paragraph" ? <p key={index}>{block.text}</p> : block.type === "bullets" ? <ul key={index}>{block.items.map(item => <li key={item}>{item}</li>)}</ul> : <div className="example-block" key={index}><strong>{block.title}</strong><p>{block.body}</p></div>)}
    </section>
    <div className="panel-soft mt-2"><h2>Continue with the full programme</h2><p>The complete course contains five lessons, guided exercises, reusable prompts, knowledge checks and a human-reviewed final assignment. Full lesson access requires an active enrolment.</p><div className="btn-row"><Link className="btn" href="/register">Create learner account</Link><Link className="btn btn-secondary" href="/#curriculum">View curriculum</Link></div></div>
  </main>;
}
