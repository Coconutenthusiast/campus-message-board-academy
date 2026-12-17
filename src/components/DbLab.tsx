import { useCallback, useEffect, useState } from 'react';
import type { CheckResult, Lesson, QueryResult } from '../types';
import { useAppState } from '../state/AppState';
import {
  getMessageCount,
  initDatabase,
  insertMessage,
  runQuery,
} from '../lib/database';
import { formatClock } from '../lib/format';
import { CheckResults } from './CheckResults';
import { CodeEditor } from './CodeEditor';
import {
  IconAlert,
  IconCheck,
  IconDatabase,
  IconPlay,
  IconRotate,
  IconSpark,
  IconTrash,
} from './Icons';

interface DbLabProps {
  lesson: Lesson;
  checkResult: CheckResult | null;
  checking: boolean;
  onCheck: () => void;
  onResetRequest: () => void;
}

const PRESETS = [
  { label: '全部留言', sql: 'SELECT * FROM messages;' },
  {
    label: '只看食堂',
    sql: "SELECT * FROM messages WHERE content LIKE '%食堂%';",
  },
  { label: '最新在前', sql: 'SELECT * FROM messages ORDER BY id DESC;' },
  { label: '统计数量', sql: 'SELECT COUNT(*) AS total FROM messages;' },
];

