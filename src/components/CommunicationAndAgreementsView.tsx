import React, { useState } from 'react';
import { Bell, CheckCircle2, Lock, MessageSquare, Send, ShieldAlert } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  ChatMessage,
  FamilyAgreement,
  FamilyAppState,
  FamilyMember,
  NavSection,
} from '../types/family.ts';
import {
  canMemberViewCase,
  canRoleAccessAdultRooms,
  evaluateCaseSafety,
} from '../utils/safety.ts';

interface CommunicationAndAgreementsViewProps {
  mode: 'family_chat' | 'agreements' | 'follow_up';
  state: FamilyAppState;
  activeMember: FamilyMember;
  onSendMessage: (msg: ChatMessage) => void;
  onUpdateAgreement: (agreement: FamilyAgreement) => void;
  onNavigate: (section: NavSection) => void;
}

export const CommunicationAndAgreementsView: React.FC<CommunicationAndAgreementsViewProps> = ({
  mode,
  state,
  activeMember,
  onSendMessage,
  onUpdateAgreement,
  onNavigate,
}) => {
  const t = TRANSLATIONS[state.language];
  const [activeRoom, setActiveRoom] = useState<string>('general');
  const [chatText, setChatText] = useState('');
  const [safetyBlockBanner, setSafetyBlockBanner] = useState<string | null>(null);

  const visibleCases = state.cases.filter((c) => canMemberViewCase(activeMember, c));
  const safeChatCases = visibleCases.filter((c) => !c.blockJointMediation);

  // FAMILY CHAT MODE
  if (mode === 'family_chat') {
    const rooms: { id: string; label: string; restricted?: boolean }[] = [
      { id: 'general', label: 'Whole Family Room' },
      ...(canRoleAccessAdultRooms(activeMember.role)
        ? [{ id: 'parents_guardians', label: 'Parents & Adults Room', restricted: true }]
        : []),
      ...safeChatCases.map((c) => ({ id: c.id, label: `Case: ${c.title}` })),
    ];

    const currentMessages = state.chatMessages.filter((m) => m.roomId === activeRoom);

    const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatText.trim()) return;
      const safety = evaluateCaseSafety(chatText);
      if (safety.safetyFlag === 'urgent_safety_risk') {
        setSafetyBlockBanner(
          'Your message indicates potential physical danger, abuse, or threats. Joint family chat is paused for your protection—please use confidential Emergency Help (112 / 3512 / 116) or private reporting.'
        );
        return;
      }
      setSafetyBlockBanner(null);
      onSendMessage({
        id: `chat-${Date.now()}`,
        roomId: activeRoom,
        senderId: activeMember.id,
        senderName: activeMember.name,
        senderRole: activeMember.role,
        text: chatText.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setChatText('');
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t.nav.family_chat}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Respectful private discussion rooms separated by age appropriateness and safety screening.
          </p>
        </div>

        {safetyBlockBanner && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <p className="text-xs text-red-900">{safetyBlockBanner}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('professional_help')}
              className="px-3.5 py-2 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg whitespace-nowrap shrink-0"
            >
              {t.common.emergencyHelpBtn}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            <div className="p-4 text-xs font-semibold text-slate-700">Discussion Rooms</div>
            {rooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => setActiveRoom(room.id)}
                className={`w-full text-left p-4 flex items-center justify-between gap-2 transition-colors ${
                  activeRoom === room.id ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{room.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {state.chatMessages.filter((m) => m.roomId === room.id).length} messages
                  </p>
                </div>
                {room.restricted && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg flex flex-col min-h-[420px]">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-teal-700" />
                <span className="text-sm font-semibold text-slate-900">
                  {rooms.find((r) => r.id === activeRoom)?.label ?? 'Room'}
                </span>
              </div>
              <span className="text-xs text-slate-500">Posting as {activeMember.name}</span>
            </div>

            <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px]">
              {currentMessages.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-10">
                  Start a respectful conversation in this room.
                </p>
              ) : (
                currentMessages.map((msg) => {
                  const isMine = msg.senderId === activeMember.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-lg rounded-lg px-4 py-3 text-sm ${
                          isMine
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 text-slate-900'
                        }`}
                      >
                        <p className="text-xs opacity-75 mb-1">
                          {msg.senderName} · {t.roles[msg.senderRole].label}
                        </p>
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                      <span className="mt-1 text-[11px] font-mono text-slate-400">
                        {msg.createdAt}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-4 border-t border-slate-200 flex items-center gap-3"
            >
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Write a respectful message..."
                className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              <button
                type="submit"
                disabled={!chatText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg disabled:opacity-40 whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // AGREEMENTS MODE
  if (mode === 'agreements') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t.nav.agreements}</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Recorded family commitments, shared goals, deadlines, and mutual sign-offs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('report_problem')}
            className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap shrink-0"
          >
            Draft via Stage 5 Workflow
          </button>
        </div>

        {state.agreements.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-500">
            No family agreements recorded yet. Complete Stage 5 in any case to create one.
          </div>
        ) : (
          <div className="space-y-5">
            {state.agreements.map((agr) => {
              const hasSigned = agr.signedByIds.includes(activeMember.id);
              const doneCount = agr.commitments.filter((c) => c.completed).length;

              return (
                <div
                  key={agr.id}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono">{agr.createdAt}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {doneCount}/{agr.commitments.length} commitments completed
                        </span>
                      </div>
                      <h2 className="mt-1 text-base font-semibold text-slate-900">{agr.title}</h2>
                      <p className="text-sm text-slate-600 mt-0.5">{agr.sharedGoal}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const updatedSigners = hasSigned
                          ? agr.signedByIds.filter((id) => id !== activeMember.id)
                          : [...agr.signedByIds, activeMember.id];
                        onUpdateAgreement({ ...agr, signedByIds: updatedSigners });
                      }}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 ${
                        hasSigned
                          ? 'bg-teal-50 border-teal-600 text-teal-900'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {hasSigned ? 'Signed by You' : 'Sign Commitment'}
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {agr.commitments.map((task) => (
                      <label
                        key={task.id}
                        className="py-3 flex items-center justify-between gap-4 cursor-pointer"
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() =>
                              onUpdateAgreement({
                                ...agr,
                                commitments: agr.commitments.map((c) =>
                                  c.id === task.id ? { ...c, completed: !c.completed } : c
                                ),
                              })
                            }
                            className="mt-0.5 rounded border-slate-300 text-teal-700"
                          />
                          <div>
                            <p
                              className={`text-sm ${
                                task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {task.action}
                            </p>
                            <p className="text-xs text-slate-500">
                              Responsible: {task.assigneeName}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-mono text-slate-500 shrink-0">
                          {task.dueDate}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
                    Signed by:{' '}
                    {agr.signedByIds
                      .map((id) => state.members.find((m) => m.id === id)?.name)
                      .filter(Boolean)
                      .join(', ') || 'Pending signatures'}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // FOLLOW-UP & IMPROVEMENT PLANS MODE
  const allTasks = state.agreements.flatMap((agr) =>
    agr.commitments.map((c) => ({ ...c, agreementId: agr.id, agreementTitle: agr.title }))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t.nav.follow_up}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Implementation reminders, follow-up evaluations, and long-term family improvement plans.
        </p>
      </div>

      {/* Tasks & Reminders */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Action Reminders ({allTasks.filter((x) => !x.completed).length} pending)
          </h2>
          <span className="text-xs text-slate-500">Stage 6 Execution</span>
        </div>

        <div className="divide-y divide-slate-100">
          {allTasks.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">{t.common.noItemsYet}</p>
          ) : (
            allTasks.map((task) => {
              const parentAgreement = state.agreements.find((a) => a.id === task.agreementId)!;
              return (
                <div
                  key={task.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() =>
                        onUpdateAgreement({
                          ...parentAgreement,
                          commitments: parentAgreement.commitments.map((c) =>
                            c.id === task.id ? { ...c, completed: !c.completed } : c
                          ),
                        })
                      }
                      className="mt-0.5 rounded border-slate-300 text-teal-700"
                    />
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {task.action}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {task.assigneeName} · {task.agreementTitle} · Due{' '}
                        <span className="font-mono">{task.dueDate}</span>
                      </p>
                    </div>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAgreement({
                        ...parentAgreement,
                        commitments: parentAgreement.commitments.map((c) =>
                          c.id === task.id
                            ? { ...c, reminderEnabled: !c.reminderEnabled }
                            : c
                        ),
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${
                      task.reminderEnabled
                        ? 'border-teal-200 bg-teal-50 text-teal-800'
                        : 'border-slate-200 bg-white text-slate-500'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>{task.reminderEnabled ? 'Reminder On' : 'Reminder Off'}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Progress Reports & Stage 8 Prevention Plans */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Family Improvement Plans & Evaluations (Stages 7 & 8)
          </h2>
          <CheckCircle2 className="w-4 h-4 text-teal-700" />
        </div>

        <div className="divide-y divide-slate-100">
          {visibleCases.map((c) => (
            <div key={c.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{c.title}</h3>
                <span className="text-xs font-mono text-teal-700">
                  Stage {c.currentStage}/8 · Evaluation: {c.stage7Evaluation.outcome}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-600 pt-1">
                <div>
                  <span className="font-semibold text-slate-800 block">Communication</span>
                  <span>{c.stage8Prevention.communicationHabit || 'Not set yet'}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">Finances</span>
                  <span>{c.stage8Prevention.financialHabit || 'Not set yet'}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">Parenting / Care</span>
                  <span>{c.stage8Prevention.parentingOrCareHabit || 'Not set yet'}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">Next Check-in</span>
                  <span className="font-mono">
                    {c.stage8Prevention.nextCheckInDate || 'Unscheduled'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
