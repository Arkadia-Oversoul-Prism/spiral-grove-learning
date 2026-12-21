import type { LessonContent } from "@/lib/course-content";

export function LessonBody({ content }: { content: LessonContent }) {
  return (
    <div className="lesson-body">
      <div className="callout">
        <strong>Learning objective</strong>
        <p>{content.objective}</p>
      </div>

      {content.blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return <p key={index}>{block.text}</p>;
        }
        if (block.type === "bullets") {
          return (
            <ul key={index}>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }
        if (block.type === "example") {
          return (
            <div className="lesson-block-example" key={index}>
              <strong>{block.title}</strong>
              <p>{block.body}</p>
            </div>
          );
        }
        return (
          <div className="callout" key={index}>
            <strong>{block.title}</strong>
            <p>{block.body}</p>
          </div>
        );
      })}

      <h2>Guided exercise</h2>
      <div className="card card-tight">
        <h3 className="mt-0">{content.exercise.title}</h3>
        <p className="muted">{content.exercise.intro}</p>
        <ol>
          {content.exercise.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <h2>{content.promptBuilder.title}</h2>
      <p>{content.promptBuilder.intro}</p>
      <pre className="prompt-box">{content.promptBuilder.template}</pre>
      <p className="small muted">{content.promptBuilder.tip}</p>

      <h2>Knowledge check</h2>
      <div className="card card-tight">
        <p className="strong">{content.knowledgeCheck.question}</p>
        <ol type="A">
          {content.knowledgeCheck.options.map((option) => (
            <li key={option}>{option}</li>
          ))}
        </ol>
        <details>
          <summary>Show answer</summary>
          <p className="mt-1">
            <strong>
              Answer: {String.fromCharCode(65 + content.knowledgeCheck.answer)}.
            </strong>{" "}
            {content.knowledgeCheck.explanation}
          </p>
        </details>
      </div>

      <h2>Reflect</h2>
      <p>{content.reflection}</p>

      <div className="panel-soft">
        <strong>Next step</strong>
        <p className="mb-0 mt-1">{content.nextStep}</p>
      </div>
    </div>
  );
}
