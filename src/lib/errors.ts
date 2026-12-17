export interface PreviewError {
  message: string;
  kind: string;
  line: number;
  column: number;
  stack: string;
}

export interface ExplainedError {
  title: string;
  explanation: string;
  fix: string;
  line: number;
  snippet: string;
}

function extractName(message: string): string {
  const match = message.match(/([\w$]+) is not defined/);
  return match?.[1] ?? '';
}

export function explainError(error: PreviewError, jsSource: string): ExplainedError {
  const message = error.message || '未知错误';
  const definition = extractName(message);
  let title = '运行出错了';
  let explanation = message;
  let fix = '对照提示检查代码，修改后重新运行。';

  if (definition) {
    title = `变量或函数「${definition}」没有定义`;
    explanation = `代码里使用了 \`${definition}\`，但浏览器找不到它。通常是拼写不一致，或者还没有声明。`;
    fix = `检查名字是否拼错，并确认它已经用 const / let / function 声明。`;
  } else if (/Cannot read propert(?:y|ies) of null/i.test(message)) {
    title = '找不到页面元素';
    explanation =
      'querySelector 没有找到对应的元素，返回了 null，继续访问它的属性就报错了。';
    fix = '核对 HTML 里的 id 或 class 是否与 JS 中的选择器完全一致，并确认脚本在元素之后运行。';
  } else if (/Cannot read propert(?:y|ies) of undefined/i.test(message)) {
    title = '读取了 undefined 的属性';
    explanation = '某个变量还没有值，代码就继续访问它的属性了。';
    fix = '先确认变量已经赋值；如果不确定，可以在使用前用 console.log 打印看看。';
  } else if (/is not a function/i.test(message)) {
    title = '调用了不存在的函数';
    explanation = '这个值不是函数，可能是方法名写错了，或者元素还没有加载出来。';
    fix = '检查方法名拼写；确认选中的是元素而不是 null。';
  } else if (/Unexpected token/i.test(message)) {
    title = 'JavaScript 语法错误';
    explanation = `浏览器在解析代码时遇到了意外的符号：${message}`;
    fix = '重点检查括号、引号、逗号是否成对；中文标点不能用在代码里。';
  } else if (/Unexpected end of input/i.test(message)) {
    title = '代码没有写完';
    explanation = '括号、引号或花括号没有闭合，浏览器读到了文件末尾还没找到结尾。';
    fix = '从报错位置附近开始，检查每一对 ( )、{ }、[ ] 和引号。';
  } else if (/Unexpected identifier/i.test(message)) {
    title = '语法错误：出现了意外的名称';
    explanation = message;
    fix = '检查上一行是否漏了分号、逗号或右括号。';
  } else if (/Invalid or unexpected token/i.test(message)) {
    title = '出现了无法识别的字符';
    explanation = '代码里可能有中文引号、中文分号，或者字符串没有正确闭合。';
    fix = '把中文标点换成英文标点，确保字符串引号成对。';
  } else if (/Assignment to constant variable/i.test(message)) {
    title = '不能给 const 变量重新赋值';
    explanation = '用 const 声明的变量不能再次赋值。';
    fix = '如果这个值需要变化，把 const 改成 let。';
  } else if (/Failed to fetch|NetworkError/i.test(message)) {
    title = '网络请求失败';
    explanation = '浏览器没有成功完成请求，可能是路径写错，或页面不是通过服务器打开。';
    fix = '确认接口路径以 / 开头；全栈项目需要先启动 Node 服务，不能直接双击 HTML 文件。';
  } else if (error.kind === 'promise') {
    title = '异步操作出错';
    explanation = message;
    fix = '检查 async 函数里的 await 是否成功，必要时用 try / catch 捕获错误。';
  }

  const line = Number(error.line) || 0;
  let snippet = '';
  if (line > 0 && jsSource) {
    const lines = jsSource.split('\n');
    const start = Math.max(1, line - 1);
    const end = Math.min(lines.length, line + 1);
    snippet = lines
      .slice(start - 1, end)
      .map((text, index) => {
        const number = start + index;
        const marker = number === line ? '＞' : '  ';
        return `${marker} ${String(number).padStart(2, ' ')} | ${text}`;
      })
      .join('\n');
  }

  return { title, explanation, fix, line, snippet };
}
