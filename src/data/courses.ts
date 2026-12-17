import type { Lesson } from '../types';
import { STARTER_CSS, STARTER_HTML, STARTER_JS } from './project';

const starter = {
  html: STARTER_HTML,
  css: STARTER_CSS,
  js: STARTER_JS,
};

export const LESSONS: Lesson[] = [
  {
    id: 1,
    title: '用 HTML 搭出留言板的骨架',
    shortTitle: 'HTML',
    tagline: '标题、列表和表单，先把内容放对位置。',
    duration: '20–30 分钟',
    tool: 'code',
    activeFile: 'html',
    goals: [
      '看懂并修改 h1、ul、li、form 等基础标签',
      '为留言板添加三条留言和一个留言表单',
      '理解 id 的作用，为后面的 CSS 和 JavaScript 做准备',
    ],
    intro: [
      'HTML（超文本标记语言）负责网页的「内容结构」。它用一组标签告诉浏览器：哪一行是标题、哪一段是说明、哪些内容组成列表、哪里是表单。',
      '标签通常成对出现：`<h1>` 开始，`</h1>` 结束。`id` 是元素的唯一名字，后面的 CSS 和 JavaScript 会靠它找到元素。',
      '这一课不用安装任何软件。左边写代码，右边的隔离预览会自动更新；改完记得点「检查任务」。',
    ],
    keyPoints: ['标题用 <h1>', '列表用 <ul> + <li>', '表单用 <form> + <textarea> + <button>', '给关键元素加 id'],
    tasks: [
      {
        id: 'l1-title',
        title: '改掉页面标题',
        description:
          '把 `<h1>` 里的「我的留言板」改成「校园留言板」。只改文字，不要删掉标签。',
        hintIdea: '先找到 `<h1>` 和 `</h1>`，它们中间的文字就是页面大标题。',
        hintCode: '<h1>校园留言板</h1>',
      },
      {
        id: 'l1-list',
        title: '添加三条留言',
        description:
          '在 `<ul id="message-list">` 里添加至少 3 个 `<li>`，每个 `<li>` 写一句留言。',
        hintIdea: '每一条留言都需要一个 `<li>` 包起来，并且放在 `<ul>` 与 `</ul>` 之间。',
        hintCode: `<ul id="message-list" class="message-list">
  <li>图书馆三楼靠窗的位置，下午阳光很好。</li>
  <li>周五晚自习后操场集合，一起练接力。</li>
  <li>食堂二楼新出了番茄牛腩饭。</li>
</ul>`,
      },
      {
        id: 'l1-form',
        title: '添加留言表单',
        description:
          '在 `<main>` 里添加 `<form>`，里面包含 `<textarea>` 和提交按钮 `<button type="submit">`。建议加上 `id="message-form"`、`id="message-input"`、`id="form-tip"`，第 3 课会用到。',
        hintIdea:
          '表单是用户输入区域的容器。输入框用 `<textarea>`，提交按钮要放在 `<form>` 内部。',
        hintCode: `<form id="message-form" class="message-form">
  <label for="message-input">留言内容</label>
  <textarea id="message-input" name="content" rows="4" placeholder="写点什么…"></textarea>
  <p id="form-tip" class="form-tip" aria-live="polite"></p>
  <button type="submit">发布留言</button>
</form>`,
      },
    ],
    passConditions: [
      '页面大标题的文字是「校园留言板」。',
      '留言列表里至少有 3 条 li 留言。',
      '页面上存在一个包含 textarea 和提交按钮的 form。',
    ],
    mistake: {
      title: '标签没闭合，或者 li 写到了 ul 外面',
      symptom: '预览里的留言没有形成列表，后面的内容也被挤进了列表项。',
      fix: '每个 `<li>` 都要有对应的 `</li>`，并且必须写在 `<ul>` 与 `</ul>` 中间。用缩进检查层级：li 应该比 ul 多缩进一级。',
      example: `<ul>
  <li>第一条留言</li>
  <li>第二条留言</li>
</ul>`,
    },
    starter,
    references: [
      {
        title: '常用标签速查',
        intro: '这一课只会用到下面几个标签，不需要背，写的时候可以对照。',
        codeLabel: 'HTML',
        code: `<h1>页面大标题</h1>
<p>一段说明文字</p>
<ul>
  <li>列表项</li>
</ul>
<form>
  <textarea></textarea>
  <button type="submit">提交</button>
</form>`,
      },
    ],
  },
  {
    id: 2,
    title: '用 CSS 给留言板穿上衣服',
    shortTitle: 'CSS',
    tagline: '颜色、间距、圆角，还有窄屏适配。',
    duration: '25–35 分钟',
    tool: 'code',
    activeFile: 'css',
    goals: [
      '理解选择器、属性和「盒子模型」',
      '为留言卡片和按钮设置背景、内边距、圆角与间距',
      '用 @media 媒体查询让页面在窄屏下也好看',
    ],
    intro: [
      'CSS 是网页的「衣服」。同样的 HTML，换一套 CSS，就能从朴素的白纸变成有层次的卡片界面。',
      '写 CSS 的基本格式是：选择器 + 一对花括号，花括号里写「属性: 值;」。例如 `.message-list li { padding: 16px; }`。',
      '每一条留言、每一个按钮在浏览器眼里都是一个矩形盒子。`padding` 是盒子内部留白，`margin` 是盒子外面的距离，`border-radius` 控制圆角。',
    ],
    keyPoints: ['选择器匹配元素', 'padding / margin / border-radius', 'flex 或 grid 处理间距', '@media (max-width: 600px)'],
    tasks: [
      {
        id: 'l2-cards',
        title: '给留言卡片加外观',
        description:
          '为留言列表项设置可见的背景色、至少 8px 的内边距和至少 6px 的圆角。',
        hintIdea:
          '用 `.message-list li` 选中每一条留言，再设置 `background`、`padding`、`border-radius`，可以再加一条细边框。',
        hintCode: `.message-list li {
  padding: 16px;
  border-radius: 12px;
  background: #fffdf8;
  border: 1px solid #e4ddcd;
}`,
      },
      {
        id: 'l2-spacing',
        title: '拉开卡片间距',
        description: '让相邻留言之间至少有 12px 的间距。可以给 li 加 margin-bottom，或给列表加 gap。',
        hintIdea: '如果列表使用 grid 或 flex 布局，`gap` 是最省事的间距写法。',
        hintCode: `.message-list {
  display: grid;
  gap: 12px;
}`,
      },
      {
        id: 'l2-button',
        title: '把按钮做得更醒目',
        description:
          '发布按钮要有明显的背景色、至少 8px 的上下内边距，以及至少 6px 的圆角。',
        hintIdea: '用 `.message-form button` 选中按钮，设置 `background`、`color`、`padding` 和 `border-radius`。',
        hintCode: `.message-form button {
  padding: 10px 18px;
  border: 0;
  border-radius: 10px;
  background: #0f6b5c;
  color: #fff;
  font: inherit;
  cursor: pointer;
}`,
      },
      {
        id: 'l2-responsive',
        title: '加一条窄屏规则',
        description:
          '在 CSS 末尾添加 `@media (max-width: 600px)`，在窄屏下调整间距、字号或布局。用预览上方的「桌面 / 窄屏」按钮观察变化。',
        hintIdea:
          '媒体查询里的规则只在屏幕宽度满足条件时生效。窄屏通常要减小内边距、缩小标题、让多列变成一列。',
        hintCode: `@media (max-width: 600px) {
  .site-header {
    padding: 20px 16px 0;
  }
  .board {
    padding: 16px;
    gap: 20px;
  }
}`,
      },
    ],
    passConditions: [
      '留言卡片有可见背景、至少 8px 内边距和至少 6px 圆角。',
      '相邻留言之间至少有 12px 间距。',
      '发布按钮有醒目背景、内边距和圆角。',
      'CSS 中包含一条窄屏 @media 规则。',
    ],
    mistake: {
      title: '选择器写错，或者花括号 / 分号漏了',
      symptom: '写了样式但预览没有任何变化，后面的规则也一起失效。',
      fix: '检查类名是否和 HTML 一致（`.message-list` 前面的点不能少），每条声明后要有分号，最后的花括号要闭合。',
      example: `.message-list li {
  padding: 16px;
  border-radius: 12px;
}`,
    },
    starter,
    references: [
      {
        title: '盒子模型一眼看懂',
        intro: '内容 → padding（内边距）→ border（边框）→ margin（外边距）。调间距时先判断应该改里面还是外面。',
        codeLabel: 'CSS',
        code: `.message-list li {
  padding: 16px;      /* 卡片内部留白 */
  margin-bottom: 12px; /* 卡片之间距离 */
  border-radius: 12px; /* 圆角 */
  background: #fffdf8;
}`,
      },
    ],
  },
  {
    id: 3,
    title: '用 JavaScript 让按钮动起来',
    shortTitle: 'JavaScript',
    tagline: '读取输入、拦截提交、给出反馈。',
    duration: '30–40 分钟',
    tool: 'code',
    activeFile: 'js',
    goals: [
      '用 document.querySelector 找到页面元素',
      '监听表单的 submit 事件并阻止页面刷新',
      '根据输入内容做出「空内容提示」和「成功发布」两种反馈',
    ],
    intro: [
      'HTML 是骨架，CSS 是外观，JavaScript 负责「行为」。用户点击发布按钮时发生了什么，由 JavaScript 决定。',
      '浏览器会把页面解析成一棵「DOM 树」。`document.querySelector("#message-form")` 就是按 id 在树里找到表单元素。',
      '表单默认提交会刷新页面。我们需要用 `event.preventDefault()` 拦住它，然后自己读取输入框的值、更新页面。',
    ],
    keyPoints: ['querySelector 取元素', 'submit 事件', 'event.preventDefault()', 'value / textContent / appendChild'],
    tasks: [
      {
        id: 'l3-handler',
        title: '监听提交事件',
        description:
          '用 `querySelector` 找到表单，监听 `submit` 事件，并在处理函数里调用 `event.preventDefault()` 阻止页面刷新。',
        hintIdea:
          '先取到表单元素，再调用它的 `addEventListener("submit", 函数)`。函数收到的第一个参数就是事件对象。',
        hintCode: `const form = document.querySelector('#message-form');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // 后面在这里读取输入内容
});`,
      },
      {
        id: 'l3-empty',
        title: '处理空留言',
        description:
          '当输入内容去掉首尾空格后为空时，在页面的提示元素里显示中文提示（包含「不能为空」），并且不要新增留言。',
        hintIdea:
          '用 `input.value.trim()` 去掉首尾空格。空字符串在条件判断里是假值，可以用 `if (!content)`。',
        hintCode: `const content = input.value.trim();

if (!content) {
  tip.textContent = '留言内容不能为空，请写点什么再发布。';
  return;
}`,
      },
      {
        id: 'l3-append',
        title: '发布有效留言',
        description:
          '内容有效时，创建新的 `li` 加入 `#message-list`，显示留言文字，并清空输入框。',
        hintIdea:
          '用 `document.createElement("li")` 创建元素，用 `textContent` 写入文字，再用 `appendChild` 或 `prepend` 放到列表里。',
        hintCode: `const li = document.createElement('li');
li.className = 'message-card';
li.textContent = content;
list.prepend(li);
input.value = '';
tip.textContent = '留言已发布。';`,
      },
    ],
    passConditions: [
      '提交表单时页面不会刷新。',
      '空内容提交时出现包含「不能为空」的中文提示，留言数量不增加。',
      '有效内容提交后列表新增一条留言，输入框被清空。',
    ],
    mistake: {
      title: 'querySelector 返回 null',
      symptom: '预览里出现「Cannot read properties of null」或「Cannot read properties of undefined」。',
      fix: '元素 id 拼错了，或者脚本运行在元素出现之前。检查 HTML 里的 id 是否与 JS 一致；确认脚本放在页面内容之后，或使用 defer。',
      example: `// HTML: <form id="message-form">
const form = document.querySelector('#message-form');
if (!form) {
  console.warn('没有找到表单，请检查 id');
}`,
    },
    starter,
    references: [
      {
        title: '这一课用到的 DOM 方法',
        codeLabel: 'JavaScript',
        code: `document.querySelector('#message-form') // 找到元素
element.value                // 读取输入框内容
element.textContent = '...'  // 修改文字
document.createElement('li') // 创建元素
list.prepend(li)             // 放到列表最前面
input.value = ''             // 清空输入框`,
      },
    ],
  },
  {
    id: 4,
    title: 'HTTP 与 API：和服务器说话',
    shortTitle: 'HTTP / API',
    tagline: 'GET 读取，POST 提交，看懂状态码和 JSON。',
    duration: '25–35 分钟',
    tool: 'api',
    goals: [
      '理解请求方法、路径、请求体、状态码和 JSON 响应',
      '用 GET /api/messages 读取留言',
      '用 POST /api/messages 提交留言，并再次读取确认',
    ],
    intro: [
      '网页和服务器之间通过 HTTP 交流。一次请求至少包含：方法（GET 或 POST）、路径（例如 `/api/messages`），有时还有请求体。',
      'GET 用来读取数据，POST 用来提交数据。服务器会返回一个状态码：200 表示成功读取，201 表示创建成功，400 表示请求有问题。',
      '本课的 API 在浏览器里模拟运行，界面标有「浏览器模拟」。它和真实服务器的接口路径、字段、状态码保持一致。',
    ],
    keyPoints: ['GET 读取', 'POST 提交', 'JSON 请求体', '200 / 201 / 400'],
    tasks: [
      {
        id: 'l4-get',
        title: '读取留言列表',
        description:
          '在 API 实验台选择 GET，路径填 `/api/messages`，点击发送。确认状态码是 200，JSON 的 `data` 里至少有 3 条留言。',
        hintIdea: 'GET 请求不需要请求体。发送后先看状态码，再看响应 JSON 里的 data 数组。',
        hintCode: '方法：GET\n路径：/api/messages\n请求体：留空',
      },
      {
        id: 'l4-post',
        title: '提交一条新留言',
        description:
          '把方法改成 POST，路径不变，请求体写合法 JSON（至少包含 `content` 字段）。确认状态码是 201，响应里有一条带 id 的新留言。',
        hintIdea:
          'JSON 的键和字符串都要用双引号。请求体里写 `{"name":"你的昵称","content":"你的留言"}`。',
        hintCode: `{
  "name": "小林",
  "content": "第一次通过 API 留言！"
}`,
      },
      {
        id: 'l4-get-again',
        title: '再读一次，确认写入',
        description: '再发送一次 GET /api/messages，在返回的 data 里找到你刚提交的留言内容。',
        hintIdea: '把方法改回 GET，清空请求体，再点发送。新留言通常排在最前面。',
        hintCode: '方法：GET\n路径：/api/messages\n请求体：留空',
      },
    ],
    passConditions: [
      '成功发送 GET /api/messages，状态码 200，data 至少 3 条。',
      '成功发送 POST /api/messages，状态码 201。',
      'POST 之后再次 GET，响应中包含刚提交的留言内容。',
    ],
    mistake: {
      title: 'JSON 用了单引号或漏了引号',
      symptom: '状态码返回 400，错误码是 BAD_JSON，提示请求体不是有效 JSON。',
      fix: 'JSON 只接受双引号。键名和字符串都要用 `"` 包起来；最后一组键值对后面不要加逗号。',
      example: `{
  "name": "小林",
  "content": "这次用的是双引号"
}`,
    },
    starter,
    references: [
      {
        title: '状态码速查',
        steps: [
          '200 OK：请求成功，服务器返回了数据。',
          '201 Created：创建成功，通常用于 POST 新建资源。',
          '400 Bad Request：请求格式或内容有问题，需要修改后重试。',
          '404 Not Found：接口路径不存在。',
          '405 Method Not Allowed：路径存在，但不支持这个请求方法。',
        ],
      },
      {
        title: '真实网页里怎么发请求',
        intro: '实验台模拟的是浏览器原生的 fetch 调用。以后写真实项目时，代码形态完全一样。',
        codeLabel: 'JavaScript',
        code: `const response = await fetch('/api/messages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: '小林', content: '你好' })
});

const result = await response.json();
console.log(response.status, result);`,
      },
    ],
  },
  {
    id: 5,
    title: '后端逻辑：服务器如何判断',
    shortTitle: '后端校验',
    tagline: '调整规则，走通 201 和 400 两条路径。',
    duration: '25–35 分钟',
    tool: 'api',
    goals: [
      '理解后端为什么必须再次校验数据',
      '调整模拟接口的校验规则',
      '分别观察成功（201）和失败（400）两条处理路径',
    ],
    intro: [
      '前端校验是为了让用户及时得到提示，但请求可以被绕过。真正决定数据能不能写入数据库的，是后端校验。',
      '一个可靠的后端会按顺序检查：JSON 是否能解析、必填字段是否存在、长度是否超限、格式是否正确。任何一步失败都返回 400，并说明原因。',
      '这一课你可以直接修改模拟接口的规则。修改后，下一次请求就会按新规则判断；界面上的「浏览器模拟」标签会一直提醒你当前环境。',
    ],
    keyPoints: ['永远不要相信客户端', '先校验，再写库', '400 返回错误码和原因', '201 返回创建结果'],
    tasks: [
      {
        id: 'l5-empty',
        title: '空内容返回 400',
        description:
          '保持默认规则，发送 POST 请求，请求体为 `{"content":""}`。确认状态码是 400，错误码是 `EMPTY_CONTENT`。',
        hintIdea: '默认规则要求内容必填。空字符串或只有空格都应该被拒绝。',
        hintCode: 'POST /api/messages\n\n{"content":""}',
      },
      {
        id: 'l5-valid',
        title: '有效留言返回 201',
        description:
          '再提交一条内容有效的留言，确认状态码是 201。可以再发一次 GET，确认这条留言已经写入。',
        hintIdea: '内容非空且不超过最大长度，就应该通过校验并拿到 201。',
        hintCode: `{
  "name": "阿澄",
  "content": "这条留言符合规则，应该返回 201。"
}`,
      },
      {
        id: 'l5-rule',
        title: '调整规则并触发 400',
        description:
          '在「校验规则」面板把最大长度改为 10（或更小），或者打开「昵称必填」，然后提交一份不符合规则的留言，观察 400（`TOO_LONG` 或 `NAME_REQUIRED`）。',
        hintIdea:
          '改完规则后要点击「应用规则」再发请求。错误响应会告诉你触发了哪条规则，以及限制是多少。',
        hintCode: `规则：最大长度 = 10
请求体：{"content":"这句话明显超过十个字了"}

预期：400 / TOO_LONG`,
      },
    ],
    passConditions: [
      '空内容触发 400，错误码为 EMPTY_CONTENT。',
      '有效内容触发 201。',
      '修改规则后，不合规内容触发 400，错误码为 TOO_LONG 或 NAME_REQUIRED。',
    ],
    mistake: {
      title: '校验失败却返回 200',
      symptom: '前端收到「成功」响应，但数据并没有真正写入，问题被掩盖了。',
      fix: '校验失败必须返回 4xx 状态码，并在 JSON 里给出错误码和可读原因。成功创建用 201，不要所有情况都返回 200。',
      example: `// 错误：校验失败仍返回 200
return { status: 200, body: { ok: false } };

// 正确：用 400 表示请求有问题
return { status: 400, body: { ok: false, error: { code: 'EMPTY_CONTENT' } } };`,
    },
    starter,
    references: [
      {
        title: '模拟接口的校验顺序',
        steps: [
          '1. 解析 JSON：格式错误 → 400 BAD_JSON。',
          '2. 内容必填：为空 → 400 EMPTY_CONTENT。',
          '3. 长度限制：超过最大长度 → 400 TOO_LONG。',
          '4. 昵称必填：开启后为空 → 400 NAME_REQUIRED。',
          '5. 全部通过 → 写入数据库 → 201 Created。',
        ],
      },
    ],
  },
  {
    id: 6,
    title: '数据库：把留言真正存起来',
    shortTitle: 'SQLite',
    tagline: 'SELECT、WHERE、INSERT，看清数据怎么进出。',
    duration: '25–35 分钟',
    tool: 'db',
    goals: [
      '理解数据表、行、列和字段类型',
      '执行 SELECT 和 WHERE 查询并阅读结果表',
      '新增一条留言，再查询确认它被持久化',
    ],
    intro: [
      '数据库是「有结构的文件」。留言表 `messages` 有四个字段：id、name、content、created_at。每一行就是一条留言。',
      '查询用 SELECT：`SELECT * FROM messages;` 表示取出所有列。加 WHERE 可以筛选，例如只看内容里包含「食堂」的留言。',
      '这一课使用浏览器内的 SQLite，依赖已随站点打包，不需要安装数据库。你写的 SQL 和真实 SQLite 完全一致，全栈下载版也使用同样的表结构。',
    ],
    keyPoints: ['表 / 行 / 列', 'SELECT * FROM messages', 'WHERE 条件筛选', 'INSERT 写入'],
    tasks: [
      {
        id: 'l6-select',
        title: '查看全部留言',
        description: '执行 `SELECT * FROM messages;`，结果表至少显示 3 行种子留言。',
        hintIdea: '星号 `*` 表示所有列。点击「执行查询」后，右侧会出现列的标题和数据行。',
        hintCode: 'SELECT * FROM messages;',
      },
      {
        id: 'l6-where',
        title: '用 WHERE 筛选',
        description:
          '写一条带 `WHERE` 的查询，例如按内容筛选，结果只显示符合条件的留言。',
        hintIdea:
          '文本条件要用单引号包起来，LIKE 配合 `%` 可以做模糊匹配。',
        hintCode: "SELECT * FROM messages WHERE content LIKE '%食堂%';",
      },
      {
        id: 'l6-insert',
        title: '新增并重新查询',
        description:
          '点击「新增一条示例留言」，或执行一条 INSERT，然后重新查询，结果至少出现 4 行。',
        hintIdea:
          'INSERT 需要提供 name、content 和 created_at。新增后要再执行一次 SELECT，才能在结果表里看到它。',
        hintCode: `INSERT INTO messages (name, content, created_at)
VALUES ('小夏', '数据库课打卡', '2026-12-09T12:00:00.000Z');

SELECT * FROM messages;`,
      },
    ],
    passConditions: [
      '成功执行 SELECT，结果不少于 3 行。',
      '成功执行带 WHERE 的查询，并返回至少 1 行。',
      '新增留言后重新查询，结果不少于 4 行。',
    ],
    mistake: {
      title: '文本值忘记加引号，或表名拼错',
      symptom: '出现 near ... syntax error、no such column 或 no such table。',
      fix: '文本要用单引号包住，列名和表名不要加引号。不确定字段名时，先执行 SELECT * FROM messages; 看结果表。',
      example: `-- 正确
SELECT * FROM messages WHERE name = '小林';

-- 错误：小林 是文本，需要引号
SELECT * FROM messages WHERE name = 小林;`,
    },
    starter,
    references: [
      {
        title: '本课数据表结构',
        codeLabel: 'SQL',
        code: `CREATE TABLE messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  content    TEXT NOT NULL,
  created_at TEXT NOT NULL
);`,
      },
      {
        title: 'SQL 速查',
        codeLabel: 'SQL',
        code: `SELECT * FROM messages;                  -- 查询全部
SELECT name, content FROM messages;      -- 只取两列
SELECT * FROM messages WHERE name = '小林';
SELECT * FROM messages ORDER BY id DESC; -- 新的在前
INSERT INTO messages (name, content, created_at)
VALUES ('小夏', '你好', '2026-12-09T12:00:00.000Z');`,
      },
    ],
  },
  {
    id: 7,
    title: '发布与运行：把作品带出去',
    shortTitle: '发布上线',
    tagline: '导出静态网页，下载全栈项目，完成部署。',
    duration: '20–30 分钟',
    tool: 'publish',
    goals: [
      '理解静态网页与全栈应用的区别',
      '导出包含自己修改的静态网页，并知道如何部署',
      '下载 Node.js + SQLite 全栈项目，在 Windows 上启动并验证持久化',
    ],
    intro: [
      '你已经完成了页面结构、样式、交互、接口、后端校验和数据库。最后一步是让作品离开练习环境，变成别人可以打开的网页。',
      '静态网页（HTML/CSS/JS）可以免费部署到 Netlify、Vercel 或 GitHub Pages，但它没有真正的服务器和数据库。导出的页面会把留言保存在当前浏览器的 localStorage 里，仅用于演示。',
      '如果需要多个人共享留言、重启后仍保留数据，就需要全栈版：Node.js 提供接口，SQLite 把数据写入磁盘文件。下载包里已经准备好完整代码和 PowerShell 启动脚本。',
    ],
    keyPoints: ['静态托管', '全栈 = 前端 + 服务端 + 数据库', 'SQLite 文件持久化', '先本地验证，再部署'],
    tasks: [
      {
        id: 'l7-export',
        title: '导出你的静态网页',
        description:
          '点击「导出静态网页」，浏览器会下载 `campus-message-board.html`。用浏览器打开它，确认标题、样式和留言交互都包含你的修改。',
        hintIdea:
          '导出会把你在前几课保存的 HTML、CSS、JavaScript 合并成一个独立文件，不依赖本平台。',
        hintCode: '导出后双击 campus-message-board.html\n或把文件拖进浏览器窗口。',
      },
      {
        id: 'l7-fullstack',
        title: '下载并启动全栈版',
        description:
          '下载全栈压缩包，按下方 PowerShell 命令启动，打开 `http://localhost:3000`；新增留言并重启服务，确认数据仍在。',
        hintIdea:
          '全栈版使用真实的 Node.js HTTP 服务和 SQLite 文件。先解压，再在解压目录打开 PowerShell，运行 start.ps1。',
        hintCode: `cd message-board-fullstack
powershell -ExecutionPolicy Bypass -File .\\start.ps1
# 浏览器打开 http://localhost:3000`,
      },
    ],
    passConditions: [
      '已导出静态网页（浏览器完成下载）。',
      '已下载全栈项目压缩包。',
      '按发布清单完成一次静态部署或本地全栈启动验证。',
    ],
    mistake: {
      title: '把全栈项目直接双击打开，或传到静态托管',
      symptom: '页面能打开，但接口 404、留言无法保存，或者刷新后数据消失。',
      fix: '全栈版必须通过 Node.js 启动，由服务器同时提供页面和 /api/messages；纯静态托管无法运行 Node 和 SQLite。静态导出只适合展示，数据保存在浏览器本地。',
      example: `# 正确：先启动服务，再访问
node server.js
# 打开 http://localhost:3000`,
    },
    starter,
    references: [
      {
        title: '静态网页发布清单（约 5 分钟）',
        steps: [
          '1. 导出静态网页，把 campus-message-board.html 改名为 index.html。',
          '2. 新建一个空文件夹，把 index.html 放进去。',
          '3. 打开 https://app.netlify.com/drop，把整个文件夹拖进去。',
          '4. 等待上传完成，Netlify 会给你一个可公开访问的网址。',
          '5. 也可以把文件夹推到 GitHub，在仓库 Settings → Pages 中选择分支发布。',
        ],
      },
      {
        title: 'Windows PowerShell 启动全栈版',
        codeLabel: 'PowerShell',
        code: `# 1. 解压 message-board-fullstack.zip
# 2. 进入项目目录
cd message-board-fullstack

# 3. 启动（无需 npm install，项目零第三方依赖）
powershell -ExecutionPolicy Bypass -File .\\start.ps1

# 4. 浏览器打开
# http://localhost:3000

# 5. 验证接口
Invoke-RestMethod http://localhost:3000/api/messages

# 6. 停止服务：在窗口按 Ctrl + C`,
      },
      {
        title: '重启后数据还在吗？',
        intro:
          '全栈版把留言写入 data/messages.db。停止服务后再次启动，GET /api/messages 仍然能读到之前新增的留言。删除这个文件即可恢复初始示例数据。',
      },
    ],
  },
];

export const LESSON_MAP = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));

export function getLesson(id: number): Lesson | undefined {
  return LESSON_MAP.get(id as Lesson['id']);
}

export function nextLessonId(id: number): number | undefined {
  return id < LESSONS.length ? id + 1 : undefined;
}

export function prevLessonId(id: number): number | undefined {
  return id > 1 ? id - 1 : undefined;
}
