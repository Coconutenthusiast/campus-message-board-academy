import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ApiRules, CheckResult, HttpMethod, Lesson } from '../types';
import { useAppState } from '../state/AppState';
import { handleMockRequest, type MockResponse } from '../lib/backend';
import { formatClock } from '../lib/format';
import { CheckResults } from './CheckResults';
import { RichText } from './RichText';
import {
  IconAlert,
  IconCheck,
  IconPlay,
  IconRotate,
  IconSend,
  IconSpark,
} from './Icons';

interface ApiLabProps {
  lesson: Lesson;
  checkResult: CheckResult | null;
  checking: boolean;
  onCheck: () => void;
  onResetRequest: () => void;
}

const POST_EXAMPLE = JSON.stringify(
  { name: '小林', content: '第一次通过 API 留言！' },
  null,
  2,
);

export function ApiLab({ lesson, checkResult, checking, onCheck, onResetRequest }: ApiLabProps) {
  const { progress, addApiRecord, updateRules } = useAppState();
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [path, setPath] = useState('/api/messages');
  const [bodyText, setBodyText] = useState('');
  const [response, setResponse] = useState<MockResponse | null>(null);
  const [sending, setSending] = useState(false);
  const [localError, setLocalError] = useState('');
  const [ruleContent, setRuleContent] = useState(progress.rules.requireContent);
  const [ruleName, setRuleName] = useState(progress.rules.requireName);
  const [ruleMax, setRuleMax] = useState(String(progress.rules.maxLength));
  const [ruleMessage, setRuleMessage] = useState('');

  useEffect(() => {
    setRuleContent(progress.rules.requireContent);
    setRuleName(progress.rules.requireName);
    setRuleMax(String(progress.rules.maxLength));
  }, [progress.rules.requireContent, progress.rules.requireName, progress.rules.maxLength]);

  const send = useCallback(async () => {
    if (sending) return;
    setSending(true);
    setLocalError('');
    try {
      const result = await handleMockRequest({ method, path, bodyText }, progress.rules);
      setResponse(result);
      addApiRecord({
        id: `api-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        method,
        path,
        bodyText,
        status: result.status,
        statusText: result.statusText,
        response: result.body,
        rules: { ...progress.rules },
        at: Date.now(),
        durationMs: result.durationMs,
      });
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : String(error));
    } finally {
      setSending(false);
    }
  }, [addApiRecord, bodyText, method, path, progress.rules, sending]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        void send();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [send]);

  const applyPreset = (nextMethod: HttpMethod, nextBody: string) => {
    setMethod(nextMethod);
    setPath('/api/messages');
    setBodyText(nextBody);
    setLocalError('');
  };

  const applyRules = () => {
    const parsed = Number(ruleMax);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 500) {
      setRuleMessage('最大长度需要是 1–500 之间的整数。');
      return;
    }
    const next: ApiRules = {
      requireContent: ruleContent,
      requireName: ruleName,
      maxLength: Math.floor(parsed),
    };
    updateRules(next);
    setRuleMessage(`规则已应用：内容${next.requireContent ? '必填' : '选填'} · 昵称${next.requireName ? '必填' : '选填'} · 最多 ${next.maxLength} 字`);
  };

  const statusTone = !response
    ? 'idle'
    : response.status >= 200 && response.status < 300
      ? 'success'
      : 'error';

  const prettyResponse = useMemo(
    () => (response ? JSON.stringify(response.body, null, 2) : ''),
    [response],
  );

  return (
    <>
      <section className="panel work-panel" data-panel="work" aria-label="API 请求">
        <div className="panel-head work-head">
          <div className="panel-head-main">
            <span className="panel-label">API 请求</span>
            <span className="badge-soft">
              <IconSpark size={12} />
              浏览器模拟
            </span>
          </div>
          <div className="editor-actions">
            <button className="button button-small button-ghost" type="button" onClick={onCheck} disabled={checking}>
              <IconCheck size={15} />
              {checking ? '检查中…' : '检查任务'}
            </button>
            <button className="button button-small button-quiet" type="button" onClick={onResetRequest}>
              <IconRotate size={15} />
              重置本课
            </button>
          </div>
        </div>

        <div className="api-scroll">
          <div className="api-request">
            <label className="field-label" htmlFor="api-method">
              请求方法
            </label>
            <div className="request-line">
              <select
                id="api-method"
                className={`select method-select ${method.toLowerCase()}`}
                value={method}
                onChange={(event) => setMethod(event.target.value as HttpMethod)}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
              </select>
              <input
                className="text-input path-input"
                value={path}
                onChange={(event) => setPath(event.target.value)}
                aria-label="请求路径"
                spellCheck={false}
              />
              <button className="button button-primary send-button" type="button" onClick={() => void send()} disabled={sending}>
                <IconSend size={16} />
                {sending ? '发送中…' : '发送请求'}
              </button>
            </div>

            <div className="field-row">
              <label className="field-label" htmlFor="api-body">
                请求体（JSON）
              </label>
              <span className="field-hint">GET 通常留空；POST 需要合法 JSON</span>
            </div>
            <textarea
              id="api-body"
              className="text-area body-editor"
              value={bodyText}
              onChange={(event) => setBodyText(event.target.value)}
              placeholder={'POST 示例：\n{\n  "name": "小林",\n  "content": "你好"\n}'}
              spellCheck={false}
              rows={7}
            />

            <div className="preset-row">
              <span className="preset-label">快速填入</span>
              <button type="button" className="chip-button" onClick={() => applyPreset('GET', '')}>
                GET 读取
              </button>
              <button type="button" className="chip-button" onClick={() => applyPreset('POST', POST_EXAMPLE)}>
                POST 提交
              </button>
              <button
                type="button"
                className="chip-button"
                onClick={() => applyPreset('POST', JSON.stringify({ content: '' }, null, 2))}
              >
                空内容
              </button>
              {lesson.id === 5 ? (
                <button
                  type="button"
                  className="chip-button"
                  onClick={() =>
                    applyPreset(
                      'POST',
                      JSON.stringify(
                        { name: '测试同学', content: '这句话明显超过了十个字，用来测试最大长度规则。' },
                        null,
                        2,
                      ),
                    )
                  }
                >
                  超长内容
                </button>
              ) : null}
            </div>

            <div className="request-preview">
              <div className="code-label">请求预览</div>
              <pre className="code-snippet">
                <code>{`${method} ${path || '/'}
Content-Type: application/json
Accept: application/json

${bodyText || '（无请求体）'}`}</code>
              </pre>
            </div>

            {localError ? (
              <div className="inline-note danger">
                <IconAlert size={15} />
                <span>{localError}</span>
              </div>
            ) : null}

            <p className="kbd-hint api-shortcut">
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd> 发送请求 · 请求与响应都会记录到历史
            </p>
          </div>

          {lesson.id === 5 ? (
            <div className="rules-card">
              <div className="rules-head">
                <div>
                  <h3>校验规则</h3>
                  <p>修改后点击「应用规则」，下一次请求按新规则判断。</p>
                </div>
                <span className="badge-soft">可编辑</span>
              </div>
              <div className="rule-grid">
                <label className="switch-row">
                  <span>
                    <strong>内容必填</strong>
                    <small>为空时返回 400</small>
                  </span>
                  <span className="switch">
                    <input
                      type="checkbox"
                      checked={ruleContent}
                      onChange={(event) => setRuleContent(event.target.checked)}
                    />
                    <span className="switch-track" />
                  </span>
                </label>
                <label className="switch-row">
                  <span>
                    <strong>昵称必填</strong>
                    <small>为空时返回 400</small>
                  </span>
                  <span className="switch">
                    <input
                      type="checkbox"
                      checked={ruleName}
                      onChange={(event) => setRuleName(event.target.checked)}
                    />
                    <span className="switch-track" />
                  </span>
                </label>
                <label className="number-row">
                  <span>
                    <strong>最大长度</strong>
                    <small>超出时返回 400</small>
                  </span>
                  <input
                    className="text-input number-input"
                    type="number"
                    min={1}
                    max={500}
                    value={ruleMax}
                    onChange={(event) => setRuleMax(event.target.value)}
                  />
                </label>
              </div>
              <div className="rules-actions">
                <button className="button button-small button-primary" type="button" onClick={applyRules}>
                  应用规则
                </button>
                <span className="rule-active">
                  当前生效：内容{progress.rules.requireContent ? '必填' : '选填'} · 昵称
                  {progress.rules.requireName ? '必填' : '选填'} · 最多 {progress.rules.maxLength} 字
                </span>
              </div>
              {ruleMessage ? <p className="rule-message">{ruleMessage}</p> : null}
              <p className="rule-note">
                <RichText text="真实后端也会做同样的检查。前端提示只是体验优化，不能替代后端校验。" />
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="panel result-panel" data-panel="result" aria-label="API 响应">
        <div className="panel-head">
          <span className="panel-label">响应与历史</span>
          <span className="panel-hint">状态码优先</span>
        </div>
        <div className="result-scroll">
          {response ? (
            <div className={`response-card ${statusTone}`}>
              <div className="response-head">
                <span className="status-code">{response.status}</span>
                <span className="status-text">{response.statusText}</span>
                <span className="response-time">{response.durationMs} ms</span>
              </div>
              <div className="response-meta">
                <span>{method} {path}</span>
                <span>
                  {response.body.ok ? '请求成功' : `错误码：${response.body.error?.code ?? 'UNKNOWN'}`}
                </span>
              </div>
              {!response.body.ok && response.body.error ? (
                <p className="response-message">{response.body.error.message}</p>
              ) : null}
              {response.body.ok && response.body.data ? (
                <p className="response-message">共返回 {response.body.data.length} 条留言。</p>
              ) : null}
              {response.body.ok && response.body.message ? (
                <p className="response-message">
                  已创建留言 #{response.body.message.id}：{response.body.message.content}
                </p>
              ) : null}
              <pre className="json-view">
                <code>{prettyResponse}</code>
              </pre>
            </div>
          ) : (
            <div className="empty-state">
              <IconSend size={26} />
              <h3>还没有发送请求</h3>
              <p>选择 GET 或 POST，填写路径和请求体，然后点击「发送请求」。</p>
            </div>
          )}

          <div className="history-block">
            <div className="history-head">
              <h3>请求历史</h3>
              <span>最近 {progress.apiHistory.length} 条</span>
            </div>
            {progress.apiHistory.length === 0 ? (
              <p className="muted-text">发送请求后，这里会保留请求和响应的摘要。</p>
            ) : (
              <ul className="history-list">
                {progress.apiHistory.slice(0, 12).map((record) => (
                  <li key={record.id}>
                    <button
                      type="button"
                      className="history-item"
                      onClick={() => {
                        setMethod(record.method);
                        setPath(record.path);
                        setBodyText(record.bodyText);
                      }}
                      title="点击填入这次请求"
                    >
                      <span className={`method-badge ${record.method.toLowerCase()}`}>{record.method}</span>
                      <span className="history-path">{record.path}</span>
                      <span className={`history-status ${record.status < 300 ? 'ok' : 'bad'}`}>
                        {record.status}
                      </span>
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
