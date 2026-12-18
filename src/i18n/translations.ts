import type { Language, NavSection, ProblemCategory, StageNumber, UrgencyLevel, UserRole } from '../types/family.ts';

interface TranslationBundle {
  appName: string;
  tagline: string;
  founderCredit: string;
  regionBadge: string;
  nav: Record<NavSection, string>;
  navGroups: {
    workflow: string;
    familyTools: string;
  };
  stages: Record<StageNumber, { short: string; title: string; guide: string }>;
  categories: Record<ProblemCategory, string>;
  roles: Record<UserRole, { label: string; summary: string }>;
  urgency: Record<UrgencyLevel, string>;
  common: {
    save: string;
    cancel: string;
    add: string;
    edit: string;
    delete: string;
    resetDemo: string;
    exportBackup: string;
    activeMember: string;
    privacyProtected: string;
    safetyAlertTitle: string;
    safetyAlertBody: string;
    mediationBlocked: string;
    emergencyHelpBtn: string;
    reportNewProblem: string;
    openStageWorkspace: string;
    askAiAssistant: string;
    viewAllCases: string;
    noItemsYet: string;
    rwfCurrency: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    appName: 'Family Problem Solver',
    tagline: 'Understand the Problem. Find the Solution. Build a Stronger Family.',
    founderCredit: 'Founded by Nayituriki Emmanuel',
    regionBadge: 'Rwanda first · Global expansion',
    nav: {
      dashboard: 'Home Dashboard',
      my_family: 'My Family',
      report_problem: 'Report Problem',
      ai_assistant: 'AI Assistant',
      family_chat: 'Family Chat',
      agreements: 'Agreements',
      follow_up: 'Follow-up',
      family_budget: 'Family Budget',
      professional_help: 'Professional Help',
      resources_calendar: 'Resources & Calendar',
    },
    navGroups: {
      workflow: 'Core Workflow',
      familyTools: 'Household & Support',
    },
    stages: {
      1: {
        short: 'Identify',
        title: 'Stage 1 · Identify the problem',
        guide: 'Describe what happened privately, note who is affected, and indicate urgency.',
      },
      2: {
        short: 'Understand',
        title: 'Stage 2 · Understand the situation',
        guide: 'Explore causes, background, feelings, and consequences without blaming anyone.',
      },
      3: {
        short: 'Listen',
        title: 'Stage 3 · Listen to every side',
        guide: 'Give every involved member space to share their perspective respectfully.',
      },
      4: {
        short: 'Solutions',
        title: 'Stage 4 · Find possible solutions',
        guide: 'Compare practical options, family discussions, or professional guidance.',
      },
      5: {
        short: 'Agreement',
        title: 'Stage 5 · Make a family agreement',
        guide: 'Record clear responsibilities, actions, deadlines, and shared commitments.',
      },
      6: {
        short: 'Implement',
        title: 'Stage 6 · Implement the solution',
        guide: 'Assign tasks, track deadlines, and maintain supportive reminders.',
      },
      7: {
        short: 'Evaluate',
        title: 'Stage 7 · Evaluate the results',
        guide: 'Review whether the situation improved, remains unresolved, or needs extra care.',
      },
      8: {
        short: 'Prevent',
        title: 'Stage 8 · Prevent future problems',
        guide: 'Build lasting habits for communication, finances, parenting, and mutual respect.',
      },
    },
    categories: {
      financial: 'Financial problems',
      parent_child: 'Parent-child conflicts',
      relationship: 'Relationship problems',
      extended_family: 'Extended family issues',
      household: 'Household management',
      care_wellbeing: 'Care and wellbeing',
    },
    roles: {
      family_admin: {
        label: 'Family Administrator',
        summary: 'Manages family group, member roles, privacy permissions, and records',
      },
      parent_guardian: {
        label: 'Parent / Guardian',
        summary: 'Manages household responsibilities, parenting guidance, and agreements',
      },
      adult_member: {
        label: 'Adult Family Member',
        summary: 'Reports problems, shares perspectives, and participates in solutions',
      },
      young_member: {
        label: 'Young Family Member',
        summary: 'Accesses age-appropriate support, safe voice, and study/chore tasks',
      },
      counsellor: {
        label: 'Counsellor',
        summary: 'Reviews consented cases and provides professional emotional guidance',
      },
      mediator: {
        label: 'Mediator',
        summary: 'Supports voluntary, safe family discussions and structured agreements',
      },
    },
    urgency: {
      low: 'Low urgency',
      medium: 'Moderate urgency',
      high: 'High urgency',
      critical: 'Immediate safety priority',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      add: 'Add',
      edit: 'Edit',
      delete: 'Remove',
      resetDemo: 'Reset Sample Family',
      exportBackup: 'Export Family Backup',
      activeMember: 'Viewing as',
      privacyProtected: 'Private & consent-controlled',
      safetyAlertTitle: 'Confidential Safety Protection Active',
      safetyAlertBody:
        'Potential abuse, threats, coercion, or immediate danger was detected. Joint mediation and shared chat are paused to protect safety. Please use confidential emergency support below.',
      mediationBlocked: 'Joint mediation paused for safety',
      emergencyHelpBtn: 'Emergency & Safety Help',
      reportNewProblem: 'Report a Problem',
      openStageWorkspace: 'Open Case Workflow',
      askAiAssistant: 'Ask AI Assistant',
      viewAllCases: 'Open Workflow',
      noItemsYet: 'No records added yet.',
      rwfCurrency: 'RWF',
    },
  },
  rw: {
    appName: 'Family Problem Solver',
    tagline: 'Sobanukirwa Ikibazo. Shaka Igisubizo. Wubake Umuryango Ukomeye.',
    founderCredit: 'Yashinzwe na Nayituriki Emmanuel',
    regionBadge: 'Ihera mu Rwanda · Ikagera ku Isi Yose',
    nav: {
      dashboard: 'Ahabanza',
      my_family: 'Umuryango Wanjye',
      report_problem: 'Tanga Ikibazo',
      ai_assistant: 'Umujyanama wa AI',
      family_chat: 'Ikiganiro cy’Umuryango',
      agreements: 'Amasezerano',
      follow_up: 'Ikurikirana',
      family_budget: 'Ingengo y’Imari',
      professional_help: 'Ubufasha bw’Abahanga',
      resources_calendar: 'Inyigisho n’Ingengabihe',
    },
    navGroups: {
      workflow: 'Inzira y’Ibisubizo',
      familyTools: 'Ubuzima bw’Urugo n’Ubufasha',
    },
    stages: {
      1: {
        short: 'Garagaza',
        title: 'Icyiciro cya 1 · Garagaza ikibazo',
        guide: 'Sobanura mu ibanga ibyabaye, ababigirwaho ingaruka n’uburyo byihutirwa.',
      },
      2: {
        short: 'Sobanukirwa',
        title: 'Icyiciro cya 2 · Sobanukirwa imiterere',
        guide: 'Reba impamvu, amateka y’ikibazo, amarangamutima n’ingaruka nta gushinja umuntu.',
      },
      3: {
        short: 'Tega amatwi',
        title: 'Icyiciro cya 3 · Tega amatwi buri ruhande',
        guide: 'Ha buri wese mu birebwa umwanya wo gutanga igitekerezo cye mu cyubahiro.',
      },
      4: {
        short: 'Ibisubizo',
        title: 'Icyiciro cya 4 · Shaka ibisubizo bishoboka',
        guide: 'Gereranya ibisubizo bifatika, ibiganiro by’umuryango cyangwa inama z’abahanga.',
      },
      5: {
        short: 'Amasezerano',
        title: 'Icyiciro cya 5 · Gira amasezerano y’umuryango',
        guide: 'Andika inshingano, ibikorwa, amatariki ntarengwa n’ibyemezo mwahuriyeho.',
      },
      6: {
        short: 'Shyira mu bikorwa',
        title: 'Icyiciro cya 6 · Shyira mu bikorwa igisubizo',
        guide: 'Tanga imirimo, ugenzure aho bigeze kandi ukoreshe ibyibutsa.',
      },
      7: {
        short: 'Suzuma',
        title: 'Icyiciro cya 7 · Suzuma ibyavuyemo',
        guide: 'Baza niba ikibazo cyarakemutse, cyaroroshye cyangwa gikeneye ubundi bufasha.',
      },
      8: {
        short: 'Kumira',
        title: 'Icyiciro cya 8 · Kumira ibibazo bizaza',
        guide: 'Tegura gahunda yo kunoza itumanaho, imari, uburere n’inshingano mu rugo.',
      },
    },
    categories: {
      financial: 'Ibibazo by’imari n’ubukungu',
      parent_child: 'Amakimbirane y’ababyeyi n’abana',
      relationship: 'Ibibazo mu mibanire n’abashakanye',
      extended_family: 'Ibibazo by’umuryango mugari',
      household: 'Imicungire y’urugo n’imirimo',
      care_wellbeing: 'Kwita ku bana, abageze mu zabukuru n’ubuzima',
    },
    roles: {
      family_admin: {
        label: 'Umuyobozi w’Umuryango',
        summary: 'Acunga urugo, uruhare rwa buri wese, uburenganzira n’umutekano w’amakuru',
      },
      parent_guardian: {
        label: 'Umubyeyi / Umurezi',
        summary: 'Acunga inshingano z’urugo, uburere n’amasezerano y’umuryango',
      },
      adult_member: {
        label: 'Umuntu Mukuru mu Muryango',
        summary: 'Agaragaraza ibibazo, atanga ibitekerezo kandi agira uruhare mu bisubizo',
      },
      young_member: {
        label: 'Uwana / Urubyiruko mu Muryango',
        summary: 'Abasha gusaba ubufasha bukwiye ikigero cye no gutanga igitekerezo mu mutekano',
      },
      counsellor: {
        label: 'Umujyanama w’Umuryango',
        summary: 'Asesengura ibibazo byemejwe n’umuryango akatanga inama z’umwuga',
      },
      mediator: {
        label: 'Umuhuza',
        summary: 'Afasha mu biganiro byo guhuza mu mahoro igihe hari umutekano usesuye',
      },
    },
    urgency: {
      low: 'Ntibyihutirwa cyane',
      medium: 'Byihutirwa mu rugero',
      high: 'Byihutirwa cyane',
      critical: 'Umutekano wihutirwa ako kanya',
    },
    common: {
      save: 'Bika',
      cancel: 'Hagarika',
      add: 'Ongeraho',
      edit: 'Hindura',
      delete: 'Siba',
      resetDemo: 'Subiramo Ingero z’Urugo',
      exportBackup: 'Kuramo Kopi y’Amakuru',
      activeMember: 'Uko ugaragara',
      privacyProtected: 'Mu ibanga kandi ku bwumvikane',
      safetyAlertTitle: 'Ubwirinzi bw’Umutekano Buri Gukora',
      safetyAlertBody:
        'Hagaragaye ibimenyetso by’ihohoterwa, iterabwoba cyangwa akaga. Ibiganiro bihuriweho byahagaritswe kugira ngo harindwe umutekano. Koresha ubufasha bwihutirwa buri hasi.',
      mediationBlocked: 'Ubwiyunge buhuriweho bwahagaritswe ku bw’umutekano',
      emergencyHelpBtn: 'Ubufasha bw’Ibyihutirwa',
      reportNewProblem: 'Tanga Ikibazo Gishya',
      openStageWorkspace: 'Fungura Inzira y’Icyiciro',
      askAiAssistant: 'Baza Umujyanama wa AI',
      viewAllCases: 'Reba Ibibazo Byose',
      noItemsYet: 'Nta makuru arashyirwamo.',
      rwfCurrency: 'RWF',
    },
  },
  fr: {
    appName: 'Family Problem Solver',
    tagline: 'Comprendre le problème. Trouver la solution. Bâtir une famille plus forte.',
    founderCredit: 'Fondé par Nayituriki Emmanuel',
    regionBadge: 'Rwanda d’abord · Expansion mondiale',
    nav: {
      dashboard: 'Tableau de bord',
      my_family: 'Ma Famille',
      report_problem: 'Signaler un Problème',
      ai_assistant: 'Assistant IA',
      family_chat: 'Salon Familial',
      agreements: 'Accords',
      follow_up: 'Suivi',
      family_budget: 'Budget Familial',
      professional_help: 'Aide Professionnelle',
      resources_calendar: 'Ressources & Calendrier',
    },
    navGroups: {
      workflow: 'Parcours de Résolution',
      familyTools: 'Vie Familiale & Soutien',
    },
    stages: {
      1: {
        short: 'Identifier',
        title: 'Étape 1 · Identifier le problème',
        guide: 'Décrivez la situation en privé, identifiez les personnes touchées et l’urgence.',
      },
      2: {
        short: 'Comprendre',
        title: 'Étape 2 · Comprendre la situation',
        guide: 'Explorez les causes, le contexte, les émotions et les conséquences sans accuser.',
      },
      3: {
        short: 'Écouter',
        title: 'Étape 3 · Écouter chaque point de vue',
        guide: 'Donnez à chaque membre concerné la possibilité de s’exprimer avec respect.',
      },
      4: {
        short: 'Solutions',
        title: 'Étape 4 · Trouver des solutions possibles',
        guide: 'Comparez des pistes pratiques, discussions familiales ou conseils d’experts.',
      },
      5: {
        short: 'Accord',
        title: 'Étape 5 · Conclure un accord familial',
        guide: 'Consignez les responsabilités, actions, échéances et engagements mutuels.',
      },
      6: {
        short: 'Appliquer',
        title: 'Étape 6 · Mettre en œuvre la solution',
        guide: 'Attribuez les tâches, suivez les délais et envoyez des rappels bienveillants.',
      },
      7: {
        short: 'Évaluer',
        title: 'Étape 7 · Évaluer les résultats',
        guide: 'Vérifiez si la situation s’est améliorée, reste bloquée ou nécessite un soutien.',
      },
      8: {
        short: 'Prévenir',
        title: 'Étape 8 · Prévenir les futurs problèmes',
        guide: 'Établissez un plan durable pour la communication, les finances et l’éducation.',
      },
    },
    categories: {
      financial: 'Problèmes financiers',
      parent_child: 'Conflits parents-enfants',
      relationship: 'Problèmes relationnels',
      extended_family: 'Famille élargie',
      household: 'Gestion du foyer',
      care_wellbeing: 'Soin et bien-être',
    },
    roles: {
      family_admin: {
        label: 'Administrateur familial',
        summary: 'Gère le groupe familial, les rôles, les accès et la confidentialité',
      },
      parent_guardian: {
        label: 'Parent / Tuteur',
        summary: 'Gère les responsabilités du foyer, l’éducation et les accords',
      },
      adult_member: {
        label: 'Membre adulte',
        summary: 'Signale des difficultés, partage son point de vue et participe aux solutions',
      },
      young_member: {
        label: 'Jeune membre',
        summary: 'Accède à un soutien adapté à son âge et exprime son ressenti en sécurité',
      },
      counsellor: {
        label: 'Conseiller familial',
        summary: 'Accompagne les dossiers partagés avec consentement et expertise clinique',
      },
      mediator: {
        label: 'Médiateur',
        summary: 'Facilite les discussions volontaires lorsque la sécurité est garantie',
      },
    },
    urgency: {
      low: 'Urgence faible',
      medium: 'Urgence modérée',
      high: 'Urgence élevée',
      critical: 'Priorité sécurité immédiate',
    },
    common: {
      save: 'Enregistrer',
      cancel: 'Annuler',
      add: 'Ajouter',
      edit: 'Modifier',
      delete: 'Retirer',
      resetDemo: 'Réinitialiser l’exemple',
      exportBackup: 'Exporter la sauvegarde',
      activeMember: 'Profil actif',
      privacyProtected: 'Confidentiel & sur consentement',
      safetyAlertTitle: 'Protection de Sécurité Activée',
      safetyAlertBody:
        'Des indices de violence, menace, contrainte ou danger immédiat ont été détectés. La médiation conjointe est suspendue pour protéger chacun. Contactez les secours ci-dessous.',
      mediationBlocked: 'Médiation conjointe suspendue par sécurité',
      emergencyHelpBtn: 'Aide d’Urgence',
      reportNewProblem: 'Signaler un Problème',
      openStageWorkspace: 'Ouvrir le Dossier',
      askAiAssistant: 'Consulter l’Assistant IA',
      viewAllCases: 'Voir les Dossiers',
      noItemsYet: 'Aucun élément enregistré.',
      rwfCurrency: 'RWF',
    },
  },
};
