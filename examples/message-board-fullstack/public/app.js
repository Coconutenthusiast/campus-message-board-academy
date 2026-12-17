const form = document.querySelector('#message-form');
const nameInput = document.querySelector('#name-input');
const input = document.querySelector('#message-input');
const list = document.querySelector('#message-list');
const tip = document.querySelector('#form-tip');
const countLabel = document.querySelector('#message-count');
const charCount = document.querySelector('#char-count');
const listStatus = document.querySelector('#list-status');
const submitButton = document.querySelector('#submit-button');

const MAX_LENGTH = 200;
let messages = [];

function setTip(text, tone = 'error') {
  tip.textContent = text;
  tip.className = tone === 'success' ? 'form-tip success' : 'form-tip';
}

function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '时间未知';
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

function renderCount() {
  countLabel.textContent = `${messages.length} 条`;
}

function renderList() {
  list.textContent = '';
  if (messages.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-card';
    empty.textContent = '还没有留言。写下第一条吧。';
    list.appendChild(empty);
    renderCount();
    return;
  }

  for (const message of messages) {
    const li = document.createElement('li');
    li.className = 'message-card';

    const meta = document.createElement('div');
    meta.className = 'message-meta';
    const name = document.createElement('strong');
    name.textContent = message.name || '匿名同学';
    const time = document.createElement('span');
    time.textContent = formatTime(message.createdAt);
    meta.append(name, time);

    const text = document.createElement('p');
    text.textContent = message.content;

    li.append(meta, text);
    list.appendChild(li);
  }
  renderCount();
}

async function loadMessages() {
  listStatus.textContent = '正在从服务器读取留言…';
  listStatus.className = 'list-status';
  try {
    const response = await fetch('/api/messages', { headers: { Accept: 'application/json' } });
    const body = await response.json();
    if (!response.ok || !body.ok) {
      throw new Error(body?.error?.message || `请求失败（${response.status}）`);
    }
    messages = Array.isArray(body.data) ? body.data : [];
    listStatus.textContent = `已连接服务器，共 ${messages.length} 条留言。`;
    renderList();
  } catch (error) {
    listStatus.textContent = `读取失败：${error.message}。请确认 Node.js 服务仍在运行。`;
    listStatus.className = 'list-status error';
  }
}

function updateCharCount() {
  charCount.textContent = `${input.value.length} / ${MAX_LENGTH}`;
}

input.addEventListener('input', updateCharCount);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const content = input.value.trim();
  const name = nameInput.value.trim();

  if (!content) {
    setTip('留言内容不能为空，请写点什么再发布。');
    input.focus();
    return;
  }

  if (content.length > MAX_LENGTH) {
    setTip(`留言内容最多 ${MAX_LENGTH} 个字符，当前 ${content.length} 个。`);
    input.focus();
    return;
  }

  submitButton.disabled = true;
  setTip('正在提交…', 'success');

  try {
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name, content }),
    });
    const body = await response.json();

    if (response.status !== 201 || !body.ok) {
      const message = body?.error?.message || `提交失败（${response.status}）`;
      setTip(message);
      return;
    }

    messages = [body.message, ...messages];
    renderList();
    input.value = '';
    nameInput.value = '';
    updateCharCount();
    setTip('留言已保存到服务器。', 'success');
    listStatus.textContent = `已连接服务器，共 ${messages.length} 条留言。`;
    listStatus.className = 'list-status';
  } catch (error) {
    setTip(`提交失败：${error.message}。请确认服务仍在运行。`);
  } finally {
    submitButton.disabled = false;
  }
});

updateCharCount();
loadMessages();
