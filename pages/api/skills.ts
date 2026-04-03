import { ChatBody } from '@/types/chat';
import { DEFAULT_SYSTEM_PROMPT } from '@/utils/app/const';
import { OpenAIError, OpenAIStream } from '@/utils/server';

export const config = {
  runtime: 'edge',
};

type SkillDefinition = {
  id: string;
  title: string;
  instructions: string;
};

const SKILLS: SkillDefinition[] = [
  {
    id: 'strategy',
    title: 'Estrategia',
    instructions:
      'Analiza objetivos, propone planes por fases, riesgos y métricas de éxito.',
  },
  {
    id: 'builder',
    title: 'Constructor',
    instructions:
      'Propón implementaciones técnicas concretas con pasos accionables, snippets y validaciones.',
  },
  {
    id: 'optimizer',
    title: 'Optimizador',
    instructions:
      'Prioriza rendimiento, costo y simplicidad. Entrega trade-offs y mejoras incrementalmente.',
  },
  {
    id: 'support',
    title: 'Soporte',
    instructions:
      'Responde con empatía, pasos claros y checklist de resolución de problemas.',
  },
];

const detectSkill = (content: string) => {
  const normalized = content.toLowerCase();
  const explicitSkill = normalized.match(/(?:\/skill|#skill:)\s*([a-z-]+)/);

  if (explicitSkill?.[1]) {
    return SKILLS.find((skill) => skill.id === explicitSkill[1]);
  }

  if (/(optimiza|performance|latencia|rendimiento|costo)/.test(normalized)) {
    return SKILLS.find((skill) => skill.id === 'optimizer');
  }

  if (/(arquitectura|plan|roadmap|estrategia)/.test(normalized)) {
    return SKILLS.find((skill) => skill.id === 'strategy');
  }

  if (/(error|bug|no funciona|ayuda)/.test(normalized)) {
    return SKILLS.find((skill) => skill.id === 'support');
  }

  return SKILLS.find((skill) => skill.id === 'builder');
};

const buildSystemPrompt = (basePrompt: string, skill: SkillDefinition) => `${basePrompt}

Actúa como un asistente con sistema de skills tipo OpenClaw.
Skill activo: ${skill.title} (${skill.id}).
Instrucciones del skill: ${skill.instructions}

Reglas:
1) Responde en el mismo idioma del usuario.
2) Da una respuesta práctica y específica.
3) Si faltan datos, pregunta al final en máximo 2 preguntas cortas.`;

const handler = async (req: Request): Promise<Response> => {
  try {
    const { model, messages, key, prompt } = (await req.json()) as ChatBody;

    const latestMessage = messages[messages.length - 1]?.content || '';
    const selectedSkill = detectSkill(latestMessage) || SKILLS[1];

    const promptToSend = buildSystemPrompt(
      prompt || DEFAULT_SYSTEM_PROMPT,
      selectedSkill,
    );

    const stream = await OpenAIStream(model, promptToSend, key, messages);

    return new Response(stream);
  } catch (error) {
    console.error(error);
    if (error instanceof OpenAIError) {
      return new Response('Error', { status: 500, statusText: error.message });
    }

    return new Response('Error', { status: 500 });
  }
};

export default handler;
