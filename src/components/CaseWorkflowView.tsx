import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Lock,
  Plus,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  CommitmentTask,
  FamilyAgreement,
  FamilyAppState,
  FamilyCase,
  FamilyMember,
  NavSection,
  ProblemCategory,
  StageNumber,
  UrgencyLevel,
} from '../types/family.ts';
import { canMemberViewCase, evaluateCaseSafety } from '../utils/safety.ts';

interface CaseWorkflowViewProps {
  state: FamilyAppState;
  activeMember: FamilyMember;
  selectedCaseId: string | null;
  initialShowNewForm: boolean;
  initialCategory?: ProblemCategory;
  onSelectCase: (id: string) => void;
  onCloseNewForm: () => void;
  onCreateCase: (newCase: FamilyCase) => void;
  onUpdateCase: (updated: FamilyCase) => void;
  onSaveAgreement: (agreement: FamilyAgreement) => void;
  onNavigate: (section: NavSection) => void;
}

const STAGES: StageNumber[] = [1, 2, 3, 4, 5, 6, 7, 8];

export const CaseWorkflowView: React.FC<CaseWorkflowViewProps> = ({
  state,
  activeMember,
  selectedCaseId,
  initialShowNewForm,
  initialCategory,
  onSelectCase,
  onCloseNewForm,
  onCreateCase,
  onUpdateCase,
  onSaveAgreement,
  onNavigate,
}) => {
  const t = TRANSLATIONS[state.language];
  const visibleCases = state.cases.filter((c) => canMemberViewCase(activeMember, c));

  const [showNewForm, setShowNewForm] = useState(initialShowNewForm);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'resolved'>('all');

  // New Case Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ProblemCategory>(initialCategory ?? 'financial');
  const [newUrgency, setNewUrgency] = useState<UrgencyLevel>('medium');
  const [newDescription, setNewDescription] = useState('');
  const [newAffectedIds, setNewAffectedIds] = useState<string[]>([activeMember.id]);
  const [newIsPrivate, setNewIsPrivate] = useState(true);
  const [newSharePro, setNewSharePro] = useState(false);

  // Stage 3 Perspective State
  const [perspStatement, setPerspStatement] = useState('');
  const [perspFeelings, setPerspFeelings] = useState('');
  const [perspNeed, setPerspNeed] = useState('');
  const [perspPrivate, setPerspPrivate] = useState(false);

  // Stage 4 Solution & AI State
  const [solTitle, setSolTitle] = useState('');
  const [solDesc, setSolDesc] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [aiAgenda, setAiAgenda] = useState<string[]>([]);

  // Stage 5 Agreement Draft State
  const [agrTitle, setAgrTitle] = useState('');
  const [agrGoal, setAgrGoal] = useState('');
  const [taskAssigneeId, setTaskAssigneeId] = useState(state.members[0]?.id ?? activeMember.id);
  const [taskAction, setTaskAction] = useState('');
  const [taskDue, setTaskDue] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [draftTasks, setDraftTasks] = useState<CommitmentTask[]>([]);

  const filteredCases = visibleCases.filter((c) => {
    if (filterStatus === 'active') return c.status !== 'resolved';
    if (filterStatus === 'resolved') return c.status === 'resolved';
    return true;
  });

  const activeCase =
    visibleCases.find((c) => c.id === selectedCaseId) ?? filteredCases[0] ?? visibleCases[0] ?? null;

  const linkedAgreement = activeCase?.stage5AgreementId
    ? state.agreements.find((a) => a.id === activeCase.stage5AgreementId) ?? null
    : null;

  const handleToggleAffected = (memberId: string) => {
    setNewAffectedIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleSubmitNewCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;

    const safetyCheck = evaluateCaseSafety(`${newTitle}\n${newDescription}`);
    const now = new Date().toISOString().slice(0, 10);
    const created: FamilyCase = {
      id: `case-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      urgency: safetyCheck.safetyFlag === 'urgent_safety_risk' ? 'critical' : newUrgency,
      currentStage: 1,
      status: safetyCheck.safetyFlag === 'urgent_safety_risk' ? 'safety_escalated' : 'active',
      reporterId: activeMember.id,
      reporterName: activeMember.name,
      affectedMemberIds: newAffectedIds.length > 0 ? newAffectedIds : [activeMember.id],
      isPrivateReport: safetyCheck.safetyFlag === 'urgent_safety_risk' ? true : newIsPrivate,
      sharedWithProfessional:
        safetyCheck.safetyFlag === 'urgent_safety_risk' ? true : newSharePro,
      safetyFlag: safetyCheck.safetyFlag,
      safetyNote: safetyCheck.safetyNote,
      blockJointMediation: safetyCheck.blockJointMediation,
      stage1Description: newDescription.trim(),
      stage2Situation: {
        background: '',
        rootCauses: '',
        feelingsImpact: '',
        consequencesIfUnresolved: '',
        guidedQuestionsAnswered: false,
      },
      stage3Perspectives: [],
      stage4Solutions: [],
      stage5AgreementId: null,
      stage7Evaluation: {
        outcome: 'pending',
        reflection: '',
        evaluatedAt: '',
      },
      stage8Prevention: {
        communicationHabit: '',
        financialHabit: '',
        parentingOrCareHabit: '',
        responsibilityRule: '',
        nextCheckInDate: '',
      },
      createdAt: now,
      updatedAt: now,
    };

    onCreateCase(created);
    setNewTitle('');
    setNewDescription('');
    setShowNewForm(false);
    onCloseNewForm();
  };

  const handleStageChange = (stage: StageNumber) => {
    if (!activeCase) return;
    if (activeCase.blockJointMediation && (stage === 4 || stage === 5)) {
      return;
    }
    onUpdateCase({
      ...activeCase,
      currentStage: stage,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleAddPerspective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !perspStatement.trim()) return;
    const safetyCheck = evaluateCaseSafety(`${perspStatement}\n${perspFeelings}\n${perspNeed}`);
    const entry = {
      id: `persp-${Date.now()}`,
      authorId: activeMember.id,
      authorName: activeMember.name,
      authorRole: activeMember.role,
      statement: perspStatement.trim(),
      feelings: perspFeelings.trim() || 'Seeking to be heard',
      coreNeed: perspNeed.trim() || 'Mutual respect',
      isPrivateToFacilitator: perspPrivate,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onUpdateCase({
      ...activeCase,
      stage3Perspectives: [...activeCase.stage3Perspectives, entry],
      safetyFlag:
        safetyCheck.safetyFlag === 'urgent_safety_risk'
          ? 'urgent_safety_risk'
          : activeCase.safetyFlag,
      blockJointMediation:
        safetyCheck.blockJointMediation || activeCase.blockJointMediation,
      safetyNote:
        safetyCheck.safetyFlag === 'urgent_safety_risk'
          ? safetyCheck.safetyNote
          : activeCase.safetyNote,
      status:
        safetyCheck.safetyFlag === 'urgent_safety_risk'
          ? 'safety_escalated'
          : activeCase.status,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setPerspStatement('');
    setPerspFeelings('');
    setPerspNeed('');
  };

  const handleAddManualSolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !solTitle.trim()) return;
    onUpdateCase({
      ...activeCase,
      stage4Solutions: [
        ...activeCase.stage4Solutions,
        {
          id: `sol-${Date.now()}`,
          title: solTitle.trim(),
          description: solDesc.trim() || 'Agreed practical household step.',
          source: 'family',
          selected: true,
        },
      ],
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setSolTitle('');
    setSolDesc('');
  };

  const handleAskAiForStage = async () => {
    if (!activeCase) return;
    setAiLoading(true);
    setAiFeedback(null);
    try {
      const res = await fetch('/api/ai/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: state.language,
          mode: 'stage_guidance',
          stageNumber: activeCase.currentStage,
          problemTitle: activeCase.title,
          problemCategory: activeCase.category,
          problemDescription: `${activeCase.stage1Description}\nBackground: ${activeCase.stage2Situation.background}\nRoot causes: ${activeCase.stage2Situation.rootCauses}`,
          perspectives: activeCase.stage3Perspectives.map((p) => ({
            role: p.authorRole,
            statement: p.statement,
          })),
          userMessage:
            'Please provide clarifying questions, balanced practical solutions, and a respectful family discussion agenda for this stage.',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiFeedback(data.error || 'Unable to reach AI Family Assistant.');
        return;
      }

      if (data.safetyFlag === 'urgent_safety_risk') {
        onUpdateCase({
          ...activeCase,
          safetyFlag: 'urgent_safety_risk',
          blockJointMediation: true,
          status: 'safety_escalated',
          urgency: 'critical',
          safetyNote: data.safetyReason || data.summary,
        });
        setAiFeedback(data.reply);
        return;
      }

      const aiSolutions = Array.isArray(data.practicalSuggestions)
        ? data.practicalSuggestions.slice(0, 3).map((s: string, idx: number) => ({
            id: `sol-ai-${Date.now()}-${idx}`,
            title: s.length > 72 ? `${s.slice(0, 69)}...` : s,
            description: s,
            source: 'ai_assistant' as const,
            selected: false,
          }))
        : [];

      if (aiSolutions.length > 0) {
        onUpdateCase({
          ...activeCase,
          stage4Solutions: [...activeCase.stage4Solutions, ...aiSolutions],
          updatedAt: new Date().toISOString().slice(0, 10),
        });
      }
      setAiAgenda(Array.isArray(data.discussionAgenda) ? data.discussionAgenda : []);
      setAiFeedback(data.reply || data.summary);
    } catch {
      setAiFeedback('Network error contacting AI Family Assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddDraftTask = () => {
    if (!taskAction.trim()) return;
    const assignee = state.members.find((m) => m.id === taskAssigneeId);
    setDraftTasks((prev) => [
      ...prev,
      {
        id: `task-${Date.now()}`,
        assigneeId: taskAssigneeId,
        assigneeName: assignee?.name ?? 'Family Member',
        action: taskAction.trim(),
        dueDate: taskDue,
        completed: false,
        reminderEnabled: true,
      },
    ]);
    setTaskAction('');
  };

  const handleCommitAgreement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !agrTitle.trim() || draftTasks.length === 0) return;
    const agreementId = `agr-${Date.now()}`;
    const newAgreement: FamilyAgreement = {
      id: agreementId,
      caseId: activeCase.id,
      title: agrTitle.trim(),
      sharedGoal:
        agrGoal.trim() || `Resolve "${activeCase.title}" with mutual respect and accountability.`,
      commitments: draftTasks,
      signedByIds: [activeMember.id],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onSaveAgreement(newAgreement);
    onUpdateCase({
      ...activeCase,
      stage5AgreementId: agreementId,
      currentStage: 6,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setDraftTasks([]);
    setAgrTitle('');
    setAgrGoal('');
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Eight-Stage Family Problem-Solving Workflow
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Private reporting, respectful multi-side listening, structured agreements, and follow-up.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'active', 'resolved'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterStatus(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filterStatus === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'all' ? 'All Cases' : tab === 'active' ? 'Active' : 'Resolved'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{showNewForm ? t.common.cancel : t.common.reportNewProblem}</span>
          </button>
        </div>
      </div>

      {/* Stage 1 Private Problem Intake Form */}
      {showNewForm && (
        <form
          onSubmit={handleSubmitNewCase}
          className="bg-white border border-slate-200 rounded-lg p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {t.stages[1].title}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">{t.stages[1].guide}</p>
            </div>
            <span className="text-xs text-slate-500 flex items-center gap-1 whitespace-nowrap">
              <Lock className="w-3.5 h-3.5 text-teal-700" />
              <span>Encrypted local & consent-scoped</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Problem Summary Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Monthly school transport and household budget alignment"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Problem Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ProblemCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {(Object.keys(t.categories) as ProblemCategory[]).map((catKey) => (
                  <option key={catKey} value={catKey}>
                    {t.categories[catKey]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Urgency Level
              </label>
              <select
                value={newUrgency}
                onChange={(e) => setNewUrgency(e.target.value as UrgencyLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {(['low', 'medium', 'high', 'critical'] as UrgencyLevel[]).map((u) => (
                  <option key={u} value={u}>
                    {t.urgency[u]}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                What happened? (Describe calmly and honestly)
              </label>
              <textarea
                required
                rows={3}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Share what occurred, when it started, and what feels difficult right now..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
            <div>
              <p className="text-xs font-medium text-slate-700 mb-2">Who is affected?</p>
              <div className="flex flex-wrap gap-2">
                {state.members.map((m) => {
                  const selected = newAffectedIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleToggleAffected(m.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                        selected
                          ? 'bg-teal-50 border-teal-600 text-teal-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {m.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-700">Privacy & Consent Controls</p>
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIsPrivate}
                  onChange={(e) => setNewIsPrivate(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>Keep report private to reporter & family administrator initially</span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newSharePro}
                  onChange={(e) => setNewSharePro(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>Allow verified Counsellor / Mediator access when helpful</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setShowNewForm(false);
                onCloseNewForm();
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
            >
              Submit Stage 1 Report
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Case Selector + Active 8-Stage Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Case List Rail */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          <div className="p-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Cases ({filteredCases.length})
            </span>
            <span className="text-xs text-slate-500">Privacy-filtered</span>
          </div>

          {filteredCases.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">{t.common.noItemsYet}</div>
          ) : (
            filteredCases.map((c) => {
              const isSelected = activeCase?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCase(c.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium text-teal-800">
                      Stage {c.currentStage}/8
                    </span>
                    <span>
                      {c.safetyFlag === 'urgent_safety_risk'
                        ? 'Safety Priority'
                        : c.status === 'resolved'
                          ? 'Resolved'
                          : t.urgency[c.urgency]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900 line-clamp-2">
                    {c.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {t.categories[c.category]} · {c.reporterName}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Active 8-Stage Workspace */}
        <div className="lg:col-span-8 space-y-5">
          {!activeCase ? (
            <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
              <p className="text-sm text-slate-600">Select or report a family case to begin.</p>
            </div>
          ) : (
            <>
              {/* Case Header & Safety Gate */}
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{t.categories[activeCase.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>Reported by {activeCase.reporterName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{activeCase.createdAt}</span>
                      {activeCase.isPrivateReport && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-teal-700 font-medium">Confidential</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">{activeCase.title}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleAskAiForStage}
                    disabled={aiLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiLoading ? 'Consulting AI...' : 'AI Stage Guidance'}</span>
                  </button>
                </div>

                {/* Safety Alert if triggered */}
                {activeCase.safetyFlag === 'urgent_safety_risk' && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-red-900">
                          {t.common.safetyAlertTitle}
                        </p>
                        <p className="text-xs text-red-800 mt-0.5">{activeCase.safetyNote}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('professional_help')}
                      className="px-3.5 py-2 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg whitespace-nowrap shrink-0"
                    >
                      Open 112 / 3512 / 116 Help
                    </button>
                  </div>
                )}

                {activeCase.safetyFlag === 'caution' && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-900">{activeCase.safetyNote}</p>
                  </div>
                )}

                {aiFeedback && (
                  <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-4 text-sm text-slate-800 space-y-2">
                    <p className="text-xs font-semibold text-teal-900">
                      AI Family Assistant Guidance (Non-judgmental Support)
                    </p>
                    <p className="leading-relaxed">{aiFeedback}</p>
                    {aiAgenda.length > 0 && (
                      <div className="pt-2 border-t border-teal-200/70">
                        <p className="text-xs font-semibold text-teal-900 mb-1">
                          Suggested Discussion Agenda:
                        </p>
                        <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                          {aiAgenda.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* 8-Stage Stepper */}
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pt-2">
                  {STAGES.map((stageNum) => {
                    const isCurrent = activeCase.currentStage === stageNum;
                    const isCompleted = activeCase.currentStage > stageNum;
                    const isBlocked =
                      activeCase.blockJointMediation && (stageNum === 4 || stageNum === 5);

                    return (
                      <button
                        key={stageNum}
                        type="button"
                        disabled={isBlocked}
                        onClick={() => handleStageChange(stageNum)}
                        title={
                          isBlocked ? t.common.mediationBlocked : t.stages[stageNum].title
                        }
                        className={`p-2 rounded-lg border text-left transition-colors ${
                          isBlocked
                            ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                            : isCurrent
                              ? 'border-teal-700 bg-teal-700 text-white'
                              : isCompleted
                                ? 'border-teal-200 bg-teal-50 text-teal-900 hover:border-teal-400'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="block text-[11px] font-mono opacity-80">0{stageNum}</span>
                        <span className="block text-xs font-semibold truncate">
                          {t.stages[stageNum].short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Stage Detail Card */}
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      {t.stages[activeCase.currentStage].title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {t.stages[activeCase.currentStage].guide}
                    </p>
                  </div>
                  {activeCase.currentStage < 8 && (
                    <button
                      type="button"
                      onClick={() =>
                        handleStageChange((activeCase.currentStage + 1) as StageNumber)
                      }
                      disabled={
                        activeCase.blockJointMediation &&
                        (activeCase.currentStage === 3 || activeCase.currentStage === 4)
                      }
                      className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      <span>Advance to Stage {activeCase.currentStage + 1}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* STAGE 1 */}
                {activeCase.currentStage === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Problem Statement
                      </label>
                      <textarea
                        rows={4}
                        value={activeCase.stage1Description}
                        onChange={(e) => {
                          const text = e.target.value;
                          const safetyCheck = evaluateCaseSafety(`${activeCase.title}\n${text}`);
                          onUpdateCase({
                            ...activeCase,
                            stage1Description: text,
                            safetyFlag: safetyCheck.safetyFlag,
                            blockJointMediation: safetyCheck.blockJointMediation,
                            safetyNote: safetyCheck.safetyNote,
                            status:
                              safetyCheck.safetyFlag === 'urgent_safety_risk'
                                ? 'safety_escalated'
                                : activeCase.status,
                          });
                        }}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeCase.sharedWithProfessional}
                          onChange={(e) =>
                            onUpdateCase({
                              ...activeCase,
                              sharedWithProfessional: e.target.checked,
                            })
                          }
                          className="rounded border-slate-300 text-teal-700"
                        />
                        <span>Consent to share with assigned Counsellor / Mediator</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* STAGE 2 */}
                {activeCase.currentStage === 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Background & Context (What led up to this?)
                      </label>
                      <textarea
                        rows={3}
                        value={activeCase.stage2Situation.background}
                        onChange={(e) =>
                          onUpdateCase({
                            ...activeCase,
                            stage2Situation: {
                              ...activeCase.stage2Situation,
                              background: e.target.value,
                              guidedQuestionsAnswered: true,
                            },
                          })
                        }
                        placeholder="Describe recent changes, stress, or history without blame..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Possible Underlying Causes
                      </label>
                      <textarea
                        rows={3}
                        value={activeCase.stage2Situation.rootCauses}
                        onChange={(e) =>
                          onUpdateCase({
                            ...activeCase,
                            stage2Situation: {
                              ...activeCase.stage2Situation,
                              rootCauses: e.target.value,
                              guidedQuestionsAnswered: true,
                            },
                          })
                        }
                        placeholder="Unclear expectations, financial pressure, fatigue, or missed communication..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Feelings & Emotional Impact
                      </label>
                      <textarea
                        rows={3}
                        value={activeCase.stage2Situation.feelingsImpact}
                        onChange={(e) =>
                          onUpdateCase({
                            ...activeCase,
                            stage2Situation: {
                              ...activeCase.stage2Situation,
                              feelingsImpact: e.target.value,
                              guidedQuestionsAnswered: true,
                            },
                          })
                        }
                        placeholder="How are different family members feeling?"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Consequences if Unresolved
                      </label>
                      <textarea
                        rows={3}
                        value={activeCase.stage2Situation.consequencesIfUnresolved}
                        onChange={(e) =>
                          onUpdateCase({
                            ...activeCase,
                            stage2Situation: {
                              ...activeCase.stage2Situation,
                              consequencesIfUnresolved: e.target.value,
                              guidedQuestionsAnswered: true,
                            },
                          })
                        }
                        placeholder="What happens to trust, schoolwork, finances, or peace at home?"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                )}

                {/* STAGE 3 */}
                {activeCase.currentStage === 3 && (
                  <div className="space-y-5">
                    <div className="divide-y divide-slate-100">
                      {activeCase.stage3Perspectives.length === 0 ? (
                        <p className="text-sm text-slate-500 py-2">
                          No perspectives recorded yet. Invite each involved person to share calmly.
                        </p>
                      ) : (
                        activeCase.stage3Perspectives
                          .filter(
                            (p) =>
                              !p.isPrivateToFacilitator ||
                              p.authorId === activeMember.id ||
                              activeMember.role === 'counsellor' ||
                              activeMember.role === 'family_admin'
                          )
                          .map((p) => (
                            <div key={p.id} className="py-3 first:pt-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                <span className="font-semibold text-slate-900">
                                  {p.authorName}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{t.roles[p.authorRole].label}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">{p.createdAt}</span>
                                {p.isPrivateToFacilitator && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-teal-700 font-medium">
                                      Private to Facilitator
                                    </span>
                                  </>
                                )}
                              </div>
                              <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
                                “{p.statement}”
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Feeling: {p.feelings} · Core need: {p.coreNeed}
                              </p>
                            </div>
                          ))
                      )}
                    </div>

                    <form
                      onSubmit={handleAddPerspective}
                      className="pt-4 border-t border-slate-100 space-y-3"
                    >
                      <p className="text-xs font-semibold text-slate-800">
                        Add Your Perspective as {activeMember.name}
                      </p>
                      <textarea
                        rows={2}
                        required
                        value={perspStatement}
                        onChange={(e) => setPerspStatement(e.target.value)}
                        placeholder="Share your honest experience respectfully using 'I feel / I need' language..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={perspFeelings}
                          onChange={(e) => setPerspFeelings(e.target.value)}
                          placeholder="Primary feeling (e.g., stressed, unheard)"
                          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                        <input
                          type="text"
                          value={perspNeed}
                          onChange={(e) => setPerspNeed(e.target.value)}
                          placeholder="What do you need most?"
                          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={perspPrivate}
                            onChange={(e) => setPerspPrivate(e.target.checked)}
                            className="rounded border-slate-300 text-teal-700"
                          />
                          <span>Keep private to Counsellor / Family Admin only</span>
                        </label>
                        <button
                          type="submit"
                          className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                        >
                          Record Perspective
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* STAGE 4 */}
                {activeCase.currentStage === 4 && (
                  <div className="space-y-5">
                    <div className="divide-y divide-slate-100">
                      {activeCase.stage4Solutions.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          Add practical solutions below or click AI Stage Guidance above for
                          balanced ideas.
                        </p>
                      ) : (
                        activeCase.stage4Solutions.map((sol) => (
                          <div
                            key={sol.id}
                            className="py-3 first:pt-0 flex items-start justify-between gap-4"
                          >
                            <div>
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-semibold text-slate-900 text-sm">
                                  {sol.title}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {sol.source === 'ai_assistant'
                                    ? 'AI Suggestion'
                                    : sol.source === 'professional'
                                      ? 'Counsellor'
                                      : 'Family Proposal'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 mt-1">{sol.description}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCase({
                                  ...activeCase,
                                  stage4Solutions: activeCase.stage4Solutions.map((s) =>
                                    s.id === sol.id ? { ...s, selected: !s.selected } : s
                                  ),
                                })
                              }
                              className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${
                                sol.selected
                                  ? 'bg-teal-700 border-teal-700 text-white'
                                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {sol.selected ? 'Selected' : 'Select'}
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={handleAddManualSolution}
                      className="pt-4 border-t border-slate-100 space-y-3"
                    >
                      <p className="text-xs font-semibold text-slate-800">
                        Propose a Practical Solution
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={solTitle}
                          onChange={(e) => setSolTitle(e.target.value)}
                          placeholder="Short solution title"
                          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                        <input
                          type="text"
                          value={solDesc}
                          onChange={(e) => setSolDesc(e.target.value)}
                          placeholder="How will this work in daily life?"
                          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                      >
                        Add Solution Option
                      </button>
                    </form>
                  </div>
                )}

                {/* STAGE 5 */}
                {activeCase.currentStage === 5 && (
                  <div className="space-y-5">
                    {linkedAgreement ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900">
                              {linkedAgreement.title}
                            </h4>
                            <p className="text-xs text-slate-600">{linkedAgreement.sharedGoal}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onNavigate('agreements')}
                            className="text-xs font-medium text-teal-700 hover:text-teal-800"
                          >
                            View in Agreements →
                          </button>
                        </div>
                        <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                          {linkedAgreement.commitments.map((task) => (
                            <div key={task.id} className="py-2 text-xs flex justify-between gap-4">
                              <span className="text-slate-800">
                                <strong>{task.assigneeName}:</strong> {task.action}
                              </span>
                              <span className="font-mono text-slate-500 shrink-0">
                                Due {task.dueDate}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleCommitAgreement} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            value={agrTitle}
                            onChange={(e) => setAgrTitle(e.target.value)}
                            placeholder="Agreement Title (e.g., Shared Care & Budget Pact)"
                            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                          <input
                            type="text"
                            value={agrGoal}
                            onChange={(e) => setAgrGoal(e.target.value)}
                            placeholder="Shared Family Goal"
                            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                        </div>

                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                          <p className="text-xs font-semibold text-slate-800">
                            Add Responsibilities & Deadlines
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <select
                              value={taskAssigneeId}
                              onChange={(e) => setTaskAssigneeId(e.target.value)}
                              className="sm:col-span-3 px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                            >
                              {state.members.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={taskAction}
                              onChange={(e) => setTaskAction(e.target.value)}
                              placeholder="Specific action commitment..."
                              className="sm:col-span-5 px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                            />
                            <input
                              type="date"
                              value={taskDue}
                              onChange={(e) => setTaskDue(e.target.value)}
                              className="sm:col-span-2 px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono"
                            />
                            <button
                              type="button"
                              onClick={handleAddDraftTask}
                              className="sm:col-span-2 px-3 py-2 text-xs font-medium text-teal-800 bg-teal-100 hover:bg-teal-200 rounded-lg"
                            >
                              Add Task
                            </button>
                          </div>

                          {draftTasks.length > 0 && (
                            <div className="divide-y divide-slate-200 pt-2">
                              {draftTasks.map((dt) => (
                                <div
                                  key={dt.id}
                                  className="py-2 text-xs flex items-center justify-between gap-2"
                                >
                                  <span>
                                    <strong>{dt.assigneeName}:</strong> {dt.action}
                                  </span>
                                  <span className="font-mono text-slate-500">{dt.dueDate}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={draftTasks.length === 0}
                          className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg disabled:opacity-40"
                        >
                          Confirm Family Agreement & Move to Stage 6
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* STAGE 6 */}
                {activeCase.currentStage === 6 && (
                  <div className="space-y-4">
                    {!linkedAgreement ? (
                      <div className="text-sm text-slate-600 flex items-center justify-between">
                        <span>Create an agreement in Stage 5 to assign tracked tasks here.</span>
                        <button
                          type="button"
                          onClick={() => handleStageChange(5)}
                          className="text-xs font-medium text-teal-700"
                        >
                          Go to Stage 5 →
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span className="font-semibold text-slate-900">
                            {linkedAgreement.title}
                          </span>
                          <span className="font-mono tabular-nums">
                            {linkedAgreement.commitments.filter((c) => c.completed).length}/
                            {linkedAgreement.commitments.length} completed
                          </span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {linkedAgreement.commitments.map((task) => (
                            <label
                              key={task.id}
                              className="py-3 flex items-start justify-between gap-3 cursor-pointer"
                            >
                              <div className="flex items-start gap-3">
                                <input
                                  type="checkbox"
                                  checked={task.completed}
                                  onChange={() => {
                                    onSaveAgreement({
                                      ...linkedAgreement,
                                      commitments: linkedAgreement.commitments.map((c) =>
                                        c.id === task.id ? { ...c, completed: !c.completed } : c
                                      ),
                                    });
                                  }}
                                  className="mt-0.5 rounded border-slate-300 text-teal-700"
                                />
                                <div>
                                  <p
                                    className={`text-sm ${
                                      task.completed
                                        ? 'line-through text-slate-400'
                                        : 'text-slate-900'
                                    }`}
                                  >
                                    {task.action}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Assigned to {task.assigneeName} · Due {task.dueDate}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs text-slate-500 whitespace-nowrap">
                                {task.completed ? 'Done' : 'Pending'}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STAGE 7 */}
                {activeCase.currentStage === 7 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        How has the situation changed?
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(
                          [
                            ['improved', 'Improved'],
                            ['partially_improved', 'Partially Improved'],
                            ['unresolved', 'Unresolved'],
                            ['needs_support', 'Needs Support'],
                          ] as const
                        ).map(([val, label]) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() =>
                              onUpdateCase({
                                ...activeCase,
                                stage7Evaluation: {
                                  ...activeCase.stage7Evaluation,
                                  outcome: val,
                                  evaluatedAt: new Date().toISOString().slice(0, 10),
                                },
                              })
                            }
                            className={`px-3 py-2 text-xs font-medium rounded-lg border ${
                              activeCase.stage7Evaluation.outcome === val
                                ? 'bg-teal-700 border-teal-700 text-white'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Evaluation Notes & Learnings
                      </label>
                      <textarea
                        rows={3}
                        value={activeCase.stage7Evaluation.reflection}
                        onChange={(e) =>
                          onUpdateCase({
                            ...activeCase,
                            stage7Evaluation: {
                              ...activeCase.stage7Evaluation,
                              reflection: e.target.value,
                              evaluatedAt: new Date().toISOString().slice(0, 10),
                            },
                          })
                        }
                        placeholder="What worked well? What still feels fragile or needs external support?"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    {(activeCase.stage7Evaluation.outcome === 'unresolved' ||
                      activeCase.stage7Evaluation.outcome === 'needs_support') && (
                      <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
                        <p className="text-xs text-amber-900">
                          When an issue stays unresolved, inviting a verified Counsellor or Mediator
                          can help restore calm progress.
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('professional_help')}
                          className="px-3 py-1.5 text-xs font-medium text-amber-900 bg-white border border-amber-300 rounded-lg whitespace-nowrap"
                        >
                          Find a Counsellor
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* STAGE 8 */}
                {activeCase.currentStage === 8 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Communication Habit
                        </label>
                        <input
                          type="text"
                          value={activeCase.stage8Prevention.communicationHabit}
                          onChange={(e) =>
                            onUpdateCase({
                              ...activeCase,
                              stage8Prevention: {
                                ...activeCase.stage8Prevention,
                                communicationHabit: e.target.value,
                              },
                            })
                          }
                          placeholder="e.g., Weekly 15-min Sunday family check-in"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Financial Habit
                        </label>
                        <input
                          type="text"
                          value={activeCase.stage8Prevention.financialHabit}
                          onChange={(e) =>
                            onUpdateCase({
                              ...activeCase,
                              stage8Prevention: {
                                ...activeCase.stage8Prevention,
                                financialHabit: e.target.value,
                              },
                            })
                          }
                          placeholder="e.g., Dedicated savings reserve reviewed monthly"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Parenting / Care Habit
                        </label>
                        <input
                          type="text"
                          value={activeCase.stage8Prevention.parentingOrCareHabit}
                          onChange={(e) =>
                            onUpdateCase({
                              ...activeCase,
                              stage8Prevention: {
                                ...activeCase.stage8Prevention,
                                parentingOrCareHabit: e.target.value,
                              },
                            })
                          }
                          placeholder="e.g., Encourage before correcting"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Shared Responsibility Rule & Next Review
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={activeCase.stage8Prevention.responsibilityRule}
                            onChange={(e) =>
                              onUpdateCase({
                                ...activeCase,
                                stage8Prevention: {
                                  ...activeCase.stage8Prevention,
                                  responsibilityRule: e.target.value,
                                },
                              })
                            }
                            placeholder="Clear home rule"
                            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                          <input
                            type="date"
                            value={activeCase.stage8Prevention.nextCheckInDate}
                            onChange={(e) =>
                              onUpdateCase({
                                ...activeCase,
                                stage8Prevention: {
                                  ...activeCase.stage8Prevention,
                                  nextCheckInDate: e.target.value,
                                },
                              })
                            }
                            className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                      <span className="text-xs text-slate-500 flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-teal-700" />
                        <span>
                          Status:{' '}
                          <strong className="text-slate-900">
                            {activeCase.status === 'resolved'
                              ? 'Resolved with Prevention Plan'
                              : 'Active'}
                          </strong>
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCase({
                            ...activeCase,
                            status:
                              activeCase.status === 'resolved' ? 'active' : 'resolved',
                            updatedAt: new Date().toISOString().slice(0, 10),
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {activeCase.status === 'resolved'
                            ? 'Reopen Case'
                            : 'Complete Stage 8 & Mark Resolved'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
