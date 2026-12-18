import React, { useState } from 'react';
import { FileCheck2, Send, ShieldAlert, Sparkles } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  AiMessage,
  FamilyAgreement,
  FamilyAppState,
  FamilyMember,
  NavSection,
} from '../types/family.ts';
import { canMemberViewCase, evaluateCaseSafety } from '../utils/safety.ts';

interface AiAssistantViewProps {
  state: FamilyAppState;
  activeMember: FamilyMember;
  onAddMessage: (msg: AiMessage) => void;
  onSaveDraftAgreement: (agreement: FamilyAgreement) => void;
  onNavigate: (section: NavSection) => void;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  state,
  activeMember,
  onAddMessage,
  onSaveDraftAgreement,
  onNavigate,
}) => {
  const t = TRANSLATIONS[state.language];
  const visibleCases = state.cases.filter((c) => canMemberViewCase(activeMember, c));

  const [selectedCaseId, setSelectedCaseId] = useState<string>(visibleCases[0]?.id ?? '');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const attachedCase = visibleCases.find((c) => c.id === selectedCaseId) ?? null;

  const quickPrompts =
    state.language === 'rw'
      ? [
          'Baza ibibazo byo kumva neza ikibazo mbere yo gutanga igisubizo',
          'Tegura gahunda y’ikiganiro cy’umuryango mu mahoro',
          'Andika umushinga w’amasezerano asobanutse ku nshingano',
        ]
      : state.language === 'fr'
        ? [
            'Posez des questions pour bien comprendre avant de proposer des solutions',
            'Préparez un ordre du jour calme pour une réunion familiale',
            'Rédigez un projet d’accord familial équilibré',
          ]
        : [
            'Ask gentle clarifying questions before suggesting solutions',
            'Prepare a calm family discussion agenda',
            'Draft a balanced family agreement with clear deadlines',
          ];

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    setSavedToast(null);

    const userMsg: AiMessage = {
      id: `ai-user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    onAddMessage(userMsg);
    setInput('');
    setLoading(true);

    // Local safety pre-check
    const localSafety = evaluateCaseSafety(
      `${trimmed}\n${attachedCase?.title ?? ''}\n${attachedCase?.stage1Description ?? ''}`
    );

    try {
      const response = await fetch('/api/ai/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: state.language,
          mode: 'assistant_chat',
          stageNumber: attachedCase?.currentStage ?? 2,
          problemTitle: attachedCase?.title ?? 'General Family Guidance',
          problemCategory: attachedCase?.category ?? 'relationship',
          problemDescription: attachedCase?.stage1Description ?? '',
          perspectives:
            attachedCase?.stage3Perspectives.map((p) => ({
              role: p.authorRole,
              statement: p.statement,
            })) ?? [],
          history: state.aiHistory.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          userMessage: trimmed,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (localSafety.safetyFlag === 'urgent_safety_risk') {
          onAddMessage({
            id: `ai-bot-${Date.now()}`,
            role: 'assistant',
            text: 'Your safety comes first. If anyone in your home is in immediate danger, please call Rwanda Police (112), Isange One Stop Centre / GBV Helpline (3512), or Child Helpline (116) immediately.',
            safetyFlag: 'urgent_safety_risk',
            recommendedProfessional: 'Emergency Services & Isange One Stop Centre',
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
          return;
        }
        setErrorMsg(data.error || 'AI Family Assistant could not process the request.');
        return;
      }

      const assistantMsg: AiMessage = {
        id: `ai-bot-${Date.now()}`,
        role: 'assistant',
        text: data.reply || data.summary || '',
        safetyFlag: data.safetyFlag,
        clarifyingQuestions: data.clarifyingQuestions,
        practicalSuggestions: data.practicalSuggestions,
        discussionAgenda: data.discussionAgenda,
        recommendedProfessional: data.recommendedProfessional,
        draftAgreement: data.draftAgreement ?? null,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      onAddMessage(assistantMsg);
    } catch {
      setErrorMsg('Unable to reach the server AI endpoint. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAiDraft = (draft: NonNullable<AiMessage['draftAgreement']>) => {
    const today = new Date();
    const newAgreement: FamilyAgreement = {
      id: `agr-${Date.now()}`,
      caseId: attachedCase?.id ?? 'general',
      title: draft.title || 'AI-Assisted Family Agreement',
      sharedGoal: draft.sharedGoal || 'Build a peaceful and fair agreement together.',
      commitments: (draft.commitments ?? []).map((c, idx) => {
        const due = new Date(today);
        due.setDate(due.getDate() + (c.deadlineDays || 7));
        return {
          id: `task-${Date.now()}-${idx}`,
          assigneeId: activeMember.id,
          assigneeName: c.assigneeRole || 'Family Member',
          action: c.action,
          dueDate: due.toISOString().slice(0, 10),
          completed: false,
          reminderEnabled: true,
        };
      }),
      signedByIds: [activeMember.id],
      createdAt: today.toISOString().slice(0, 10),
    };
    onSaveDraftAgreement(newAgreement);
    setSavedToast(`Saved "${newAgreement.title}" to Agreements.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t.nav.ai_assistant}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Balanced, non-judgmental guidance in English, Kinyarwanda, and French with active
            abuse and danger protection.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs text-slate-500 whitespace-nowrap">Case context:</label>
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg max-w-[260px]"
          >
            <option value="">General family advice (no case attached)</option>
            {visibleCases.map((c) => (
              <option key={c.id} value={c.id}>
                Stage {c.currentStage}: {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Responsible AI & Safety Boundary Notice */}
      <div className="bg-slate-100 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <span>
          <strong>Guidance boundaries:</strong> The AI Family Assistant asks clarifying questions
          and offers practical options. It never diagnoses mental-health conditions, decides guilt,
          or replaces counselling, legal advice, or emergency services.
        </span>
        <button
          type="button"
          onClick={() => onNavigate('professional_help')}
          className="text-teal-800 font-semibold hover:underline whitespace-nowrap shrink-0"
        >
          Emergency & Counsellor Directory →
        </button>
      </div>

      {/* Conversation Area */}
      <div className="bg-white border border-slate-200 rounded-lg flex flex-col min-h-[460px]">
        <div className="p-5 border-b border-slate-100 flex flex-wrap gap-2">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendPrompt(qp)}
              disabled={loading}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors text-left"
            >
              {qp}
            </button>
          ))}
        </div>

        <div className="flex-1 p-5 space-y-5 overflow-y-auto max-h-[540px]">
          {state.aiHistory.length === 0 ? (
            <div className="py-12 text-center space-y-2 max-w-md mx-auto">
              <Sparkles className="w-7 h-7 text-teal-700 mx-auto" />
              <h2 className="text-sm font-semibold text-slate-900">
                Start a Calm Guided Session
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Describe a family challenge, ask for clarifying questions before a family talk, or
                request a fair agreement draft.
              </p>
            </div>
          ) : (
            state.aiHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-3xl rounded-lg p-4 text-sm space-y-3 ${
                    msg.role === 'user'
                      ? 'bg-teal-700 text-white'
                      : msg.safetyFlag === 'urgent_safety_risk'
                        ? 'bg-red-50 border border-red-200 text-red-950'
                        : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.safetyFlag === 'urgent_safety_risk' && (
                    <div className="flex items-center gap-2 text-xs font-semibold text-red-800 pb-2 border-b border-red-200">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>Confidential Safety Priority — Joint Mediation Blocked</span>
                    </div>
                  )}

                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                  {msg.clarifyingQuestions && msg.clarifyingQuestions.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/80">
                      <p className="text-xs font-semibold text-slate-900 mb-1">
                        Questions to Explore First:
                      </p>
                      <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                        {msg.clarifyingQuestions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.practicalSuggestions && msg.practicalSuggestions.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/80">
                      <p className="text-xs font-semibold text-slate-900 mb-1">
                        Balanced Practical Options:
                      </p>
                      <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                        {msg.practicalSuggestions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.discussionAgenda && msg.discussionAgenda.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/80">
                      <p className="text-xs font-semibold text-slate-900 mb-1">
                        Family Discussion Agenda:
                      </p>
                      <ol className="list-decimal pl-5 text-xs text-slate-700 space-y-1">
                        {msg.discussionAgenda.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {msg.draftAgreement && msg.draftAgreement.commitments?.length > 0 && (
                    <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="text-xs text-slate-700">
                        <strong>Draft Agreement Ready:</strong> {msg.draftAgreement.title}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSaveAiDraft(msg.draftAgreement!)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md whitespace-nowrap shrink-0"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>Save to Agreements</span>
                      </button>
                    </div>
                  )}

                  {msg.recommendedProfessional && (
                    <p className="text-xs text-slate-500 pt-1">
                      Suggested support: {msg.recommendedProfessional}
                    </p>
                  )}
                </div>
                <span className="mt-1 text-[11px] font-mono text-slate-400">{msg.createdAt}</span>
              </div>
            ))
          )}

          {loading && (
            <div className="text-xs text-slate-500 font-mono">
              Thinking carefully with family safety guidelines...
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mx-5 mb-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            {errorMsg}
          </div>
        )}

        {savedToast && (
          <div className="mx-5 mb-3 p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-900">
            {savedToast}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-4 border-t border-slate-200 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe what is happening or ask for a family meeting agenda..."
            className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
