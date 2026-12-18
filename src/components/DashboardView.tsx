import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  HeartHandshake,
  MessageSquare,
  Plus,
  ShieldAlert,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { CATEGORY_IMAGES } from '../data/seedData.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  FamilyAppState,
  FamilyCase,
  FamilyMember,
  NavSection,
  ProblemCategory,
  StageNumber,
} from '../types/family.ts';
import { canMemberViewCase } from '../utils/safety.ts';

interface DashboardViewProps {
  state: FamilyAppState;
  activeMember: FamilyMember;
  onNavigate: (section: NavSection) => void;
  onOpenCase: (caseId: string) => void;
  onStartReport: (category?: ProblemCategory) => void;
}

const STAGE_NUMBERS: StageNumber[] = [1, 2, 3, 4, 5, 6, 7, 8];

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  activeMember,
  onNavigate,
  onOpenCase,
  onStartReport,
}) => {
  const t = TRANSLATIONS[state.language];
  const [bannerError, setBannerError] = useState(false);

  const visibleCases = state.cases.filter((c) => canMemberViewCase(activeMember, c));
  const activeCases = visibleCases.filter((c) => c.status !== 'resolved');
  const resolvedCases = visibleCases.filter((c) => c.status === 'resolved');
  const safetyCases = visibleCases.filter((c) => c.safetyFlag === 'urgent_safety_risk');

  const allCommitments = state.agreements.flatMap((a) => a.commitments);
  const pendingCommitments = allCommitments.filter((t) => !t.completed);

  const totalIncome = state.budgetItems
    .filter((b) => b.type === 'income')
    .reduce((sum, b) => sum + b.amountRwf, 0);
  const totalOutflow = state.budgetItems
    .filter((b) => b.type === 'expense' || b.type === 'debt')
    .reduce((sum, b) => sum + b.amountRwf, 0);
  const monthlyBalance = totalIncome - totalOutflow;

  const categoryCards: {
    key: ProblemCategory;
    description: string;
    image?: string;
  }[] = [
    {
      key: 'financial',
      description: 'Budgeting, debts, school fees, savings, and shared responsibilities.',
      image: CATEGORY_IMAGES.financial,
    },
    {
      key: 'parent_child',
      description: 'Communication, study habits, discipline, and mutual respect.',
      image: CATEGORY_IMAGES.parent_child,
    },
    {
      key: 'care_wellbeing',
      description: 'Supporting children, elderly relatives, and vulnerable family members.',
      image: CATEGORY_IMAGES.care_wellbeing,
    },
    {
      key: 'relationship',
      description: 'Trust, misunderstandings, emotional safety, and honest listening.',
    },
    {
      key: 'extended_family',
      description: 'Inheritance discussions, caregiving coordination, and family harmony.',
    },
    {
      key: 'household',
      description: 'Chores, daily schedules, housing, and shared home routines.',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Safety Escalation Notice if any visible case has urgent risk */}
      {safetyCases.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-red-900">{t.common.safetyAlertTitle}</h2>
              <p className="text-sm text-red-800 mt-1 max-w-2xl">{t.common.safetyAlertBody}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('professional_help')}
            className="px-4 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {t.common.emergencyHelpBtn}
          </button>
        </div>
      )}

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{state.familyName}</span>
              <span aria-hidden="true">·</span>
              <span>{t.regionBadge}</span>
              <span aria-hidden="true">·</span>
              <span>{t.common.privacyProtected}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 headline-balance">
              {t.tagline}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              Welcome, <span className="font-medium text-slate-900">{activeMember.name}</span> (
              {t.roles[activeMember.role].label}). Guide your family through eight calm, structured
              stages—from listening privately to lasting household agreements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onStartReport()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.common.reportNewProblem}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai_assistant')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-teal-700" />
              <span>{t.common.askAiAssistant}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('professional_help')}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.common.emergencyHelpBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100">
          {!bannerError ? (
            <img
              src={CATEGORY_IMAGES.homeBanner}
              alt="Multigenerational family talking peacefully around a dining table"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-teal-50 to-slate-100">
              <HeartHandshake className="w-10 h-10 text-teal-700 mb-2" />
              <p className="text-sm font-medium text-slate-800">{state.familyName}</p>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('report_problem')}
          className="text-left bg-white border border-slate-200 hover:border-teal-600 rounded-lg p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Active Family Cases</span>
            <HeartHandshake className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-mono">
            {activeCases.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {resolvedCases.length} resolved · {visibleCases.length} visible to you
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('follow_up')}
          className="text-left bg-white border border-slate-200 hover:border-teal-600 rounded-lg p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Open Agreement Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-mono">
            {pendingCommitments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {allCommitments.length - pendingCommitments.length} of {allCommitments.length} completed
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('family_budget')}
          className="text-left bg-white border border-slate-200 hover:border-teal-600 rounded-lg p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Monthly Net Balance</span>
            <Wallet className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-mono">
            {activeMember.canViewFinances
              ? `${monthlyBalance.toLocaleString()} RWF`
              : 'Private'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeMember.canViewFinances
              ? 'Income minus expenses & loans'
              : 'Visible to adult financial stewards'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('resources_calendar')}
          className="text-left bg-white border border-slate-200 hover:border-teal-600 rounded-lg p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Family Circle & Events</span>
            <Calendar className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-mono">
            {state.calendarEvents.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 truncate">
            Next: {state.calendarEvents[0]?.title ?? 'No events scheduled'}
          </p>
        </button>
      </section>

      {/* Eight-Stage Methodology Bar */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              The Eight Stages of Family Problem-Solving
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Every case progresses transparently from private identification to long-term prevention.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('report_problem')}
            className="text-sm font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
          >
            {t.common.viewAllCases} →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {STAGE_NUMBERS.map((stageNum) => {
            const countAtStage = activeCases.filter((c) => c.currentStage === stageNum).length;
            return (
              <button
                key={stageNum}
                type="button"
                onClick={() => onNavigate('report_problem')}
                className="text-left p-3 rounded-lg border border-slate-200 hover:border-teal-600 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                  <span>0{stageNum}</span>
                  {countAtStage > 0 && (
                    <span className="text-teal-700 font-semibold tabular-nums">
                      {countAtStage} active
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 truncate">
                  {t.stages[stageNum].short}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Cases & Quick Household Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Active Family Cases</h2>
            <button
              type="button"
              onClick={() => onStartReport()}
              className="text-sm font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              + {t.common.reportNewProblem}
            </button>
          </div>

          {visibleCases.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500 mb-3">{t.common.noItemsYet}</p>
              <button
                type="button"
                onClick={() => onStartReport()}
                className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800"
              >
                {t.common.reportNewProblem}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visibleCases.map((item: FamilyCase) => (
                <div
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono text-teal-700 font-medium">
                        Stage {item.currentStage}/8 · {t.stages[item.currentStage].short}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.categories[item.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.urgency === 'critical' || item.urgency === 'high'
                            ? 'text-amber-700 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        {t.urgency[item.urgency]}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-semibold text-slate-900 truncate">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                      {item.stage1Description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenCase(item.id)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.common.openStageWorkspace}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Quick Household Modules</h2>
            <Users className="w-4 h-4 text-slate-400" />
          </div>

          <div className="divide-y divide-slate-100">
            <button
              type="button"
              onClick={() => onNavigate('family_chat')}
              className="w-full py-3 first:pt-0 text-left flex items-center justify-between hover:text-teal-700 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-teal-700" />
                  <span>{t.nav.family_chat}</span>
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Private household & parent discussion rooms ({state.chatMessages.length} messages)
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('agreements')}
              className="w-full py-3 text-left flex items-center justify-between hover:text-teal-700 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-700" />
                  <span>{t.nav.agreements}</span>
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {state.agreements.length} active family agreement(s) with signed commitments
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('my_family')}
              className="w-full py-3 text-left flex items-center justify-between hover:text-teal-700 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-teal-700" />
                  <span>{t.nav.my_family}</span>
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {state.members.length} registered profiles · {state.documents.length} family
                  records
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('professional_help')}
              className="w-full py-3 last:pb-0 text-left flex items-center justify-between hover:text-teal-700 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-700" />
                  <span>{t.nav.professional_help}</span>
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Counsellors, mediators & Rwanda 112 / 3512 / 116 emergency referrals
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Problem Areas */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Six Family Support Areas
          </h2>
          <p className="text-sm text-slate-600">
            Select a category to start a structured, confidential problem-solving case.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categoryCards.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => onStartReport(cat.key)}
              className="text-left bg-white border border-slate-200 hover:border-teal-600 rounded-lg overflow-hidden transition-colors flex flex-col"
            >
              {cat.image ? (
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={t.categories[cat.key]}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="px-5 pt-5 pb-0">
                  <span className="text-xs font-mono text-teal-700">Guided Category</span>
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {t.categories[cat.key]}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                  <span>Start Stage 1 Intake</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
