import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import TypeScriptWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
import { useEffect, useRef } from 'react';

import { useIsDark } from './useIsDark';

// Type checking runs in background threads, so typing stays smooth.
self.MonacoEnvironment = {
  getWorker: (_id, label) =>
    label === 'typescript' || label === 'javascript' ? new TypeScriptWorker() : new EditorWorker(),
};

monaco.typescript.typescriptDefaults.setCompilerOptions({
  strict: true,
  target: monaco.typescript.ScriptTarget.ESNext,
  module: monaco.typescript.ModuleKind.ESNext,
  moduleResolution: monaco.typescript.ModuleResolutionKind.NodeJs,
  noEmit: true,
});
monaco.typescript.typescriptDefaults.setEagerModelSync(true);

interface CodeEditorProps {
  /** Contents to open with, keyed by path. */
  files: Record<string, string>;
  path: string;
  readOnly: boolean;
  onChange: (path: string, content: string) => void;
}

export default function CodeEditor({ files, path, readOnly, onChange }: CodeEditorProps) {
  const container = useRef<HTMLDivElement>(null);
  const editor = useRef<monaco.editor.IStandaloneCodeEditor>(null);
  const changed = useRef(onChange);
  const initialFiles = useRef(files);
  const dark = useIsDark();

  useEffect(() => {
    changed.current = onChange;
  }, [onChange]);

  // Every file gets a model up front, so imports between files resolve.
  useEffect(() => {
    if (!container.current) return;
    const models = Object.entries(initialFiles.current).map(([file, content]) => {
      const model = monaco.editor.createModel(content, undefined, monaco.Uri.file(file));
      model.onDidChangeContent(() => changed.current(file, model.getValue()));
      return model;
    });
    const instance = monaco.editor.create(container.current, {
      model: null,
      automaticLayout: true,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      tabSize: 2,
      fontSize: 13,
    });
    editor.current = instance;

    return () => {
      instance.dispose();
      models.forEach((model) => model.dispose());
    };
  }, []);

  useEffect(() => {
    editor.current?.setModel(monaco.editor.getModel(monaco.Uri.file(path)));
  }, [path]);

  useEffect(() => {
    editor.current?.updateOptions({ readOnly });
  }, [readOnly]);

  useEffect(() => {
    monaco.editor.setTheme(dark ? 'vs-dark' : 'vs');
  }, [dark]);

  return <div ref={container} className="h-full min-h-0" />;
}
