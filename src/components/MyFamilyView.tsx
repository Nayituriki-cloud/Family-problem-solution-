import React, { useState } from 'react';
import { FileText, Lock, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  FamilyAppState,
  FamilyDocument,
  FamilyMember,
  UserRole,
} from '../types/family.ts';
import { canRoleManageFamily } from '../utils/safety.ts';

interface MyFamilyViewProps {
  state: FamilyAppState;
  activeMember: FamilyMember;
  onUpdateFamilyName: (name: string) => void;
  onAddMember: (member: FamilyMember) => void;
  onToggleMemberConsent: (memberId: string, field: 'consentToSharePerspectives' | 'canViewFinances') => void;
  onRemoveMember: (memberId: string) => void;
  onAddDocument: (doc: FamilyDocument) => void;
}

export const MyFamilyView: React.FC<MyFamilyViewProps> = ({
  state,
  activeMember,
  onUpdateFamilyName,
  onAddMember,
  onToggleMemberConsent,
  onRemoveMember,
  onAddDocument,
}) => {
  const t = TRANSLATIONS[state.language];
  const isAdmin = canRoleManageFamily(activeMember.role);

  const [familyNameInput, setFamilyNameInput] = useState(state.familyName);
  const [showAddMember, setShowAddMember] = useState(false);
  const [mName, setMName] = useState('');
  const [mRole, setMRole] = useState<UserRole>('adult_member');
  const [mRelation, setMRelation] = useState('');
  const [mAge, setMAge] = useState<FamilyMember['ageGroup']>('adult');
  const [mContact, setMContact] = useState('');

  const [showAddDoc, setShowAddDoc] = useState(false);
  const [dTitle, setDTitle] = useState('');
  const [dKind, setDKind] = useState<FamilyDocument['kind']>('memory');
  const [dSummary, setDSummary] = useState('');
  const [dRestricted, setDRestricted] = useState(false);

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mRelation.trim()) return;
    onAddMember({
      id: `mem-${Date.now()}`,
      name: mName.trim(),
      role: mRole,
      relationshipLabel: mRelation.trim(),
      ageGroup: mAge,
      contact: mContact.trim() || 'Household contact',
      consentToSharePerspectives: true,
      canViewFinances: mRole === 'family_admin' || mRole === 'parent_guardian',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setMName('');
    setMRelation('');
    setMContact('');
    setShowAddMember(false);
  };

  const handleAddDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dTitle.trim() || !dSummary.trim()) return;
    onAddDocument({
      id: `doc-${Date.now()}`,
      title: dTitle.trim(),
      kind: dKind,
      date: new Date().toISOString().slice(0, 10),
      summary: dSummary.trim(),
      ownerName: activeMember.name,
      restrictedToAdults: dRestricted,
    });
    setDTitle('');
    setDSummary('');
    setShowAddDoc(false);
  };

  const visibleDocs = state.documents.filter(
    (doc) => !doc.restrictedToAdults || activeMember.role !== 'young_member'
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t.nav.my_family}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Family registration, role-based access permissions, consent controls, and household
            records.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAddMember((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddMember ? t.common.cancel : 'Register Family Member'}</span>
          </button>
        )}
      </div>

      {/* Household Identity */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-teal-700 shrink-0" />
          <div>
            <p className="text-xs text-slate-500">Registered Household Group</p>
            {isAdmin ? (
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  value={familyNameInput}
                  onChange={(e) => setFamilyNameInput(e.target.value)}
                  className="px-3 py-1.5 text-sm font-semibold text-slate-900 border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => onUpdateFamilyName(familyNameInput.trim() || state.familyName)}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
                >
                  Save Name
                </button>
              </div>
            ) : (
              <h2 className="text-base font-semibold text-slate-900">{state.familyName}</h2>
            )}
          </div>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-teal-700" />
          <span>
            Privacy-by-design · No data sold or shared for ads
          </span>
        </div>
      </section>

      {/* Register New Member Form */}
      {showAddMember && isAdmin && (
        <form
          onSubmit={handleAddMemberSubmit}
          className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Register Family Member or Support Role</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              placeholder="Full Name"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              required
              value={mRelation}
              onChange={(e) => setMRelation(e.target.value)}
              placeholder="Relationship (e.g., Aunt, Daughter, Mediator)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <select
              value={mRole}
              onChange={(e) => setMRole(e.target.value as UserRole)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {(Object.keys(t.roles) as UserRole[]).map((roleKey) => (
                <option key={roleKey} value={roleKey}>
                  {t.roles[roleKey].label}
                </option>
              ))}
            </select>
            <select
              value={mAge}
              onChange={(e) => setMAge(e.target.value as FamilyMember['ageGroup'])}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="adult">Adult</option>
              <option value="child_teen">Child / Young Member</option>
              <option value="senior">Elder / Senior</option>
              <option value="professional">External Professional</option>
            </select>
            <input
              type="text"
              value={mContact}
              onChange={(e) => setMContact(e.target.value)}
              placeholder="Phone or Email (optional)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
            >
              Add Profile
            </button>
          </div>
        </form>
      )}

      {/* Family Profiles & Permissions Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Profiles & Role Permissions ({state.members.length})
          </h2>
          {!isAdmin && (
            <span className="text-xs text-slate-500">
              Switch to Family Administrator in the top bar to edit roles
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Member</th>
                <th className="py-3 px-4">Role & Responsibility</th>
                <th className="py-3 px-4">Budget Access</th>
                <th className="py-3 px-4">Perspective Sharing Consent</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {state.members.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-6">
                    <p className="font-semibold text-slate-900">{member.name}</p>
                    <p className="text-xs text-slate-500">
                      {member.relationshipLabel} · {member.contact}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-800">{t.roles[member.role].label}</p>
                    <p className="text-xs text-slate-500 max-w-xs">
                      {t.roles[member.role].summary}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      disabled={!isAdmin}
                      onClick={() => onToggleMemberConsent(member.id, 'canViewFinances')}
                      className={`text-xs font-medium px-2.5 py-1 rounded border ${
                        member.canViewFinances
                          ? 'border-teal-200 bg-teal-50 text-teal-800'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      } disabled:opacity-70`}
                    >
                      {member.canViewFinances ? 'Allowed' : 'Restricted'}
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      disabled={!isAdmin && member.id !== activeMember.id}
                      onClick={() => onToggleMemberConsent(member.id, 'consentToSharePerspectives')}
                      className={`text-xs font-medium px-2.5 py-1 rounded border ${
                        member.consentToSharePerspectives
                          ? 'border-teal-200 bg-teal-50 text-teal-800'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      } disabled:opacity-70`}
                    >
                      {member.consentToSharePerspectives ? 'Consented' : 'Paused'}
                    </button>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    {isAdmin && member.id !== activeMember.id && state.members.length > 2 ? (
                      <button
                        type="button"
                        onClick={() => onRemoveMember(member.id)}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {member.id === activeMember.id ? 'Current' : '—'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Family History, Memories & Important Documents */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Family History, Memories & Important Documents
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Preserve shared family charters, school/medical summaries, and positive memories.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddDoc((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddDoc ? t.common.cancel : 'Add Document or Memory'}</span>
          </button>
        </div>

        {showAddDoc && (
          <form
            onSubmit={handleAddDocSubmit}
            className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={dTitle}
                onChange={(e) => setDTitle(e.target.value)}
                placeholder="Document or Memory Title"
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
              <select
                value={dKind}
                onChange={(e) => setDKind(e.target.value as FamilyDocument['kind'])}
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="memory">Family Memory / Gratitude Note</option>
                <option value="agreement_copy">Signed Family Charter / Agreement</option>
                <option value="school_health">School or Health Record</option>
                <option value="property_legal">Property / Important Reference</option>
              </select>
            </div>
            <textarea
              rows={2}
              required
              value={dSummary}
              onChange={(e) => setDSummary(e.target.value)}
              placeholder="Write summary notes or reference details..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dRestricted}
                  onChange={(e) => setDRestricted(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700"
                />
                <span>Restrict visibility to adult members & guardians</span>
              </label>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
              >
                Save Record
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100">
          {visibleDocs.map((doc) => (
            <div key={doc.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <FileText className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-sm text-slate-900">{doc.title}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{doc.date}</span>
                    {doc.restrictedToAdults && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Lock className="w-3 h-3" /> Adults only
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{doc.summary}</p>
                </div>
              </div>
              <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
                {doc.ownerName}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
