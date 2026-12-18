import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  MapPin,
  PhoneCall,
  Plus,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import {
  EMERGENCY_CONTACTS,
  PARENTING_RESOURCES,
  PROFESSIONAL_DIRECTORY,
} from '../data/seedData.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  CalendarEvent,
  FamilyAppState,
  FamilyMember,
  ProblemCategory,
} from '../types/family.ts';

interface SupportAndResourcesViewProps {
  mode: 'professional_help' | 'resources_calendar';
  state: FamilyAppState;
  activeMember: FamilyMember;
  onAddCalendarEvent: (evt: CalendarEvent) => void;
}

export const SupportAndResourcesView: React.FC<SupportAndResourcesViewProps> = ({
  mode,
  state,
  activeMember,
  onAddCalendarEvent,
}) => {
  const t = TRANSLATIONS[state.language];
  const [bookedProf, setBookedProf] = useState<string | null>(null);
  const [resourceFilter, setResourceFilter] = useState<'all' | ProblemCategory>('all');
  const [showAddEvent, setShowAddEvent] = useState(false);

  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [evTime, setEvTime] = useState('18:00');
  const [evCat, setEvCat] = useState<CalendarEvent['category']>('family_meeting');
  const [evNotes, setEvNotes] = useState('');

  if (mode === 'professional_help') {
    const handleBookConsultation = (profName: string, specialty: string) => {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + 2);
      onAddCalendarEvent({
        id: `evt-${Date.now()}`,
        title: `Consultation with ${profName}`,
        date: nextDate.toISOString().slice(0, 10),
        time: '15:00',
        category: 'counselling',
        participants: activeMember.name,
        notes: `Scheduled referral for: ${specialty}`,
      });
      setBookedProf(profName);
    };

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t.nav.professional_help}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Confidential emergency support lines for Rwanda and global families, alongside verified
            counsellors and voluntary mediators.
          </p>
        </div>

        {/* Emergency Support Section */}
        <section className="rounded-lg border border-red-200 bg-red-50/70 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold text-red-950">
                Immediate Safety & Emergency Support
              </h2>
              <p className="text-xs text-red-900 mt-0.5 max-w-3xl">
                If a situation involves physical violence, child abuse, sexual harm, threats,
                coercion, or immediate danger, do not wait for a family meeting. Reach confidential
                emergency responders immediately.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {EMERGENCY_CONTACTS.map((ec) => (
              <div
                key={ec.id}
                className="bg-white border border-red-200 rounded-lg p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-red-800">{ec.region}</span>
                    <span className="font-mono">{ec.hours}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-slate-900">{ec.name}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{ec.description}</p>
                </div>
                <a
                  href={`tel:${ec.phone.replace(/[^0-9+]/g, '')}`}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg font-mono"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call {ec.phone}</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        {bookedProf && (
          <div className="p-4 rounded-lg bg-teal-50 border border-teal-200 text-sm text-teal-900">
            Consultation request with <strong>{bookedProf}</strong> added to your Family Calendar.
          </div>
        )}

        {/* Counsellor & Mediator Directory */}
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Verified Counsellors & Voluntary Mediators
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Mediation is strictly voluntary and only available when safety screening confirms no
              coercion or abuse.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PROFESSIONAL_DIRECTORY.map((prof) => (
              <div
                key={prof.id}
                className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {prof.imageUrl ? (
                      <img
                        src={prof.imageUrl}
                        alt={prof.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center shrink-0">
                        <UserCheck className="w-5 h-5 text-teal-700" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {prof.name}
                      </h3>
                      <p className="text-xs text-teal-800 capitalize">
                        {prof.role.replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{prof.specialty}</p>

                  <div className="space-y-1 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{prof.location}</span>
                    </p>
                    <p>Languages: {prof.languages.join(', ')}</p>
                    <p className="font-mono">{prof.availability}</p>
                    <p>{prof.sessionFormat}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookConsultation(prof.name, prof.specialty)}
                  className="w-full px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
                >
                  Request Confidential Session
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // RESOURCES & CALENDAR MODE
  const filteredResources = PARENTING_RESOURCES.filter((r) =>
    resourceFilter === 'all' ? true : r.category === resourceFilter
  );

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    onAddCalendarEvent({
      id: `evt-${Date.now()}`,
      title: evTitle.trim(),
      date: evDate,
      time: evTime,
      category: evCat,
      participants: activeMember.name,
      notes: evNotes.trim() || 'Family scheduled event',
    });
    setEvTitle('');
    setEvNotes('');
    setShowAddEvent(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t.nav.resources_calendar}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Practical parenting and relationship guides paired with your shared family calendar.
        </p>
      </div>

      {/* Family Calendar Section */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Family Calendar & Upcoming Events
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAddEvent((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddEvent ? t.common.cancel : 'Schedule Family Event'}</span>
          </button>
        </div>

        {showAddEvent && (
          <form
            onSubmit={handleAddEventSubmit}
            className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Event title"
                className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono"
              />
              <input
                type="time"
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={evCat}
                onChange={(e) => setEvCat(e.target.value as CalendarEvent['category'])}
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="family_meeting">Family Meeting</option>
                <option value="care">Care & Medical</option>
                <option value="finance">Budget Review</option>
                <option value="school">School & Parenting</option>
                <option value="counselling">Counselling</option>
              </select>
              <input
                type="text"
                value={evNotes}
                onChange={(e) => setEvNotes(e.target.value)}
                placeholder="Notes or agenda..."
                className="flex-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap"
              >
                Add to Calendar
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100">
          {state.calendarEvents.map((evt) => (
            <div
              key={evt.id}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{evt.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {evt.participants} · {evt.notes}
                </p>
              </div>
              <div className="text-xs font-mono text-teal-800 whitespace-nowrap shrink-0">
                {evt.date} · {evt.time}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Parenting & Family Guides */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Parenting, Financial & Relationship Guides
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['all', 'All Guides'],
                ['parent_child', 'Parenting'],
                ['financial', 'Finances'],
                ['care_wellbeing', 'Elder Care'],
                ['relationship', 'Relationships'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setResourceFilter(key)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  resourceFilter === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredResources.map((res) => (
            <div
              key={res.id}
              className="bg-white border border-slate-200 rounded-lg p-6 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{t.categories[res.category]}</span>
                <span aria-hidden="true">·</span>
                <span>{res.audience}</span>
                <span aria-hidden="true">·</span>
                <span>{res.readTime}</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900">{res.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{res.summary}</p>
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-800 mb-1.5">Practical Steps:</p>
                <ol className="list-decimal pl-5 text-xs text-slate-700 space-y-1">
                  {res.actionSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
