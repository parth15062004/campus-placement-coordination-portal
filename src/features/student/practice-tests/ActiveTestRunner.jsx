import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Clock, Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';
export const ActiveTestRunner = ({ activeTest, timeLeftSeconds, answers, markedForReview, onSelectOption, onToggleReview, onSubmit }) => {
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
    const currentQ = activeTest.questions[currentQIndex];
    const totalQuestions = activeTest.questions.length;
    const minutes = Math.floor(timeLeftSeconds / 60);
    const seconds = timeLeftSeconds % 60;
    const answeredCount = Object.keys(answers).length;
    return (<div className="space-y-6 max-w-5xl mx-auto">
      {/* Test Control Header */}
      <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 shadow-2xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${activeTest.isOfficial ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#E5EEE8] text-[#387A70]'}`}>
              {activeTest.isOfficial ? 'Official Screening Test' : 'Practice Test'}
            </span>
            <h2 className="text-sm font-bold text-[#182B32]">{activeTest.title}</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Live Timer */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#182B32] text-white font-mono text-xs font-bold">
            <Clock className="w-3.5 h-3.5 text-[#D5A44D]"/>
            <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
          </div>

          <button onClick={() => setConfirmSubmitOpen(true)} className="px-4 py-1.5 bg-[#B94C45] hover:bg-[#991B1B] text-white font-semibold rounded-md text-xs shadow-xs transition-colors cursor-pointer">
            Submit Assessment
          </button>
        </div>
      </div>

      {/* Test Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Viewer (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-[#E1E5E2] rounded-xl p-6 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E1E5E2] text-xs">
            <span className="font-bold text-[#182B32]">
              Question {currentQIndex + 1} of {totalQuestions}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[#697780]">Marks: +{currentQ.marks} | -{currentQ.negativeMarks || 0}</span>
              <button onClick={() => onToggleReview(currentQ.id)} className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded border transition-colors cursor-pointer ${markedForReview[currentQ.id]
            ? 'bg-[#FEFCE8] text-[#8C6B1F] border-[#FEF08A]'
            : 'bg-[#F7F6F2] text-[#697780] border-[#E1E5E2]'}`}>
                <Bookmark className="w-3.5 h-3.5"/>
                <span>{markedForReview[currentQ.id] ? 'Marked for Review' : 'Mark for Review'}</span>
              </button>
            </div>
          </div>

          {/* Question Text */}
          <div className="text-sm font-semibold text-[#182B32] leading-relaxed py-2">
            {currentQ.questionText}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQ.options.map(opt => {
            const isSelected = answers[currentQ.id] === opt.key;
            return (<label key={opt.key} onClick={() => onSelectOption(currentQ.id, opt.key)} className={`p-3.5 rounded-lg border flex items-center gap-3 cursor-pointer transition-all text-xs ${isSelected
                    ? 'bg-[#EFF5FF] border-[#3974C6] text-[#182B32] font-semibold'
                    : 'bg-[#F7F6F2] border-[#E1E5E2] text-[#182B32] hover:bg-white'}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${isSelected ? 'bg-[#3974C6] text-white' : 'bg-white border border-[#CBD5E1] text-[#697780]'}`}>
                    {opt.key}
                  </div>
                  <span className="flex-1 leading-relaxed">{opt.text}</span>
                </label>);
        })}
          </div>

          {/* Bottom Nav */}
          <div className="pt-4 border-t border-[#E1E5E2] flex items-center justify-between">
            <button onClick={() => setCurrentQIndex(i => Math.max(0, i - 1))} disabled={currentQIndex === 0} className="px-3 py-1.5 rounded border border-[#E1E5E2] bg-[#F7F6F2] disabled:opacity-40 text-xs font-semibold text-[#182B32] flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed">
              <ChevronLeft className="w-4 h-4"/>
              <span>Previous</span>
            </button>

            <button onClick={() => {
            if (currentQIndex < totalQuestions - 1) {
                setCurrentQIndex(i => i + 1);
            }
            else {
                setConfirmSubmitOpen(true);
            }
        }} className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-semibold rounded-md shadow-xs transition-colors flex items-center gap-1 cursor-pointer">
              <span>{currentQIndex === totalQuestions - 1 ? 'Finish & Review' : 'Next Question'}</span>
              <ChevronRight className="w-4 h-4"/>
            </button>
          </div>
        </div>

        {/* Question Palette Sidebar (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs space-y-4">
          <h3 className="text-xs font-bold text-[#182B32] uppercase tracking-wider">
            Question Palette
          </h3>

          <div className="grid grid-cols-5 gap-2">
            {activeTest.questions.map((q, idx) => {
            const isAnswered = Boolean(answers[q.id]);
            const isMarked = Boolean(markedForReview[q.id]);
            const isCurrent = idx === currentQIndex;
            let style = 'bg-[#F7F6F2] text-[#697780] border-[#E1E5E2]';
            if (isCurrent)
                style = 'ring-2 ring-[#387A70] border-transparent font-bold';
            if (isMarked)
                style = 'bg-[#FEFCE8] text-[#8C6B1F] border-[#FEF08A] font-bold';
            else if (isAnswered)
                style = 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC] font-bold';
            return (<button key={q.id} onClick={() => setCurrentQIndex(idx)} className={`h-9 rounded-md border text-xs font-mono transition-all cursor-pointer ${style}`}>
                  {idx + 1}
                </button>);
        })}
          </div>

          {/* Legend */}
          <div className="pt-3 border-t border-[#E1E5E2] space-y-2 text-[11px] text-[#697780]">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#DCFCE7] border border-[#86EFAC]"/>
              <span>Attempted ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#FEFCE8] border border-[#FEF08A]"/>
              <span>Marked for Review ({Object.values(markedForReview).filter(Boolean).length})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#F7F6F2] border border-[#E1E5E2]"/>
              <span>Unattempted ({totalQuestions - answeredCount})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Submit Dialog */}
      <Modal isOpen={confirmSubmitOpen} onClose={() => setConfirmSubmitOpen(false)} title="Submit Assessment Attempt?" description="Confirm that you are ready to complete this assessment session.">
        <div className="space-y-4 text-xs">
          <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E1E5E2] space-y-1">
            <p>Total Questions: <strong>{totalQuestions}</strong></p>
            <p>Answered Questions: <strong className="text-[#2E7D32]">{answeredCount}</strong></p>
            <p>Unanswered Questions: <strong className="text-[#B94C45]">{totalQuestions - answeredCount}</strong></p>
          </div>

          <p className="text-[#697780]">
            Once submitted, your final score will be computed and recorded against your recruitment pipeline.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setConfirmSubmitOpen(false)} className="px-3 py-1.5 border border-[#E1E5E2] rounded-md text-[#697780] cursor-pointer">
              Return to Test
            </button>
            <button onClick={() => {
            setConfirmSubmitOpen(false);
            onSubmit();
        }} className="px-4 py-1.5 bg-[#B94C45] hover:bg-[#991B1B] text-white font-semibold rounded-md shadow-xs cursor-pointer">
              Confirm Final Submission
            </button>
          </div>
        </div>
      </Modal>
    </div>);
};
