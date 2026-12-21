import { foundingCourse } from "@/lib/course";

export default function HomePage() {
  return (
    <main className="shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Spiral Grove home">
          <span className="brand-mark">✳</span><span>Spiral Grove</span>
        </a>
        <span className="header-note">Living University · Learn by doing</span>
      </header>
      <section className="hero">
        <div className="eyebrow">Founding mini-course · {foundingCourse.code}</div>
        <h1>{foundingCourse.title}</h1>
        <p>{foundingCourse.subtitle}. {foundingCourse.description}</p>
        <div className="hero-meta">
          <span>◷ 60–90 minutes</span><span>▣ 5 practical lessons</span>
          <span>◉ 30-day access</span><span>▤ Smartphone-friendly</span>
        </div>
      </section>
      <section className="section">
        <h2 className="section-heading">Make AI useful for real work.</h2>
        <p className="section-intro">This is a practical starting point, not a lecture about the future. Bring one real task. Leave with a finished piece of work you have reviewed and improved yourself.</p>
        <div className="course-grid">
          <article className="panel">
            <div className="eyebrow" style={{ color: "var(--forest)" }}>Inside the course</div>
            <div className="lesson-list">
              {foundingCourse.lessons.map((lesson) => (
                <div className="lesson" key={lesson.number}>
                  <span className="lesson-number">{lesson.number}</span>
                  <span className="lesson-title">{lesson.title}</span>
                  <span className="lesson-time">{lesson.duration}</span>
                </div>
              ))}
            </div>
            <div className="note">No technical background is required. You will need a smartphone, an internet connection, and one everyday task you want to complete.</div>
          </article>
          <aside className="panel">
            <div className="eyebrow" style={{ color: "var(--forest)" }}>The GROVE method</div>
            <div className="method-list">
              {foundingCourse.method.map((item) => (
                <div className="method-item" key={item.letter}>
                  <span className="method-letter">{item.letter}</span>
                  <div><strong>{item.word}</strong><span>{item.detail}</span></div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 26, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
              <div className="eyebrow" style={{ color: "var(--forest)" }}>Founding price</div>
              <div className="price">₦{foundingCourse.priceNaira.toLocaleString("en-NG")}</div>
              <div className="price-note">One-time purchase · {foundingCourse.accessDays} days of access</div>
              <div className="note">Enrolment and payment will open after the payment account is restored. The course structure is being prepared in the meantime.</div>
            </div>
          </aside>
        </div>
      </section>
      <footer className="site-footer">
        <div className="brand"><span className="brand-mark">✳</span><span>Spiral Grove Living University</span></div>
        <p>Practical learning. Human judgement. Work you can use.</p>
      </footer>
    </main>
  );
}