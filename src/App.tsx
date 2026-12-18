import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  HeartHandshake,
  Home,
  ListChecks,
  Menu,
  MessageSquare,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AiAssistantView } from './components/AiAssistantView.tsx';
import { BudgetView } from './components/BudgetView.tsx';
import { CaseWorkflowView } from './components/CaseWorkflowView.tsx';
import { CommunicationAndAgreementsView } from './components/CommunicationAndAgreementsView.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { MyFamilyView } from './components/MyFamilyView.tsx';
import { SupportAndResourcesView } from './components/SupportAndResourcesView.tsx';
import { createInitialFamilyState } from './data/seedData.ts';
import { TRANSLATIONS } from './i18n/translations.ts';
import type {
  AiMessage,
  BudgetItem,
  CalendarEvent,
  ChatMessage,
  FamilyAgreement,
  FamilyAppState,
  FamilyCase,
  FamilyDocument,
  FamilyMember,
  Language,
  NavSection,
  ProblemCategory,
} from './types/family.ts';

const STORAGE_KEY = 'family_problem_solver_state_v1';

function loadInitialState(): FamilyAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FamilyAppState;
      if (parsed && Array.isArray(parsed.members) && parsed.members.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to clean initial state if localStorage is corrupted
  }
  return createInitialFamilyState();
}

