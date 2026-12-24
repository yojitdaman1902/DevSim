import { type Lesson, LESSONS, type TrainingResponse } from '@devsim/shared';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { Loading } from '../components/tickets';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { DesktopOnly } from './DesktopOnly';
import { TestPanel } from './TestPanel';
import { useAutosave } from './useAutosave';
import { useTestRun } from './useTestRun';

const CodeEditor = lazy(() => import('./CodeEditor'));

const saveLabels = { saved: 'Saved', saving: 'Saving…', failed: 'Not saved. Check your connection.' };

export function LessonPage() {
  const { id = '' } = useParams();
  // The key reloads progress for every lesson, so a pass just earned is seen.
  return <Lessons key={id} id={id} />;
}

function Lessons({ id }: { id: string }) {
  const { data, error } = useApi<TrainingResponse>('/training');
  const index = LESSONS.findIndex((lesson) => lesson.id === id);
  const lesson = LESSONS[index];

  if (!lesson) return <Navigate to="/training" replace />;
  if (!data) {
    return (
      <main className="p-6">
        <Loading error={error} />
      </main>
    );
  }
  if (index > 0 && !data.lessons[index - 1]?.passed) return <Navigate to="/training" replace />;

  return (
    <DesktopOnly back="/training">
      <LessonWorkspace
        key={lesson.id}
        lesson={lesson}
        next={LESSONS[index + 1]}
        initialCode={data.lessons[index]?.code ?? lesson.starter}
        initiallyPassed={data.lessons[index]?.passed ?? false}
      />
    </DesktopOnly>
  );
}

interface LessonWorkspaceProps {
  lesson: Lesson;
  next: Lesson | undefined;
  initialCode: string;
  initiallyPassed: boolean;
}

function LessonWorkspace({ lesson, next, initialCode, initiallyPassed }: LessonWorkspaceProps) {
  const code = useRef(initialCode);
  const persist = useCallback(
    (_path: string, content: string) =>
      api<void>(`/training/${lesson.id}`, { method: 'PUT', body: { code: content } }),
    [lesson.id],
  );
  const { state, save, flush } = useAutosave(persist);
  const tests = useTestRun();
  const [passed, setPassed] = useState(initiallyPassed);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState({ version: 0, code: initialCode });

  function startOver() {
    if (!window.confirm('Replace your code with the starting code?')) return;
    setEditor({ version: editor.version + 1, code: lesson.starter });
    change(lesson.file, lesson.starter);
  }

  // Records the pass as soon as every test succeeds.
  useEffect(() => {
    if (!tests.passed) return;
    let ignore = false;
    flush()
      .then(() => api<void>(`/training/${lesson.id}`, { method: 'PUT', body: { code: code.current, passed: true } }))
      .then(
        () => {
          if (!ignore) setPassed(true);
        },
        (reason: unknown) => {
          if (!ignore) setError(reason instanceof Error ? reason.message : 'Could not record your pass');
        },
      );
    return () => {
      ignore = true;
    };
  }, [tests.passed, flush, lesson.id]);

  const change = (path: string, content: string) => {
    code.current = content;
    tests.clear();
    setError('');
    save(path, content);
  };

  return (
    <div className="flex h-dvh flex-col">
      <header style={{ colorScheme: 'dark' }} className="text-ink flex items-center gap-4 bg-[#2a1130] px-4 py-2 text-sm">
        <Link to="/training" className="text-link hover:underline">
          All lessons
        </Link>
        <h1 className="truncate font-medium">{lesson.title}</h1>
        <p role="status" className={`ml-auto shrink-0 ${state === 'failed' ? 'text-danger' : 'text-muted'}`}>
          {saveLabels[state]}
        </p>
        <button type="button" onClick={startOver} className="text-muted hover:text-ink shrink-0">
          Start over
        </button>
        <button
          type="button"
          disabled={tests.running}
          onClick={() => tests.run({ lessonId: lesson.id, code: code.current })}
          className="border-line hover:border-link shrink-0 rounded-lg border px-3 py-1.5 font-medium disabled:opacity-60"
        >
          {tests.running ? 'Running…' : 'Run tests'}
        </button>
        {passed && (
          <Link
            to={next ? `/training/${next.id}` : '/training'}
            className="bg-accent hover:bg-accent-hover shrink-0 rounded-lg px-3 py-1.5 font-medium text-white"
          >
            {next ? 'Next lesson' : 'Finish training'}
          </Link>
        )}
      </header>
      {error && (
        <p role="alert" className="text-danger px-4 py-2 text-sm">
          {error}
        </p>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-[22rem_1fr]">
        <aside className="border-line bg-surface space-y-3 overflow-y-auto border-r p-4 text-sm">
          {lesson.note.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <pre className="border-line bg-canvas whitespace-pre-wrap rounded-lg border p-3 font-mono text-xs">
            {lesson.example}
          </pre>
          <h2 className="font-semibold">Your task</h2>
          <p>{lesson.task}</p>
          <a href={lesson.reading} target="_blank" rel="noreferrer" className="text-link inline-block hover:underline">
            Read more (free)
          </a>
        </aside>
        <div className="flex min-h-0 min-w-0 flex-col">
          <div className="min-h-0 flex-1">
            <Suspense fallback={<p className="text-muted p-4 text-sm">Loading the editor…</p>}>
              <CodeEditor key={editor.version} files={{ [lesson.file]: editor.code }} path={lesson.file} readOnly={false} onChange={change} />
            </Suspense>
          </div>
          <TestPanel results={tests.results} error={tests.error} />
        </div>
      </div>
    </div>
  );
}
