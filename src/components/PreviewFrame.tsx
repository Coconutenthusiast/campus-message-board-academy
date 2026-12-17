import { useEffect, useRef, useState } from 'react';
import type { PreviewError } from '../lib/errors';

interface PreviewFrameProps {
  doc: string;
  previewId: string;
  title: string;
  narrow?: boolean;
  onError?: (error: PreviewError) => void;
  onResetErrors?: () => void;
}

export function PreviewFrame({
  doc,
  previewId,
  title,
  narrow = false,
  onError,
  onResetErrors,
}: PreviewFrameProps) {
  const [loaded, setLoaded] = useState(false);
  const errorRef = useRef(onError);
  const resetRef = useRef(onResetErrors);
  errorRef.current = onError;
  resetRef.current = onResetErrors;

  useEffect(() => {
    resetRef.current?.();
    setLoaded(false);
  }, [doc, previewId]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data = event.data as
        | { type?: string; previewId?: string; error?: PreviewError }
        | undefined;
      if (!data || data.type !== 'campus-preview-error') return;
      if (data.previewId !== previewId) return;
      if (data.error) errorRef.current?.(data.error);
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [previewId]);

  return (
    <div className={`preview-frame${narrow ? ' is-narrow' : ''}${loaded ? ' is-ready' : ''}`}>
      {!loaded ? <div className="preview-loading">预览准备中…</div> : null}
      <iframe
        key={`${previewId}-${doc.length}`}
        title={title}
        srcDoc={doc}
        sandbox="allow-scripts allow-same-origin allow-forms"
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}
