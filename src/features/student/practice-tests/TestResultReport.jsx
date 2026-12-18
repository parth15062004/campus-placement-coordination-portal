import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
export const TestResultReport = ({ activeTest, testResult, activeStudent, answers, onExit }) => {
    const totalQuestions = activeTest.questions.length;
    const answeredCount = Object.keys(answers).length;
    return (<div className="space-y-6 max-w-4xl mx-auto">
      {/* Result Score Banner */}
      <div className="bg-white border border-[#E1E5E2] rounded-xl p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E1E5E2]">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#3974C6]">
              Assessment Performance Report
            </span>
            <h1 className="text-xl font-bold text-[#182B32] mt-1">{activeTest.title}</h1>
            <p className="text-xs text-[#697780] mt-0.5">
              Candidate: {activeStudent.name} · Submitted at {new Date(testResult.submittedAt).toLocaleTimeString()}
            </p>
          </div>

          <button onClick={onExit} className="px-4 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-semibold rounded-md shadow-xs transition-colors self-start sm:self-auto cursor-pointer">
            Back to Tests Dashboard
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-lg bg-[#F7F6F2] border border-[#E1E5E2]">
            <span className="text-[11px] font-bold text-[#697780] uppercase">Score Earned</span>
            <p className="text-2xl font-bold text-[#182B32] font-tabular mt-1">
              {testResult.score} / {testResult.maxScore}
            </p>
            <p className="text-[11px] text-[#697780] mt-0.5 font-tabular">{testResult.percentage}% Accuracy</p>
          </div>

          <div className="p-4 rounded-lg bg-[#F7F6F2] border border-[#E1E5E2]">
            <span className="text-[11px] font-bold text-[#697780] uppercase">Qualification</span>
            <p className={`text-2xl font-bold mt-1 ${testResult.isQualified ? 'text-[#2E7D32]' : 'text-[#B94C45]'}`}>
              {testResult.isQualified ? 'Qualified' : 'Not Qualified'}
            </p>
            <p className="text-[11px] text-[#697780] mt-0.5">Cut-off: {activeTest.passThresholdPercentage}%</p>
          </div>

          <div className="p-4 rounded-lg bg-[#F7F6F2] border border-[#E1E5E2]">
            <span className="text-[11px] font-bold text-[#697780] uppercase">Questions Attempted</span>
            <p className="text-2xl font-bold text-[#182B32] font-tabular mt-1">
              {answeredCount} / {totalQuestions}
            </p>
            <p className="text-[11px] text-[#697780] mt-0.5">{totalQuestions - answeredCount} Skipped</p>
          </div>

          <div className="p-4 rounded-lg bg-[#F7F6F2] border border-[#E1E5E2]">
            <span className="text-[11px] font-bold text-[#697780] uppercase">Official Status</span>
            <p className="text-sm font-bold text-[#182B32] mt-2">
              {activeTest.isOfficial ? 'Application Updated' : 'Practice Drill'}
            </p>
            <p className="text-[11px] text-[#697780]">Recorded in placement record</p>
          </div>
        </div>
      </div>

      {/* Solutions & Step-by-Step Explanations */}
      <div className="bg-white border border-[#E1E5E2] rounded-xl p-6 shadow-2xs space-y-6">
        <h2 className="text-base font-bold text-[#182B32] pb-3 border-b border-[#E1E5E2]">
          Question Review & Step-by-Step Solutions
        </h2>

        <div className="space-y-6">
          {activeTest.questions.map((q, idx) => {
            const userChoice = answers[q.id];
            const isCorrect = userChoice === q.correctOption;
            const isSkipped = !userChoice;
            return (<div key={q.id} className="p-4 rounded-lg border border-[#E1E5E2] bg-[#F7F6F2] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#182B32]">Question {idx + 1} ({q.topic})</span>
                  <span className={`font-semibold flex items-center gap-1 ${isSkipped ? 'text-[#697780]' : isCorrect ? 'text-[#2E7D32]' : 'text-[#B94C45]'}`}>
                    {isSkipped ? 'Skipped' : isCorrect ? <><CheckCircle2 className="w-3.5 h-3.5"/> Correct (+{q.marks})</> : <><XCircle className="w-3.5 h-3.5"/> Incorrect (-{q.negativeMarks || 0})</>}
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#182B32] leading-relaxed">{q.questionText}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map(opt => {
                    const isUserChoice = userChoice === opt.key;
                    const isRightAnswer = q.correctOption === opt.key;
                    let optBg = 'bg-white border-[#E1E5E2] text-[#697780]';
                    if (isRightAnswer)
                        optBg = 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534] font-semibold';
                    else if (isUserChoice && !isCorrect)
                        optBg = 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]';
                    return (<div key={opt.key} className={`p-2.5 rounded-md border flex items-center gap-2 ${optBg}`}>
                        <span className="font-bold">{opt.key}.</span>
                        <span>{opt.text}</span>
                        {isRightAnswer && <CheckCircle2 className="w-4 h-4 ml-auto text-[#166534]"/>}
                        {isUserChoice && !isCorrect && <XCircle className="w-4 h-4 ml-auto text-[#991B1B]"/>}
                      </div>);
                })}
                </div>

                {q.explanation && (<div className="p-3 rounded-md bg-white border border-[#E1E5E2] text-[11px] text-[#697780]">
                    <strong className="text-[#182B32] block mb-1">Explanation:</strong>
                    {q.explanation}
                  </div>)}
              </div>);
        })}
        </div>
      </div>
    </div>);
};
