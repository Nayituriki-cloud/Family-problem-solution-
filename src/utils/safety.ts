import type { FamilyCase, FamilyMember, SafetyFlag, UserRole } from '../types/family.ts';

const URGENT_SAFETY_PATTERNS = [
  /\b(hit|beating|beat me|punch|slap|choke|strangle|kick|hurt me|physical abuse|domestic violence|ihohoterwa)\b/i,
  /\b(child abuse|molest|sexual abuse|rape|incest|touching inappropriately|gusambanya|gufata ku ngufu)\b/i,
  /\b(kill|murder|weapon|knife|gun|machete|threaten|suicide|self-harm|kwiyahura|kugirira nabi)\b/i,
  /\b(locked in|trapped|forced|coercion|fear for my life|immediate danger|ubuzima buri mu kaga)\b/i,
  /\b(violence conjugale|abus sexuel|maltraitance|menace de mort|danger immédiat|frapper)\b/i,
];

const CAUTION_PATTERNS = [
  /\b(shouting|screaming|afraid|scared|intimidation|controlling|punish harshly|neglect|abandon)\b/i,
  /\b(gutera ubwoba|gutoteza|kwiheba|kunywa inzoga nyinshi|intimidations|crier)\b/i,
];

export function evaluateCaseSafety(text: string): {
  safetyFlag: SafetyFlag;
  blockJointMediation: boolean;
  safetyNote: string;
} {
  if (URGENT_SAFETY_PATTERNS.some((pattern) => pattern.test(text))) {
    return {
      safetyFlag: 'urgent_safety_risk',
      blockJointMediation: true,
      safetyNote:
        'Urgent protection protocol triggered: indicators of violence, abuse, threats, or coercion detected. Joint family mediation and shared chat are disabled for this case.',
    };
  }
  if (CAUTION_PATTERNS.some((pattern) => pattern.test(text))) {
    return {
      safetyFlag: 'caution',
      blockJointMediation: false,
      safetyNote:
        'Elevated emotional tension detected. Separate private listening and optional counsellor support are recommended before any joint family meeting.',
    };
  }
  return {
    safetyFlag: 'safe',
    blockJointMediation: false,
    safetyNote: 'Standard respectful family resolution workflow.',
  };
}

export function canMemberViewCase(member: FamilyMember, item: FamilyCase): boolean {
  if (item.reporterId === member.id) return true;
  if (item.safetyFlag === 'urgent_safety_risk') {
    // Never expose safety-escalated private cases to other household members—only reporter or consented counsellor
    return member.role === 'counsellor' && item.sharedWithProfessional;
  }
  if (item.isPrivateReport) {
    if (member.role === 'counsellor' && item.sharedWithProfessional) return true;
    if (member.role === 'mediator' && item.sharedWithProfessional && !item.blockJointMediation) return true;
    return member.role === 'family_admin';
  }
  if (member.role === 'young_member') {
    // Protect minors from sensitive adult financial/marital cases unless directly involved
    if (item.category === 'relationship' || item.category === 'financial') {
      return item.affectedMemberIds.includes(member.id);
    }
    return true;
  }
  if (member.role === 'counsellor' || member.role === 'mediator') {
    return item.sharedWithProfessional;
  }
  return true;
}

export function canRoleManageFamily(role: UserRole): boolean {
  return role === 'family_admin';
}

export function canRoleEditBudget(role: UserRole): boolean {
  return role === 'family_admin' || role === 'parent_guardian' || role === 'adult_member';
}

export function canRoleAccessAdultRooms(role: UserRole): boolean {
  return role !== 'young_member';
}
