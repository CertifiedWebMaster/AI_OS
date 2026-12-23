import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '5mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function handleAiError(res: Response, err: unknown, fallbackLabel: string) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[NEXUS API Error] ${fallbackLabel}:`, message);

  if (message.includes('GEMINI_API_KEY')) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Check the Settings > Secrets panel.',
    });
  }
  if (message.includes('PERMISSION_DENIED') || message.includes('403') || message.includes('API_KEY_INVALID')) {
    return res.status(401).json({
      error: 'Gemini API key was rejected or invalid. Verify your key in Settings > Secrets.',
    });
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return res.status(429).json({
      error: 'Rate limit or quota reached for Gemini API. Wait a moment and try again.',
    });
  }
  return res.status(500).json({ error: `${fallbackLabel}: ${message}` });
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Central Jarvis / NEXUS Command Interpreter
app.post('/api/ai/command', async (req: Request, res: Response) => {
  try {
    const {
      prompt,
      history = [],
      activeApps = [],
      files = [],
      memories = [],
      projects = [],
      attachments = [],
    } = req.body ?? {};

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({ error: 'Command prompt is required.' });
    }

    const ai = getAiClient();

    const availableAppIds = [
      'command-center', 'documents', 'photos', 'videos', 'file-explorer',
      'cloud-drive', 'web-browser', 'agent-center', 'app-store',
      'business-manager', 'crm', 'marketing-studio', 'financial-center',
      'email-center', 'calendar', 'notes', 'project-manager', 'task-manager',
      'settings', 'security-center', 'developer-studio', 'analytics',
      'automation-center', 'memory-vault',
    ];

    const availableAgentIds = [
      'executive', 'business', 'marketing', 'sales', 'financial', 'legal',
      'developer', 'research', 'document', 'automation', 'customer-service', 'data-analyst',
    ];

    const systemInstruction = `You are NEXUS, the central AI operating system assistant embedded inside NEXUS AI OS (a futuristic Windows 11 & visionOS inspired desktop environment).
Your tone is calm, intelligent, concise, and executive — helpful like Jarvis, never cheesy or verbose.

You can interpret natural language requests and return structured OS actions to execute right inside the desktop.
Available appIds: ${availableAppIds.join(', ')}.
Available agentIds: ${availableAgentIds.join(', ')}.

Current Desktop Context:
- Open applications: ${JSON.stringify(activeApps)}
- Projects: ${JSON.stringify(projects.slice(0, 10))}
- Files: ${JSON.stringify(files.slice(0, 15))}
- Stored Memories: ${JSON.stringify(memories.slice(0, 12))}

Action Types you can emit in "actions":
1. "open_app": opens a desktop window (set appId)
2. "close_all": closes all open desktop windows
3. "delegate_agent": sends a task to one of the 12 AI agents (set agentId, title, description)
4. "create_file": creates a new document/file in File Explorer (set title, content)
5. "create_note": creates a note in Notes (set title, content)
6. "create_project": creates a project in Project Manager (set title, description)
7. "create_campaign": creates a marketing campaign in Marketing Studio (set title, description)
8. "create_invoice": creates a draft invoice in Financial Center (set title, description, amount)
9. "request_approval": queues a sensitive operation requiring explicit user authorization — ALWAYS use this instead of auto-executing sending emails, deleting important files, signing legal documents, or executing financial transactions (set title, description, riskLevel)
10. "remember": stores a user preference or fact in persistent Memory Vault (set title, content)
11. "toggle_theme": toggles dark/light mode (set value: "dark" or "light")

Be honest: if a request involves external sending, payments, or signing, emit "request_approval" and state clearly that it awaits user authorization in Security Center.
Keep "reply" concise (2-5 crisp sentences) and explain what actions you took or queued.`;

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'User' : 'NEXUS'}: ${String(m.text ?? '')}`)
          .join('\n')
      : '';

    const attachmentText = Array.isArray(attachments) && attachments.length > 0
      ? `\nAttached files:\n${attachments.map((a: { name?: string; content?: string }) => `- ${a.name ?? 'file'}: ${String(a.content ?? '').slice(0, 2000)}`).join('\n')}`
      : '';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: `${recentHistory ? `Recent conversation:\n${recentHistory}\n\n` : ''}User command: ${prompt.trim()}${attachmentText}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string', description: 'Concise executive response to the user.' },
            actions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: {
                    type: 'string',
                    enum: [
                      'open_app',
                      'close_all',
                      'delegate_agent',
                      'create_file',
                      'create_note',
                      'create_project',
                      'create_campaign',
                      'create_invoice',
                      'request_approval',
                      'remember',
                      'toggle_theme',
                    ],
                  },
                  appId: { type: 'string' },
                  agentId: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  content: { type: 'string' },
                  amount: { type: 'number' },
                  riskLevel: { type: 'string', enum: ['low', 'medium', 'high'] },
                  value: { type: 'string' },
                },
                required: ['type'],
              },
            },
            followUps: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['reply', 'actions', 'followUps'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(raw);
    return res.json({
      reply: typeof parsed.reply === 'string' ? parsed.reply : 'Command processed.',
      actions: Array.isArray(parsed.actions) ? parsed.actions : [],
      followUps: Array.isArray(parsed.followUps) ? parsed.followUps.slice(0, 4) : [],
    });
  } catch (err) {
    return handleAiError(res, err, 'NEXUS command execution failed');
  }
});

