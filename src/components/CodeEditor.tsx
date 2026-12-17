import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  type KeyboardEvent,
  type ChangeEvent,
} from 'react';

export interface CodeEditorHandle {
  focusLine: (line: number) => void;
  focus: () => void;
}

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
}

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(function CodeEditor(
  { value, onChange, ariaLabel, placeholder },
  ref,
) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lineCount = useMemo(() => value.split('\n').length, [value]);

  useImperativeHandle(ref, () => ({
    focusLine(line: number) {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const lines = value.split('\n');
      const safeLine = Math.min(Math.max(1, line), lines.length);
      let index = 0;
      for (let i = 0; i < safeLine - 1; i += 1) index += lines[i].length + 1;
      textarea.focus();
      textarea.setSelectionRange(index, index + lines[safeLine - 1].length);
      const style = window.getComputedStyle(textarea);
      const lineHeight = Number.parseFloat(style.lineHeight) || 22;
      textarea.scrollTop = Math.max(0, (safeLine - 4) * lineHeight);
      if (gutterRef.current) gutterRef.current.scrollTop = textarea.scrollTop;
    },
    focus() {
      textareaRef.current?.focus();
    },
  }));

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(event.target.value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const textarea = event.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const next = `${value.slice(0, start)}  ${value.slice(end)}`;
      onChange(next);
      window.requestAnimationFrame(() => {
        textarea.selectionStart = start + 2;
        textarea.selectionEnd = start + 2;
      });
    }
  };

  const lines = useMemo(
    () => Array.from({ length: lineCount }, (_, index) => String(index + 1)),
    [lineCount],
  );

  return (
    <div className="code-editor">
      <div className="editor-gutter" ref={gutterRef} aria-hidden="true">
        <div className="editor-gutter-inner">
          {lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
      </div>
      <textarea
        ref={textareaRef}
        className="editor-textarea"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onScroll={(event) => {
          if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop;
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        wrap="off"
        aria-label={ariaLabel}
        placeholder={placeholder}
      />
    </div>
  );
});