export default function App() {
  const [state, setState] = useState<FamilyAppState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [startNewCaseFlag, setStartNewCaseFlag] = useState(false);
  const [startNewCategory, setStartNewCategory] = useState<ProblemCategory | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota exceptions cleanly
    }
  }, [state]);

  const t = TRANSLATIONS[state.language];
  const activeMember: FamilyMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    setStartNewCaseFlag(false);
    setMobileMenuOpen(false);
  };

  const handleStartReport = (category?: ProblemCategory) => {
    setStartNewCategory(category);
    setStartNewCaseFlag(true);
    setActiveSection('report_problem');
    setMobileMenuOpen(false);
  };

  const handleOpenCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setStartNewCaseFlag(false);
    setActiveSection('report_problem');
    setMobileMenuOpen(false);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `family-problem-solver-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemo = () => {
    const fresh = createInitialFamilyState();
    fresh.language = state.language;
    setState(fresh);
    setSelectedCaseId(fresh.cases[0]?.id ?? null);
    setActiveSection('dashboard');
  };

  const workflowNav: { id: NavSection; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', icon: Home },
    { id: 'my_family', icon: Users },
    { id: 'report_problem', icon: ClipboardList },
    { id: 'ai_assistant', icon: Sparkles },
    { id: 'family_chat', icon: MessageSquare },
  ];

  const householdNav: { id: NavSection; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'agreements', icon: CheckCircle2 },
    { id: 'follow_up', icon: ListChecks },
    { id: 'family_budget', icon: Wallet },
    { id: 'professional_help', icon: ShieldAlert },
    { id: 'resources_calendar', icon: BookOpen },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-2.5 shrink-0">
        <HeartHandshake className="w-5 h-5 text-teal-700 shrink-0" />
        <span className="font-display text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
          {t.appName}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div className="space-y-1">
          <p className="px-3 text-xs font-medium text-slate-400">{t.navGroups.workflow}</p>
          {workflowNav.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-50 text-teal-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                <span className="truncate">{t.nav[item.id]}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          <p className="px-3 text-xs font-medium text-slate-400">{t.navGroups.familyTools}</p>
          {householdNav.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-50 text-teal-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? 'text-teal-700'
                      : item.id === 'professional_help'
                        ? 'text-red-600'
                        : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{t.nav[item.id]}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-3 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup</span>
          </button>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap"
            title={t.common.resetDemo}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="text-slate-500 leading-relaxed">
          <p className="font-medium text-slate-700">{t.founderCredit}</p>
          <p>{t.regionBadge}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-3 p-1.5 text-slate-500 hover:text-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb — Controls — Primary Action */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
                {t.appName}
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {t.nav[activeSection]}
              </span>
            </div>
          </div>

          {/* Zone 2: Language & Role Switcher */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Language selector"
              className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-lg"
            >
              {(['en', 'rw', 'fr'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, language: lang }))}
                  className={`px-2 py-1 text-xs font-medium rounded-md uppercase transition-colors whitespace-nowrap shrink-0 ${
                    state.language === lang
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <select
              aria-label={t.common.activeMember}
              value={activeMember.id}
              onChange={(e) =>
                setState((prev) => ({ ...prev, activeMemberId: e.target.value }))
              }
              className="hidden md:block px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg max-w-[200px]"
            >
              {state.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({t.roles[m.role].label})
                </option>
              ))}
            </select>

            {/* Zone 3: 1 Primary CTA */}
            <button
              type="button"
              onClick={() => handleStartReport()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.common.reportNewProblem}</span>
              <span className="sm:hidden">Report</span>
            </button>
          </div>
        </header>

        {/* Mobile Member Switcher bar below top bar only on small screens */}
        <div className="md:hidden px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 shrink-0">{t.common.activeMember}:</span>
          <select
            aria-label={t.common.activeMember}
            value={activeMember.id}
            onChange={(e) =>
              setState((prev) => ({ ...prev, activeMemberId: e.target.value }))
            }
            className="flex-1 px-2 py-1 text-xs font-medium bg-white border border-slate-300 rounded-md"
          >
            {state.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({t.roles[m.role].label})
              </option>
            ))}
          </select>
        </div>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              activeMember={activeMember}
              onNavigate={handleNavigate}
              onOpenCase={handleOpenCase}
              onStartReport={handleStartReport}
            />
          )}

          {activeSection === 'my_family' && (
            <MyFamilyView
              state={state}
              activeMember={activeMember}
              onUpdateFamilyName={(name) =>
                setState((prev) => ({ ...prev, familyName: name }))
              }
              onAddMember={(member: FamilyMember) =>
                setState((prev) => ({ ...prev, members: [...prev.members, member] }))
              }
              onToggleMemberConsent={(memberId, field) =>
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((m) =>
                    m.id === memberId ? { ...m, [field]: !m[field] } : m
                  ),
                }))
              }
              onRemoveMember={(memberId) =>
                setState((prev) => ({
                  ...prev,
                  members: prev.members.filter((m) => m.id !== memberId),
                }))
              }
              onAddDocument={(doc: FamilyDocument) =>
                setState((prev) => ({ ...prev, documents: [doc, ...prev.documents] }))
              }
            />
          )}

          {activeSection === 'report_problem' && (
            <CaseWorkflowView
              key={`${startNewCaseFlag}-${startNewCategory ?? 'none'}`}
              state={state}
              activeMember={activeMember}
              selectedCaseId={selectedCaseId}
              initialShowNewForm={startNewCaseFlag}
              initialCategory={startNewCategory}
              onSelectCase={(id) => setSelectedCaseId(id)}
              onCloseNewForm={() => setStartNewCaseFlag(false)}
              onCreateCase={(newCase: FamilyCase) => {
                setState((prev) => ({ ...prev, cases: [newCase, ...prev.cases] }));
                setSelectedCaseId(newCase.id);
              }}
              onUpdateCase={(updated: FamilyCase) =>
                setState((prev) => ({
                  ...prev,
                  cases: prev.cases.map((c) => (c.id === updated.id ? updated : c)),
                }))
              }
              onSaveAgreement={(agreement: FamilyAgreement) =>
                setState((prev) => {
                  const exists = prev.agreements.some((a) => a.id === agreement.id);
                  return {
                    ...prev,
                    agreements: exists
                      ? prev.agreements.map((a) => (a.id === agreement.id ? agreement : a))
                      : [agreement, ...prev.agreements],
                  };
                })
              }
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'ai_assistant' && (
            <AiAssistantView
              state={state}
              activeMember={activeMember}
              onAddMessage={(msg: AiMessage) =>
                setState((prev) => ({ ...prev, aiHistory: [...prev.aiHistory, msg] }))
              }
              onSaveDraftAgreement={(agreement: FamilyAgreement) =>
                setState((prev) => ({
                  ...prev,
                  agreements: [agreement, ...prev.agreements],
                }))
              }
              onNavigate={handleNavigate}
            />
          )}

          {(activeSection === 'family_chat' ||
            activeSection === 'agreements' ||
            activeSection === 'follow_up') && (
            <CommunicationAndAgreementsView
              mode={activeSection}
              state={state}
              activeMember={activeMember}
              onSendMessage={(msg: ChatMessage) =>
                setState((prev) => ({
                  ...prev,
                  chatMessages: [...prev.chatMessages, msg],
                }))
              }
              onUpdateAgreement={(agreement: FamilyAgreement) =>
                setState((prev) => ({
                  ...prev,
                  agreements: prev.agreements.map((a) =>
                    a.id === agreement.id ? agreement : a
                  ),
                }))
              }
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'family_budget' && (
            <BudgetView
              state={state}
              activeMember={activeMember}
              onAddBudgetItem={(item: BudgetItem) =>
                setState((prev) => ({
                  ...prev,
                  budgetItems: [...prev.budgetItems, item],
                }))
              }
              onRemoveBudgetItem={(id) =>
                setState((prev) => ({
                  ...prev,
                  budgetItems: prev.budgetItems.filter((b) => b.id !== id),
                }))
              }
            />
          )}

          {(activeSection === 'professional_help' || activeSection === 'resources_calendar') && (
            <SupportAndResourcesView
              mode={activeSection}
              state={state}
              activeMember={activeMember}
              onAddCalendarEvent={(evt: CalendarEvent) =>
                setState((prev) => ({
                  ...prev,
                  calendarEvents: [...prev.calendarEvents, evt].sort((a, b) =>
                    a.date.localeCompare(b.date)
                  ),
                }))
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}
