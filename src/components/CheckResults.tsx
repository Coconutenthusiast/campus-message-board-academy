import type { CheckResult } from '../types';
import { IconAlert, IconCheck, IconCheckCircle, IconX } from './Icons';

interface CheckResultsProps {
  result: CheckResult | null;
  checking: boolean;
  onCheck: () => void;
  showButton?: boolean;
}

export function CheckResults({ result, checking, onCheck, showButton = true }: CheckResultsProps) {
  const failed = result ? result.tasks.filter((item) => !item.passed) : [];
  return (
    <section className={`check-panel${result?.passed ? ' is-passed' : ''}`} aria-live="polite">
      <div className="check-head">
        <div>
          <span className="panel-label">任务检查</span>
          <p>以实际运行结果为依据，允许多种正确写法。</p>
        </div>
        {showButton ? (
          <button className="button button-small button-primary" type="button" onClick={onCheck} disabled={checking}>
            {checking ? '检查中…' : result ? '重新检查' : '检查任务'}
          </button>
        ) : null}
      </div>

      {checking ? (
        <div className="check-loading">
          <span className="spinner" aria-hidden="true" />
          正在隔离环境中运行并检查…
        </div>
      ) : null}

      {!checking && !result ? (
        <p className="check-empty">完成修改后点击「检查任务」，这里会指出还差哪一步。</p>
      ) : null}

      {!checking && result ? (
        <div className="check-body">
          <div className={`check-summary ${result.passed ? 'passed' : 'failed'}`}>
            {result.passed ? <IconCheckCircle size={20} /> : <IconAlert size={20} />}
            <span>{result.summary}</span>
          </div>
          <ul className="check-task-list">
            {result.tasks.map((item) => (
              <li key={item.taskId} className={item.passed ? 'passed' : 'failed'}>
                <span className="check-icon">
                  {item.passed ? <IconCheck size={14} /> : <IconX size={14} />}
                </span>
                <div>
                  <strong>{item.passed ? '已通过' : '还差一步'}</strong>
                  <p>{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          {failed.length === 0 && result.passed ? (
            <p className="check-next-hint">本课已完成。可以继续修改练习，或进入下一课。</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
