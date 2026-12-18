import React, { useState, useEffect } from 'react';
import { usePlacement } from '../../context/PlacementContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mockService } from '../../services/mockService';
import { Clock, Award, ChevronRight, RotateCcw, Sparkles, HelpCircle, ShieldAlert } from 'lucide-react';
import { ActiveTestRunner } from '../../features/student/practice-tests/ActiveTestRunner';
import { TestResultReport } from '../../features/student/practice-tests/TestResultReport';
export const PracticeTestsPage = () => {
    const { assessments, studentProfile, currentUser, showToast } = usePlacement();
    const activeStudent = studentProfile || currentUser || {};
    const [activeTest, setActiveTest] = useState(null);
    const [answers, setAnswers] = useState({});
    const [markedForReview, setMarkedForReview] = useState({});
    const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
    const [testResult, setTestResult] = useState(null);
    const [startTime, setStartTime] = useState('');
    // Timer effect
    useEffect(() => {
        if (!activeTest || testResult)
            return;
        if (timeLeftSeconds <= 0) {
            handleFinalSubmit();
            return;
        }
        const timer = setInterval(() => {
            setTimeLeftSeconds(prev => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [activeTest, timeLeftSeconds, testResult]);
    const handleStartTest = (test) => {
        setActiveTest(test);
        setAnswers({});
        setMarkedForReview({});
        setTimeLeftSeconds(test.durationMinutes * 60);
        setStartTime(new Date().toISOString());
        setTestResult(null);
    };
    const handleSelectOption = (questionId, optionKey) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionKey }));
    };
    const handleToggleReview = (questionId) => {
        setMarkedForReview(prev => ({ ...prev, [questionId]: !prev[questionId] }));
    };
    const handleFinalSubmit = () => {
        if (!activeTest)
            return;
        const attempt = mockService.submitAssessmentAttempt(activeTest.id, activeStudent.id, answers, startTime);
        setTestResult(attempt);
        showToast({
            type: attempt.isQualified ? 'success' : 'info',
            title: 'Assessment Attempt Submitted',
            message: `Score: ${attempt.score}/${attempt.maxScore} (${attempt.percentage}%)`
        });
    };
    const handleExitTest = () => {
        setActiveTest(null);
        setTestResult(null);
    };
    // Practice tests vs Official recruitment assessments
    const practiceTests = assessments.filter(a => !a.isOfficial);
    const officialTests = assessments.filter(a => a.isOfficial);
    // If in active test mode
    if (activeTest) {
        if (testResult) {
            return (<TestResultReport activeTest={activeTest} testResult={testResult} activeStudent={activeStudent} answers={answers} onExit={handleExitTest}/>);
        }
        return (<ActiveTestRunner activeTest={activeTest} timeLeftSeconds={timeLeftSeconds} answers={answers} markedForReview={markedForReview} onSelectOption={handleSelectOption} onToggleReview={handleToggleReview} onSubmit={handleFinalSubmit}/>);
    }
    // --- Normal Tests Catalog View ---
    const myAttempts = mockService.getAttempts().filter(a => a.studentId === activeStudent.id);
    return (<div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#182B32]">
          Skill Assessments & Practice Drills
        </h1>
        <p className="text-xs text-[#697780] mt-1">
          Sharpen aptitude, core computing fundamentals, and complete official corporate screening rounds.
        </p>
      </div>

      {/* Official Recruitment Assessments Callout */}
      {officialTests.length > 0 && (<div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#182B32] uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-[#B94C45]"/>
            <span>Assigned Official Company Screening Tests</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {officialTests.map(test => (<div key={test.id} className="bg-white border-2 border-[#FCA5A5] rounded-xl p-5 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-[#991B1B] bg-[#FEE2E2] px-2 py-0.5 rounded">
                      Official Drive Test
                    </span>
                    <span className="font-semibold text-[#697780]">{test.companyName}</span>
                  </div>

                  <h3 className="text-sm font-bold text-[#182B32] mt-1">{test.title}</h3>
                  <p className="text-xs text-[#697780] mt-1">{test.topic}</p>

                  <div className="flex items-center gap-4 text-xs text-[#697780] mt-4 font-tabular">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5"/>
                      {test.durationMinutes} Minutes
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5"/>
                      {test.questions.length} Questions
                    </span>
                    <span>·</span>
                    <span className="font-semibold text-[#182B32]">Cut-off: {test.passThresholdPercentage}%</span>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#FEE2E2] flex items-center justify-between">
                  <span className="text-[11px] text-[#697780]">Single attempt permitted</span>
                  <button onClick={() => handleStartTest(test)} className="px-4 py-1.5 bg-[#B94C45] hover:bg-[#991B1B] text-white text-xs font-semibold rounded-md shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
                    <span>Launch Test Session</span>
                    <ChevronRight className="w-4 h-4"/>
                  </button>
                </div>
              </div>))}
          </div>
        </div>)}

      {/* Practice Tests Catalog */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#182B32] uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-[#3974C6]"/>
          <span>Practice Simulations & Self-Prep Modules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {practiceTests.map(test => (<div key={test.id} className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs flex flex-col justify-between hover:border-[#3974C6] transition-all">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EFF5FF] text-[#1E40AF]">
                  {test.topic}
                </span>

                <h3 className="text-sm font-bold text-[#182B32] mt-2.5">{test.title}</h3>

                <div className="flex items-center gap-3 text-xs text-[#697780] mt-3 font-tabular">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5"/>
                    {test.durationMinutes}m
                  </span>
                  <span>·</span>
                  <span>{test.questions.length} MCQs</span>
                  <span>·</span>
                  <span>Pass: {test.passThresholdPercentage}%</span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E1E5E2] flex items-center justify-between">
                <span className="text-[11px] text-[#697780]">Unlimited re-takes</span>
                <button onClick={() => handleStartTest(test)} className="px-3 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-semibold rounded-md shadow-xs transition-colors flex items-center gap-1 cursor-pointer">
                  <RotateCcw className="w-3.5 h-3.5"/>
                  <span>Start Drill</span>
                </button>
              </div>
            </div>))}
        </div>
      </div>

      {/* Past Assessment Attempts History */}
      <div className="bg-white border border-[#E1E5E2] rounded-xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E1E5E2]">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#D5A44D]"/>
            <h2 className="text-sm font-bold text-[#182B32]">Your Attempt History & Records</h2>
          </div>
          <span className="text-xs text-[#697780] font-tabular">{myAttempts.length} Total Submissions</span>
        </div>

        {myAttempts.length === 0 ? (<p className="text-xs text-[#697780] py-4 text-center">
            No assessment attempts on record. Launch any practice test above to evaluate your readiness.
          </p>) : (<div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F6F2] text-[#697780] uppercase text-[11px] font-bold">
                <tr>
                  <th className="py-2.5 px-3">Test Title</th>
                  <th className="py-2.5 px-3 font-tabular">Score</th>
                  <th className="py-2.5 px-3 font-tabular">Accuracy</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3">Submitted At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E5E2]">
                {myAttempts.map(att => {
                const matchingTest = assessments.find(a => a.id === att.assessmentId);
                return (<tr key={att.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-[#182B32]">
                        {matchingTest?.title || 'Assessment Test'}
                      </td>
                      <td className="py-2.5 px-3 font-tabular font-bold">
                        {att.score} / {att.maxScore}
                      </td>
                      <td className="py-2.5 px-3 font-tabular">{att.percentage}%</td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={att.isQualified ? 'COMPLETED' : 'REJECTED'}/>
                      </td>
                      <td className="py-2.5 px-3 text-[#697780]">
                        {new Date(att.submittedAt).toLocaleDateString()}
                      </td>
                    </tr>);
            })}
              </tbody>
            </table>
          </div>)}
      </div>
    </div>);
};
