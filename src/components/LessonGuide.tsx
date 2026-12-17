import type { CheckResult, Lesson } from '../types';
import { RichText } from './RichText';
import {
  IconAlert,
  IconCheck,
  IconChevron,
  IconLightbulb,
  IconX,
} from './Icons';

interface LessonGuideProps {
  lesson: Lesson;
  checkResult: CheckResult | null;
  checking: boolean;
}

export function LessonGuide({ lesson, checkResult, checking }: LessonGuideProps) {
  const taskStatus = (taskId: string) => checkResult?.tasks.find((item) => item.taskId === taskId);
  const passedCount = lesson.tasks.filter((item) => taskStatus(item.id)?.passed).length;

  return (
    <aside className="panel guide-panel" aria-label="课程指引">
      <div className="panel-head">
        <span className="panel-label">课程指引</span>
        <span className="panel-hint">
          第 {lesson.id} 课 · {lesson.duration}
        </span>
      </div>
      <div className="guide-scroll">
        <section className="guide-block">
          <h2 className="guide-title">学习目标</h2>
          <ul className="goal-list">
            {lesson.goals.map((goal) => (
              <li key={goal}>
                <IconCheck size={15} />
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="guide-block">
          <h2 className="guide-title">先理解，再动手</h2>
          {lesson.intro.map((paragraph) => (
            <p key={paragraph} className="guide-paragraph">
              <RichText text={paragraph} />
            </p>
          ))}
          <div className="keypoint-chips">
            {lesson.keyPoints.map((point) => (
              <span key={point} className="keypoint">
                {point}
              </span>
            ))}
          </div>
        </section>

        <section className="guide-block">
          <div className="guide-title-row">
            <h2 className="guide-title">本课任务</h2>
            <span className={`task-progress${passedCount === lesson.tasks.length ? ' complete' : ''}`}>
              {checking ? '检查中…' : `${passedCount}/${lesson.tasks.length} 通过`}
            </span>
          </div>
          <ol className="task-list">
            {lesson.tasks.map((taskItem, index) => {
              const status = taskStatus(taskItem.id);
              const state = status ? (status.passed ? 'passed' : 'failed') : 'pending';
              return (
                <li key={taskItem.id} className={`task-item ${state}`}>
                  <span className="task-index">
                    {status ? status.passed ? <IconCheck size={15} /> : <IconX size={15} /> : index + 1}
                  </span>
                  <div className="task-content">
                    <h3>{taskItem.title}</h3>
                    <p>
                      <RichText text={taskItem.description} />
                    </p>
                    {status ? <p className={`task-feedback ${state}`}>{status.detail}</p> : null}
                    <div className="hint-stack">
                      <details className="hint">
                        <summary>
                          <IconLightbulb size={15} />
                          提示 1 · 思路
                          <IconChevron size={14} className="hint-chevron" />
                        </summary>
                        <p>
                          <RichText text={taskItem.hintIdea} />
                        </p>
                      </details>
                      <details className="hint">
                        <summary>
                          <IconLightbulb size={15} />
                          提示 2 · 关键写法
                          <IconChevron size={14} className="hint-chevron" />
                        </summary>
                        <pre className="code-snippet">
                          <code>{taskItem.hintCode}</code>
                        </pre>
                      </details>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="guide-block">
          <h2 className="guide-title">通过条件</h2>
          <ul className="pass-list">
            {lesson.passConditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>
        </section>

        <details className="guide-accordion mistake-accordion">
          <summary>
            <IconAlert size={16} />
            常见错误 · {lesson.mistake.title}
            <IconChevron size={15} className="hint-chevron" />
          </summary>
          <div className="accordion-body">
            <p>
              <strong>现象：</strong>
              {lesson.mistake.symptom}
            </p>
            <p>
              <strong>修复：</strong>
              {lesson.mistake.fix}
            </p>
            {lesson.mistake.example ? (
              <pre className="code-snippet">
                <code>{lesson.mistake.example}</code>
              </pre>
            ) : null}
          </div>
        </details>

        {lesson.references?.map((reference) => (
          <details key={reference.title} className="guide-accordion">
            <summary>
              {reference.title}
              <IconChevron size={15} className="hint-chevron" />
            </summary>
            <div className="accordion-body">
              {reference.intro ? <p>{reference.intro}</p> : null}
              {reference.steps ? (
                <ol className="reference-steps">
                  {reference.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              ) : null}
              {reference.code ? (
                <>
                  {reference.codeLabel ? <span className="code-label">{reference.codeLabel}</span> : null}
                  <pre className="code-snippet">
                    <code>{reference.code}</code>
                  </pre>
                </>
              ) : null}
            </div>
          </details>
        ))}
      </div>
    </aside>
  );
}
