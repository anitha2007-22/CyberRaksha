import React, { useState } from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';
import { QUIZ_QUESTIONS } from '../data/seedData';

export const SafetyLearningCenterPage: React.FC = () => {
  const { learningModules, cycleModuleStatus } = useAppState();
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOptIdx, setSelectedOptIdx] = useState<number | null>(null);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);

  const completedCount = learningModules.filter((m) => m.status === 'Completed').length;
  const currentQ = QUIZ_QUESTIONS[questionIdx];
  const selectedOpt = selectedOptIdx !== null ? currentQ.options[selectedOptIdx] : null;

  const handleSelectOption = (idx: number) => {
    setSelectedOptIdx(idx);
  };

  const handleNextQuestion = () => {
    setSelectedOptIdx(null);
    setQuestionIdx((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  return (
    <WorkspaceLayout
      activeNav="learning"
      title="Safety Learning Center"
      subtitle="Interactive digital safety modules and quick scenario quizzes"
      headerAction={
        <span className="font-mono text-mono-md text-secondary tabular-nums whitespace-nowrap">
          {completedCount} / {learningModules.length} Completed
        </span>
      }
    >
      {/* Interactive Quick Quiz */}
      <section className="bg-surface-container border border-primary rounded-lg p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <span className="font-label text-label-sm text-primary">INTERACTIVE SCENARIO QUIZ</span>
          <span className="font-mono text-mono-sm text-outline tabular-nums">
            Question {questionIdx + 1} of {QUIZ_QUESTIONS.length}
          </span>
        </div>
        <h2 className="font-headline text-headline-sm text-on-surface">{currentQ.question}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {currentQ.options.map((opt, idx) => {
            const isChosen = selectedOptIdx === idx;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className={`text-left p-4 rounded border font-body text-body-md text-on-surface transition-colors ${
                  isChosen
                    ? opt.isCorrect
                      ? 'bg-secondary-container border-secondary'
                      : 'bg-error-container border-danger'
                    : 'bg-surface-container-low border-outline-variant hover:border-primary'
                }`}
              >
                {opt.label}. {opt.text}
              </button>
            );
          })}
        </div>

        {selectedOpt && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p
              className={`flex-1 font-body text-body-md p-3 rounded ${
                selectedOpt.isCorrect
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {selectedOpt.isCorrect ? currentQ.correctFeedback : currentQ.wrongFeedback}
            </p>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap"
            >
              Next Question
            </button>
          </div>
        )}
      </section>

      {/* Learning Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {learningModules.map((mod) => {
          const isExpanded = activeModuleId === mod.id;
          const iconColor =
            mod.status === 'Completed'
              ? 'text-secondary'
              : mod.status === 'In Progress'
                ? 'text-primary'
                : 'text-outline';
          return (
            <article
              key={mod.id}
              className="bg-surface-container border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`material-symbols-outlined ${iconColor}`} aria-hidden="true">
                    {mod.icon}
                  </span>
                  <button
                    type="button"
                    onClick={() => cycleModuleStatus(mod.id)}
                    title="Click to update module status"
                    className={`font-label text-label-sm hover:underline ${iconColor}`}
                  >
                    {mod.status}
                  </button>
                </div>
                <h3 className="font-title text-title-lg text-on-surface">{mod.title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  {mod.description}
                </p>
                {isExpanded && (
                  <p className="font-body text-body-sm text-on-surface mt-3 p-3 rounded bg-surface-container-low border border-outline-variant">
                    {mod.keyTakeaway}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setActiveModuleId(isExpanded ? null : mod.id)}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  {isExpanded ? 'Hide Key Takeaway' : 'Read Key Takeaway'}
                </button>
                <button
                  type="button"
                  onClick={() => cycleModuleStatus(mod.id)}
                  className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
                >
                  Mark {mod.status === 'Completed' ? 'Reset' : 'Done'}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </WorkspaceLayout>
  );
};
