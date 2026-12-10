'use client';

import { useId, useState } from 'react';
import type { ExamConfig, ExamMode, ExamStream } from './engine';

export interface ExamSetupProps {
  /** Subject options for the section drill, e.g. subjects present in the bank. */
  subjects: string[];
  onStart: (config: ExamConfig) => void;
  initialMode?: ExamMode;
  initialStream?: ExamStream;
  initialSubject?: string;
  disabled?: boolean;
  className?: string;
}

const MODE_OPTIONS: ReadonlyArray<{
  value: ExamMode;
  title: string;
  meta: string;
  description: string;
}> = [
  {
    value: 'full',
    title: 'Full mock',
    meta: '130 questions · 180 minutes',
    description: 'All five sections in exam order.',
  },
  {
    value: 'sprint',
    title: 'Sprint',
    meta: '30 questions · 30 minutes',
    description: 'A short mixed set across subjects.',
  },
  {
    value: 'section',
    title: 'Section drill',
    meta: 'Up to 30 questions · 36 minutes',
    description: 'One subject at a time.',
  },
];

const STREAMS: ReadonlyArray<ExamStream> = ['PCM', 'PCB'];

/**
 * Presentational mock-exam setup screen.
 * Holds only local selection state; no store imports.
 * The parent turns the config from onStart into a paper with buildMockPaper.
 */
export function ExamSetup({
  subjects,
  onStart,
  initialMode = 'full',
  initialStream = 'PCM',
  initialSubject,
  disabled = false,
  className,
}: ExamSetupProps) {
  const [mode, setMode] = useState<ExamMode>(initialMode);
  const [stream, setStream] = useState<ExamStream>(initialStream);
  const [selectedSubject, setSelectedSubject] = useState<string>(
    initialSubject ?? '',
  );
  const subjectId = useId();
  const streamLabelId = `${subjectId}-stream-label`;
  const modeLabelId = `${subjectId}-mode-label`;

  const subjectOptions = [
    ...new Set(subjects.map((s) => s.trim()).filter(Boolean)),
  ];
  const effectiveSubject = subjectOptions.includes(selectedSubject)
    ? selectedSubject
    : (subjectOptions[0] ?? '');

  const canStart =
    !disabled && !(mode === 'section' && effectiveSubject === '');

  const startLabel =
    mode === 'full'
      ? 'Start full mock'
      : mode === 'sprint'
        ? 'Start sprint'
        : 'Start section drill';

  const summary =
    mode === 'full'
      ? `Full mock · ${stream} stream · 180 minutes`
      : mode === 'sprint'
        ? 'Sprint · 30 minutes'
        : `${effectiveSubject || 'Choose a subject'} · 36 minutes`;

  const handleStart = () => {
    if (!canStart) return;
    if (mode === 'full') {
      onStart({ mode, stream });
    } else if (mode === 'section') {
      onStart({ mode, subject: effectiveSubject });
    } else {
      onStart({ mode });
    }
  };

  return (
    <section
      aria-label="Mock exam setup"
      className={`w-full rounded-xl border border-neutral-800 bg-neutral-950 p-5 text-[#f8f8f8] sm:p-6${
        className ? ` ${className}` : ''
      }`}
    >
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Set up a mock exam</h2>
        <p className="text-sm text-neutral-400">
          Choose how you want to practise. Marking is +3 for a correct answer
          and −1 for a wrong answer.
        </p>
      </div>

      <div className="mt-6 space-y-2">
        <p
          id={modeLabelId}
          className="text-sm font-medium text-neutral-200"
        >
          Exam mode
        </p>
        <div
          role="group"
          aria-labelledby={modeLabelId}
          className="grid gap-3 sm:grid-cols-3"
        >
          {MODE_OPTIONS.map((option) => {
            const selected = mode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                disabled={disabled}
                onClick={() => setMode(option.value)}
                className={`min-h-11 rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 disabled:pointer-events-none disabled:opacity-50 ${
                  selected
                    ? 'border-[#1f6b3a] bg-neutral-900 ring-1 ring-[#1f6b3a]'
                    : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-600'
                }`}
              >
                <span className="block text-base font-medium">
                  {option.title}
                </span>
                <span className="mt-1 block text-sm text-neutral-400">
                  {option.meta}
                </span>
                <span className="mt-1 block text-sm text-neutral-400">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'full' && (
        <div className="mt-5 space-y-2">
          <p
            id={streamLabelId}
            className="text-sm font-medium text-neutral-200"
          >
            Stream
          </p>
          <div
            role="group"
            aria-labelledby={streamLabelId}
            className="inline-flex rounded-lg bg-neutral-900 p-1 ring-1 ring-neutral-800"
          >
            {STREAMS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={stream === value}
                disabled={disabled}
                onClick={() => setStream(value)}
                className={`min-h-11 rounded-md px-5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-50 disabled:pointer-events-none disabled:opacity-50 ${
                  stream === value
                    ? 'bg-[#f8f8f8] font-medium text-[#0a0a0a]'
                    : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="text-sm text-neutral-400">
            PCM uses Mathematics. PCB uses Biology instead.
          </p>
        </div>
      )}

      {mode === 'section' && (
        <div className="mt-5 space-y-2">
          <label
            htmlFor={subjectId}
            className="block text-sm font-medium text-neutral-200"
          >
            Subject
          </label>
          <select
            id={subjectId}
            value={effectiveSubject}
            disabled={disabled || subjectOptions.length === 0}
            onChange={(event) => setSelectedSubject(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 text-sm text-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 sm:max-w-sm"
          >
            {subjectOptions.length === 0 ? (
              <option value="">No subjects available</option>
            ) : (
              subjectOptions.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))
            )}
          </select>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-neutral-400" aria-live="polite">
          {summary}
        </p>
        <button
          type="button"
          disabled={!canStart}
          onClick={handleStart}
          className="min-h-11 shrink-0 rounded-lg bg-[#1f6b3a] px-6 py-3 text-base font-medium text-white transition-colors hover:bg-[#185631] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 disabled:pointer-events-none disabled:opacity-50"
        >
          {startLabel}
        </button>
      </div>
    </section>
  );
}
