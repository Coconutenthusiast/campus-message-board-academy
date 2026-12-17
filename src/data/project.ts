// 七节课共用同一个「校园留言板」项目。这里放基础样式、参考成品和起始代码。

export const BASE_CSS = `/* 平台提供的基础排版，帮助你先看清内容结构 */
* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  background: #f7f3ea;
  color: #1c2a26;
  line-height: 1.65;
}

.site-header {
  max-width: 880px;
  margin: 0 auto;
  padding: 32px 20px 4px;
}

.site-header h1 {
  margin: 4px 0 8px;
  font-size: 2rem;
  line-height: 1.25;
}

.eyebrow {
  margin: 0;
  color: #0f6b5c;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.intro {
  margin: 0;
  color: #5b665f;
}

.board {
  max-width: 880px;
  margin: 0 auto;
  padding: 20px;
  display: grid;
  gap: 28px;
}

.messages h2,
.message-form h2 {
  margin: 0 0 12px;
  font-size: 1.05rem;
}

.message-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.message-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.message-form label {
  font-size: 0.88rem;
  font-weight: 600;
}

.message-form textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #cfc8b8;
  border-radius: 8px;
  font: inherit;
  resize: vertical;
}

.form-tip {
  min-height: 1.4em;
  margin: 0;
  color: #b42318;
  font-size: 0.88rem;
}

.form-tip.success {
  color: #0f6b5c;
}
`;

export const STARTER_HTML = `<header class="site-header">
  <p class="eyebrow">校园留言板 · 新手项目</p>
  <h1>我的留言板</h1>
  <p class="intro">把想对同学说的话留在这里。</p>
</header>

<main class="board">
  <section class="messages">
    <h2>最新留言</h2>
    <ul id="message-list" class="message-list">
      <!-- 任务 2：在这里添加 3 个 li 留言 -->
    </ul>
  </section>

  <!-- 任务 3：在这里添加留言表单 -->
</main>
`;

export const STARTER_CSS = `/* 第 2 课：从这里开始写 CSS。
   建议顺序：
   1. .message-list li 卡片样式
   2. 卡片之间的间距
   3. 表单按钮样式
   4. 窄屏 @media 规则
*/
`;

export const STARTER_JS = `// 第 3 课：让留言表单真正工作。
// 步骤提示：
// 1. 用 document.querySelector 找到表单、输入框、留言列表和提示元素
// 2. 监听表单的 submit 事件，并阻止页面刷新
// 3. 读取输入内容，内容为空时显示中文提示
// 4. 有内容时创建 li 追加到列表，并清空输入框
`;

export const REFERENCE_HTML = `<header class="site-header">
  <p class="eyebrow">校园留言板 · 新手项目</p>
  <h1>校园留言板</h1>
  <p class="intro">把想对同学说的话留在这里，发布前请确认内容。</p>
</header>

<main class="board">
  <section class="messages">
    <div class="section-heading">
      <h2>最新留言</h2>
      <span class="message-count">3 条</span>
    </div>
    <ul id="message-list" class="message-list">
      <li class="message-card">
        <div class="message-meta"><strong>小林</strong><span>今天 09:12</span></div>
        <p>图书馆三楼靠窗的位置，下午的阳光很好。</p>
      </li>
      <li class="message-card">
        <div class="message-meta"><strong>阿澄</strong><span>今天 10:40</span></div>
        <p>周五晚自习后操场集合，一起练接力。</p>
      </li>
      <li class="message-card">
        <div class="message-meta"><strong>匿名同学</strong><span>昨天 21:05</span></div>
        <p>食堂二楼新出的番茄牛腩饭值得一试。</p>
      </li>
    </ul>
  </section>

  <form id="message-form" class="message-form">
    <h2>写一条留言</h2>
    <label for="message-input">留言内容</label>
    <textarea id="message-input" name="content" rows="4" placeholder="写点什么…"></textarea>
    <p id="form-tip" class="form-tip" aria-live="polite"></p>
    <button type="submit">发布留言</button>
  </form>
</main>
`;

export const REFERENCE_CSS = `/* 参考成品样式：完成第 2 课后，你可以写得比这更好 */
body {
  background:
    radial-gradient(circle at 12% 0%, rgba(15, 107, 92, 0.08), transparent 32%),
    #f7f3ea;
}

.site-header {
  padding-top: 44px;
}

.site-header h1 {
  font-size: clamp(2rem, 5vw, 2.8rem);
  letter-spacing: -0.02em;
}

.board {
  grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.8fr);
  align-items: start;
  padding-bottom: 48px;
}

.section-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.message-count {
  color: #7b857f;
  font-size: 0.82rem;
}

.message-list {
  display: grid;
  gap: 12px;
}

.message-card {
  padding: 16px 18px;
  border: 1px solid #e4ddcd;
  border-radius: 14px;
  background: #fffdf8;
  box-shadow: 0 8px 22px rgba(40, 55, 48, 0.05);
}

.message-card .message-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
  color: #7b857f;
  font-size: 0.78rem;
}

.message-card .message-meta strong {
  color: #175c50;
  font-size: 0.9rem;
}

.message-card p {
  margin: 0;
  overflow-wrap: anywhere;
}

.message-form {
  position: sticky;
  top: 20px;
  padding: 18px;
  border: 1px solid #dbd4c4;
  border-radius: 16px;
  background: #fffdf8;
  box-shadow: 0 12px 28px rgba(40, 55, 48, 0.07);
}

.message-form textarea:focus {
  outline: 3px solid rgba(15, 107, 92, 0.15);
  border-color: #0f6b5c;
}

.message-form button {
  padding: 10px 16px;
  border: 0;
  border-radius: 10px;
  background: #0f6b5c;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.message-form button:hover {
  background: #0b5548;
}

@media (max-width: 720px) {
  .board {
    grid-template-columns: 1fr;
  }

  .message-form {
    position: static;
  }

  .site-header {
    padding-top: 28px;
  }
}
`;

export const REFERENCE_JS = `const form = document.querySelector('#message-form');
const input = document.querySelector('#message-input');
const list = document.querySelector('#message-list');
const tip = document.querySelector('#form-tip');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const content = input.value.trim();

  if (!content) {
    tip.textContent = '留言内容不能为空，请写点什么再发布。';
    tip.classList.remove('success');
    return;
  }

  const li = document.createElement('li');
  li.className = 'message-card';
  const meta = document.createElement('div');
  meta.className = 'message-meta';
  const name = document.createElement('strong');
  name.textContent = '我';
  const time = document.createElement('span');
  time.textContent = '刚刚';
  meta.append(name, time);
  const text = document.createElement('p');
  text.textContent = content;
  li.append(meta, text);
  list.prepend(li);

  input.value = '';
  tip.textContent = '留言已发布。';
  tip.classList.add('success');
});
`;

export const DEFAULT_WORKING_JS = `// 导出版本的基础交互（如果你还没有完成第 3 课）
const form = document.querySelector('#message-form');
const input = document.querySelector('#message-input');
const list = document.querySelector('#message-list');
const tip = document.querySelector('#form-tip');

if (form && input && list) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content) {
      if (tip) tip.textContent = '留言内容不能为空，请写点什么再发布。';
      return;
    }
    const li = document.createElement('li');
    li.className = 'message-card';
    const text = document.createElement('p');
    text.textContent = content;
    li.appendChild(text);
    list.prepend(li);
    input.value = '';
    if (tip) {
      tip.textContent = '留言已发布。';
      tip.classList.add('success');
    }
  });
}
`;