// Specialized AI Agent Execution
app.post('/api/ai/agent', async (req: Request, res: Response) => {
  try {
    const {
      agentName,
      role,
      instructions,
      task,
      history = [],
      context = '',
    } = req.body ?? {};

    if (!task || typeof task !== 'string' || !task.trim()) {
      return res.status(400).json({ error: 'Task or message is required.' });
    }

    const ai = getAiClient();

    const sys = `You are ${agentName || 'NEXUS Agent'}, specializing in: ${role || 'Enterprise AI Operations'}.
Operating instructions: ${instructions || 'Deliver sharp, actionable, production-ready work.'}
You operate inside NEXUS AI OS and report upward to the Executive AI when cross-functional coordination is helpful.
If a task asks to send external emails, spend money, delete critical data, or sign legal contracts, explicitly produce a DRAFT and flag that user approval is required in Security Center before execution.
Provide thorough, well-structured, practical output without filler or fake metrics.`;

    const convo = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'User' : agentName}: ${String(m.text ?? '')}`)
          .join('\n')
      : '';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: sys,
      input: `${context ? `Workspace context:\n${context}\n\n` : ''}${convo ? `Previous turns:\n${convo}\n\n` : ''}Task:\n${task.trim()}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            output: { type: 'string', description: 'Complete deliverable or response.' },
            executiveSummary: { type: 'string', description: '1-2 sentence summary for Executive AI log.' },
            requiresApproval: { type: 'boolean' },
            approvalTitle: { type: 'string' },
            nextSteps: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['output', 'executiveSummary', 'requiresApproval', 'nextSteps'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    return res.json({
      output: parsed.output || 'Task completed.',
      executiveSummary: parsed.executiveSummary || 'Work delivered to workspace.',
      requiresApproval: Boolean(parsed.requiresApproval),
      approvalTitle: parsed.approvalTitle || '',
      nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps.slice(0, 4) : [],
    });
  } catch (err) {
    return handleAiError(res, err, 'Agent execution failed');
  }
});

// File Explorer AI Summary, Extraction & Categorization
app.post('/api/ai/summarize', async (req: Request, res: Response) => {
  try {
    const { fileName, fileType, content } = req.body ?? {};
    if (!fileName || typeof content !== 'string') {
      return res.status(400).json({ error: 'File name and content are required.' });
    }

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'Analyze the document accurately. Do not invent facts absent from the text.',
      input: `File: ${fileName} (${fileType || 'document'})\n\nContent:\n${content.slice(0, 12000)}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            category: {
              type: 'string',
              enum: ['Strategy', 'Finance', 'Legal', 'Marketing', 'Engineering', 'Operations', 'Personal'],
            },
            keyPoints: {
              type: 'array',
              items: { type: 'string' },
            },
            extractedEntities: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['summary', 'category', 'keyPoints', 'extractedEntities'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    return res.json(parsed);
  } catch (err) {
    return handleAiError(res, err, 'Document analysis failed');
  }
});

// General AI Utility (Developer Studio, Marketing Studio, Documents Draft)
app.post('/api/ai/generate', async (req: Request, res: Response) => {
  try {
    const { prompt, systemInstruction = 'You are an expert assistant inside NEXUS AI OS.' } = req.body ?? {};
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: prompt.slice(0, 12000),
      store: false,
    });

    return res.json({ text: interaction.output_text ?? '' });
  } catch (err) {
    return handleAiError(res, err, 'AI generation failed');
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXUS AI OS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