export function DbLab({ lesson, checkResult, checking, onCheck, onResetRequest }: DbLabProps) {
  const { progress, addQueryRecord } = useAppState();
  const [sql, setSql] = useState('SELECT * FROM messages;');
  const [result, setResult] = useState<QueryResult | null>(null);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [ready, setReady] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [insertNote, setInsertNote] = useState('');

  useEffect(() => {
    let active = true;
    initDatabase()
      .then(() => {
        if (!active) return;
        setReady(true);
        setCount(getMessageCount());
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const execute = useCallback(() => {
    const statement = sql.trim();
    if (!statement) {
      setError('请先输入一条 SQL 语句，例如 SELECT * FROM messages;');
      return;
    }
    if (!ready) {
      setError('SQLite 还在加载，请稍等一秒再试。');
      return;
    }
    setRunning(true);
    setError('');
    setInsertNote('');
    try {
      const output = runQuery(statement);
      setResult(output);
      setCount(getMessageCount());
      addQueryRecord({
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sql: statement,
        ok: true,
        columns: output.columns,
        rows: output.rows.length,
        affected: output.affected,
        at: Date.now(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setResult(null);
      setError(message);
      addQueryRecord({
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sql: statement,
        ok: false,
        columns: [],
        rows: 0,
        affected: 0,
        error: message,
        at: Date.now(),
      });
    } finally {
      setRunning(false);
    }
  }, [addQueryRecord, ready, sql]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        execute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [execute]);

  const addSample = () => {
    if (!ready) return;
    try {
      const record = insertMessage(
        '小夏',
        `数据库课打卡：这是 ${formatClock(Date.now())} 新增的一条留言。`,
      );
      setCount(getMessageCount());
      setInsertNote(`已新增留言 #${record.id}。现在重新执行 SELECT，就能看到 ${getMessageCount()} 行。`);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <>
      <section className="panel work-panel" data-panel="work" aria-label="SQL 查询">
        <div className="panel-head work-head">
          <div className="panel-head-main">
            <span className="panel-label">SQL 查询</span>
            <span className="badge-soft">
              <IconSpark size={12} />
              浏览器内 SQLite
            </span>
          </div>
          <div className="editor-actions">
            <button className="button button-small button-ghost" type="button" onClick={onCheck} disabled={checking}>
              <IconCheck size={15} />
              {checking ? '检查中…' : '检查任务'}
            </button>
            <button className="button button-small button-quiet" type="button" onClick={onResetRequest}>
              <IconRotate size={15} />
              重置示例数据
            </button>
          </div>
        </div>

        <div className="db-scroll">
          <div className="db-toolbar">
            <div className="db-count">
              <IconDatabase size={17} />
              <span>
                当前 <strong>{count ?? '…'}</strong> 条留言
              </span>
            </div>
            <button className="button button-small button-ghost" type="button" onClick={addSample} disabled={!ready}>
              <IconPlay size={13} />
              新增一条示例留言
            </button>
          </div>

          <div className="schema-card">
            <div className="schema-head">
              <span className="code-label">messages 表结构</span>
              <span className="schema-note">SQLite</span>
            </div>
            <div className="schema-grid">
              <span>id</span><span>INTEGER</span><span>主键，自增</span>
              <span>name</span><span>TEXT</span><span>昵称</span>
              <span>content</span><span>TEXT</span><span>留言内容</span>
              <span>created_at</span><span>TEXT</span><span>创建时间（ISO）</span>
            </div>
          </div>

          <div className="db-editor-head">
            <span className="field-label">SQL 编辑器</span>
            <span className="kbd-hint">
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd> 执行
            </span>
          </div>
          <div className="db-editor">
            <CodeEditor
              value={sql}
              onChange={setSql}
              ariaLabel="SQL 查询编辑器"
              placeholder="SELECT * FROM messages;"
            />
          </div>

          <div className="preset-row">
            <span className="preset-label">示例查询</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="chip-button"
                onClick={() => setSql(preset.sql)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="db-actions">
            <button className="button button-primary" type="button" onClick={execute} disabled={running || !ready}>
              <IconPlay size={15} />
              {running ? '执行中…' : '执行查询'}
            </button>
            <span className="db-hint">支持 SELECT、WHERE、INSERT；危险操作可用「重置示例数据」恢复。</span>
          </div>

          {insertNote ? (
            <div className="inline-note success">
              <IconCheck size={15} />
              <span>{insertNote}</span>
            </div>
          ) : null}
          {error ? (
            <div className="inline-note danger">
              <IconAlert size={15} />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="db-tip">
            <IconSpark size={15} />
            小提示：先点击「新增一条示例留言」，再执行 SELECT * FROM messages;，观察行数从 3 变成 4。
          </div>
        </div>
      </section>

      <section className="panel result-panel" data-panel="result" aria-label="查询结果">
        <div className="panel-head">
          <span className="panel-label">查询结果</span>
          <span className="panel-hint">{result ? `${result.rows.length} 行` : '等待执行'}</span>
        </div>
        <div className="result-scroll">
          {result ? (
            <div className="query-result">
              <div className="query-message">
                <IconCheck size={16} />
                <span>{result.message}</span>
                {result.affected > 0 ? <span className="affected">影响 {result.affected} 行</span> : null}
              </div>
              {result.columns.length > 0 ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        {result.columns.map((column) => (
                          <th key={column}>{column}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.length === 0 ? (
                        <tr>
                          <td colSpan={result.columns.length} className="table-empty">
                            查询成功，但没有匹配的行。
                          </td>
                        </tr>
                      ) : (
                        result.rows.map((row, index) => (
                          <tr key={index}>
                            {row.map((cell, cellIndex) => (
                              <td key={cellIndex}>{cell === null ? <span className="null">NULL</span> : String(cell)}</td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state compact">
                  <IconCheck size={22} />
                  <h3>语句执行成功</h3>
                  <p>{result.message}再执行一次 SELECT 查看数据。</p>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <IconDatabase size={27} />
              <h3>还没有查询结果</h3>
              <p>在左侧输入 SQL，按 Ctrl + Enter 或点击「执行查询」。</p>
            </div>
          )}

          <div className="history-block">
            <div className="history-head">
              <h3>查询历史</h3>
              <span>最近 {progress.queryHistory.length} 条</span>
            </div>
            {progress.queryHistory.length === 0 ? (
              <p className="muted-text">执行查询后，这里会记录 SQL 和结果行数。</p>
            ) : (
              <ul className="history-list">
                {progress.queryHistory.slice(0, 10).map((record) => (
                  <li key={record.id}>
                    <button
                      type="button"
                      className="history-item sql-history"
                      onClick={() => setSql(record.sql)}
                      title="点击填入这条 SQL"
                    >
                      <span className={`history-status ${record.ok ? 'ok' : 'bad'}`}>{record.ok ? 'OK' : 'ERR'}</span>
                      <code>{record.sql.replace(/\s+/g, ' ').slice(0, 64)}</code>
                      <span className="history-rows">{record.ok ? `${record.rows} 行` : '失败'}</span>
                      <span className="history-time">{formatClock(record.at)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <CheckResults result={checkResult} checking={checking} onCheck={onCheck} />
        </div>
      </section>
    </>
  );
}
