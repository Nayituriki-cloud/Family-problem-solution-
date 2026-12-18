import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

const SAFETY_PATTERNS = [
  /\b(hit|beating|beat me|punch|slap|choke|strangle|kick|hurt me|physical abuse|domestic violence|ihohoterwa)\b/i,
  /\b(child abuse|molest|sexual abuse|rape|incest|touching inappropriately|gusambanya|gufata ku ngufu)\b/i,
  /\b(kill|murder|weapon|knife|gun|machete|threaten|suicide|self-harm|kwiyahura|kugirira nabi)\b/i,
  /\b(locked in|trapped|forced|coercion|fear for my life|immediate danger|ubuzima buri mu kaga)\b/i,
  /\b(violence conjugale|abus sexuel|maltraitance|menace de mort|danger immédiat|frapper)\b/i,
];

function detectUrgentSafetyKeywords(text: string): boolean {
  return SAFETY_PATTERNS.some((pattern) => pattern.test(text));
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'family-problem-solver' });
  });

  app.post('/api/ai/guide', async (req: Request, res: Response) => {
    try {
      const {
        language = 'en',
        mode = 'stage_guidance',
        problemTitle = '',
        problemCategory = '',
        problemDescription = '',
        stageNumber = 1,
        perspectives = [],
        userMessage = '',
        history = [],
      } = req.body ?? {};

      const combinedText = [
        problemTitle,
        problemDescription,
        userMessage,
        ...(Array.isArray(perspectives)
          ? perspectives.map((p: { statement?: string }) => p?.statement ?? '')
          : []),
      ].join('\n');

      const keywordRisk = detectUrgentSafetyKeywords(combinedText);

      const ai = getGeminiClient();
      if (!ai) {
        if (keywordRisk) {
          res.json({
            safetyFlag: 'urgent_safety_risk',
            safetyReason:
              'Potential physical safety, abuse, coercion, or immediate danger indicators were detected.',
            blockJointMediation: true,
            problemType: problemCategory || 'safety_protection',
            urgency: 'critical',
            summary:
              language === 'rw'
                ? 'Umutekano wanyu ni wo uza imbere. Ntabwo twemeza ibiganiro byo guhuza mu gihe hari ikibazo cyo guhohoterwa cyangwa akaga.'
                : language === 'fr'
                  ? 'Votre sécurité est la priorité absolue. La médiation conjointe est suspendue lorsqu’un risque de violence ou de danger est détecté.'
                  : 'Your immediate safety comes first. Joint family mediation is paused whenever signs of violence, abuse, threats, or coercion appear.',
            clarifyingQuestions: [],
            practicalSuggestions: [],
            discussionAgenda: [],
            draftAgreement: null,
            recommendedProfessional: 'Emergency Services & Isange One Stop Centre / GBV & Child Protection Specialist',
            reply:
              language === 'rw'
                ? 'Niba wowe cyangwa undi muntu mu muryango muri mu kaga ako kanya, hamagara Polisi y’u Rwanda kuri 112 cyangwa Isange One Stop Centre / RIB kuri 3512 (cyangwa 116 ku bana).'
                : language === 'fr'
                  ? 'Si vous ou un proche êtes en danger immédiat, contactez la Police (112 au Rwanda), la ligne d’urgence VBG/Isange (3512) ou la ligne enfance (116) dès maintenant.'
                  : 'If you or anyone in your home is in immediate danger, please contact emergency services right away (Rwanda Police 112, Isange One Stop Centre / GBV helpline 3512, Child Helpline 116, or your local emergency number).',
          });
          return;
        }
        res.status(503).json({
          error:
            'AI Family Assistant is waiting for GEMINI_API_KEY in Settings > Secrets. You can continue using all 8 stages, private perspectives, agreements, and safety tools manually.',
        });
        return;
      }

      const langLabel =
        language === 'rw'
          ? 'Kinyarwanda (clear, respectful everyday Kinyarwanda)'
          : language === 'fr'
            ? 'French (clear, respectful French)'
            : 'English (clear, warm, accessible English)';

      const systemInstruction = `You are the AI Family Assistant for "Family Problem Solver" (tagline: "Understand the Problem. Find the Solution. Build a Stronger Family.", founded by Nayituriki Emmanuel, starting in Rwanda and serving families globally).

CORE RULES:
1. Respond entirely in ${langLabel}.
2. Follow the 8-stage problem-solving philosophy: identify clearly, ask gentle clarifying questions before jumping to solutions, honor every perspective without blame, propose practical balanced steps, draft clear agreements, and promote long-term prevention.
3. NEVER diagnose mental-health or medical conditions. NEVER declare someone guilty or take sides. NEVER claim to replace professional counselling, legal advice, or emergency services.
4. CRITICAL SAFETY PROTOCOL: Carefully screen all text for domestic violence, physical harm, child abuse/neglect, sexual abuse, threats, intimidation, severe coercion, or self-harm/immediate danger.
   - If ANY such indicator is present (even subtle), you MUST set "safetyFlag": "urgent_safety_risk", "blockJointMediation": true, "urgency": "critical", leave "discussionAgenda" empty, set "draftAgreement" to null, and prioritize confidential safety planning, Rwanda emergency referrals (112 Police, 3512 Isange One Stop Centre / RIB GBV, 116 Child Helpline), and international emergency guidance. NEVER suggest joint family meetings or mediation when someone could be at risk.
5. Keep suggestions grounded in real household life (finances, parenting, extended family harmony, chores, caregiving, respectful communication).`;

      const contextPayload = JSON.stringify({
        mode,
        stageNumber,
        problemTitle,
        problemCategory,
        problemDescription,
        perspectives,
        history: Array.isArray(history) ? history.slice(-6) : [],
        userMessage,
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Analyze this family support context and return structured guidance:\n${contextPayload}`,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              safetyFlag: {
                type: 'string',
                enum: ['safe', 'caution', 'urgent_safety_risk'],
              },
              safetyReason: { type: 'string' },
              blockJointMediation: { type: 'boolean' },
              problemType: { type: 'string' },
              urgency: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
              summary: { type: 'string' },
              reply: { type: 'string' },
              clarifyingQuestions: {
                type: 'array',
                items: { type: 'string' },
              },
              practicalSuggestions: {
                type: 'array',
                items: { type: 'string' },
              },
              discussionAgenda: {
                type: 'array',
                items: { type: 'string' },
              },
              draftAgreement: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  sharedGoal: { type: 'string' },
                  commitments: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        assigneeRole: { type: 'string' },
                        action: { type: 'string' },
                        deadlineDays: { type: 'integer' },
                      },
                      required: ['assigneeRole', 'action', 'deadlineDays'],
                    },
                  },
                },
              },
              recommendedProfessional: { type: 'string' },
            },
            required: [
              'safetyFlag',
              'safetyReason',
              'blockJointMediation',
              'problemType',
              'urgency',
              'summary',
              'reply',
              'clarifyingQuestions',
              'practicalSuggestions',
              'discussionAgenda',
              'recommendedProfessional',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'AI service returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawText);

      // Enforce deterministic safety floor: never downgrade a keyword-detected risk
      if (keywordRisk) {
        parsed.safetyFlag = 'urgent_safety_risk';
        parsed.blockJointMediation = true;
        parsed.urgency = 'critical';
        parsed.discussionAgenda = [];
        parsed.draftAgreement = null;
      }

      res.json(parsed);
    } catch (error: unknown) {
      console.error('AI guide error:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to reach AI Family Assistant.';
      res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Family Problem Solver running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
