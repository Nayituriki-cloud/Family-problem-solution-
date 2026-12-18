export type Language = 'en' | 'rw' | 'fr';

export type UserRole =
  | 'family_admin'
  | 'parent_guardian'
  | 'adult_member'
  | 'young_member'
  | 'counsellor'
  | 'mediator';

export type ProblemCategory =
  | 'financial'
  | 'parent_child'
  | 'relationship'
  | 'extended_family'
  | 'household'
  | 'care_wellbeing';

export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

export type SafetyFlag = 'safe' | 'caution' | 'urgent_safety_risk';

export type StageNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type NavSection =
  | 'dashboard'
  | 'my_family'
  | 'report_problem'
  | 'ai_assistant'
  | 'family_chat'
  | 'agreements'
  | 'follow_up'
  | 'family_budget'
  | 'professional_help'
  | 'resources_calendar';

export interface FamilyMember {
  id: string;
  name: string;
  role: UserRole;
  relationshipLabel: string;
  ageGroup: 'child_teen' | 'adult' | 'senior' | 'professional';
  contact: string;
  consentToSharePerspectives: boolean;
  canViewFinances: boolean;
  createdAt: string;
}

export interface SituationContext {
  background: string;
  rootCauses: string;
  feelingsImpact: string;
  consequencesIfUnresolved: string;
  guidedQuestionsAnswered: boolean;
}

export interface PerspectiveEntry {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  statement: string;
  feelings: string;
  coreNeed: string;
  isPrivateToFacilitator: boolean;
  createdAt: string;
}

export interface SolutionOption {
  id: string;
  title: string;
  description: string;
  source: 'family' | 'ai_assistant' | 'professional';
  selected: boolean;
}

export interface CommitmentTask {
  id: string;
  assigneeId: string;
  assigneeName: string;
  action: string;
  dueDate: string;
  completed: boolean;
  reminderEnabled: boolean;
}

export interface FamilyAgreement {
  id: string;
  caseId: string;
  title: string;
  sharedGoal: string;
  commitments: CommitmentTask[];
  signedByIds: string[];
  createdAt: string;
}

export interface EvaluationRecord {
  outcome: 'pending' | 'improved' | 'partially_improved' | 'unresolved' | 'needs_support';
  reflection: string;
  evaluatedAt: string;
}

export interface PreventionPlan {
  communicationHabit: string;
  financialHabit: string;
  parentingOrCareHabit: string;
  responsibilityRule: string;
  nextCheckInDate: string;
}

export interface FamilyCase {
  id: string;
  title: string;
  category: ProblemCategory;
  urgency: UrgencyLevel;
  currentStage: StageNumber;
  status: 'active' | 'resolved' | 'safety_escalated';
  reporterId: string;
  reporterName: string;
  affectedMemberIds: string[];
  isPrivateReport: boolean;
  sharedWithProfessional: boolean;
  safetyFlag: SafetyFlag;
  safetyNote: string;
  blockJointMediation: boolean;
  stage1Description: string;
  stage2Situation: SituationContext;
  stage3Perspectives: PerspectiveEntry[];
  stage4Solutions: SolutionOption[];
  stage5AgreementId: string | null;
  stage7Evaluation: EvaluationRecord;
  stage8Prevention: PreventionPlan;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  roomId: string; // 'general' | 'parents_guardians' | caseId
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  createdAt: string;
}

export interface BudgetItem {
  id: string;
  type: 'income' | 'expense' | 'debt' | 'savings';
  title: string;
  category: string;
  amountRwf: number;
  cadence: 'monthly' | 'weekly' | 'one_time';
  responsibleName: string;
  dueDate: string;
  status: 'on_track' | 'pending' | 'attention';
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  category: 'family_meeting' | 'school' | 'finance' | 'care' | 'counselling';
  participants: string;
  notes: string;
}

export interface FamilyDocument {
  id: string;
  title: string;
  kind: 'memory' | 'agreement_copy' | 'school_health' | 'property_legal';
  date: string;
  summary: string;
  ownerName: string;
  restrictedToAdults: boolean;
}

export interface ProfessionalEntry {
  id: string;
  name: string;
  role: 'counsellor' | 'mediator' | 'family_advisor';
  specialty: string;
  languages: string[];
  location: string;
  availability: string;
  sessionFormat: string;
  imageUrl?: string;
}

export interface EmergencyContact {
  id: string;
  region: 'Rwanda' | 'International';
  name: string;
  phone: string;
  description: string;
  hours: string;
}

export interface ParentingResource {
  id: string;
  category: ProblemCategory;
  title: string;
  audience: string;
  readTime: string;
  summary: string;
  actionSteps: string[];
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  safetyFlag?: SafetyFlag;
  clarifyingQuestions?: string[];
  practicalSuggestions?: string[];
  discussionAgenda?: string[];
  recommendedProfessional?: string;
  draftAgreement?: {
    title: string;
    sharedGoal: string;
    commitments: { assigneeRole: string; action: string; deadlineDays: number }[];
  } | null;
  createdAt: string;
}

export interface FamilyAppState {
  language: Language;
  activeMemberId: string;
  familyName: string;
  members: FamilyMember[];
  cases: FamilyCase[];
  agreements: FamilyAgreement[];
  chatMessages: ChatMessage[];
  budgetItems: BudgetItem[];
  calendarEvents: CalendarEvent[];
  documents: FamilyDocument[];
  aiHistory: AiMessage[];
}
