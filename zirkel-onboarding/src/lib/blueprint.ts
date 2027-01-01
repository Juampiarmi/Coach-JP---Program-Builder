import { BRAND, CONSULTANT_WHATSAPP } from '@/config';
import {
  MODULES,
  PENDING_QUESTIONS,
  ROLES,
  TABLES,
  TECH_NOTES,
  URGENCY_NOTES,
  type AnswerReader,
  type ModuleRule,
  type Note,
  type TableDef,
  type TableName,
} from '@/data/blueprintRules';
import { STEPS, type Answers } from '@/data/onboardingConfig';
import { EMPTY_TEXT, getRubro, getSections, getStepFields, type SummaryItem } from '@/lib/answers';

function createReader(answers: Answers): AnswerReader {
  // Las secciones solo traen el rubro activo: respuestas de otro rubro no activan módulos.
  const active = new Map(getSections(answers).flatMap((s) => s.items.map((i) => [i.id, i.value] as const)));
  return {
    has: (fieldId, optionId) => {
      const value = active.get(fieldId);
      return Array.isArray(value) ? value.includes(optionId) : value === optionId;
    },
    yes: (fieldId) => active.get(fieldId) === true,
    filled: (fieldId) => !!active.get(fieldId),
  };
}

export interface RecommendedTable {
  name: TableName;
  purpose: string;
  columns: string[];
  isView: boolean;
}

export function getActiveModules(answers: Answers): ModuleRule[] {
  const reader = createReader(answers);
  return MODULES.filter((m) => !m.when || m.when(reader));
}

export function getRecommendedTables(modules: ModuleRule[]): RecommendedTable[] {
  const active = new Set<string>(modules.flatMap((m) => m.tables));
  return (Object.keys(TABLES) as TableName[])
    .filter((name) => active.has(name))
    .map((name) => {
      const table: TableDef = TABLES[name];
      const columns = table.columns.filter((column) => {
        const target = column.split('-> ')[1];
        return !target || active.has(target);
      });
      return { name, purpose: table.purpose, columns, isView: table.kind === 'vista' };
    });
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function itemToMarkdown(item: SummaryItem): string {
  if (!item.long || item.text === EMPTY_TEXT) return `- **${item.label}:** ${oneLine(item.text)}`;
  const quote = item.text.split(/\r?\n/).map((line) => `  > ${line}`.trimEnd()).join('\n');
  return `- **${item.label}:**\n\n${quote}\n`;
}

const itemsToMarkdown = (items: SummaryItem[]) => items.map(itemToMarkdown).join('\n').trimEnd();

const notesToMarkdown = (notes: Note[], reader: AnswerReader) =>
  notes.filter((n) => !n.when || n.when(reader)).map((n) => `- ${n.text}`).join('\n');

/** Solo nombra módulos recomendados; si a un rol no le queda ninguno, se marca para definir. */
function rolesToMarkdown(answers: Answers, modules: ModuleRule[], reader: AnswerReader): string {
  const roles = [STEPS.flatMap((s) => getStepFields(s, answers)).find((f) => f.id === 'roles')]
    .flatMap((f) => (f && 'options' in f ? f.options : []))
    .filter((o) => reader.has('roles', o.id));
  const names = (ids: string[] = []) => modules.filter((m) => ids.includes(m.id)).map((m) => m.name).join(', ');
  return roles
    .map((option) => {
      const rule = ROLES.find((r) => r.id === option.id);
      const edits = names(rule?.edits);
      const reads = names(rule?.reads);
      const scope = rule?.scope ?? [edits && `Opera: ${edits}.`, reads && `Solo consulta: ${reads}.`].filter(Boolean).join(' ');
      return `- **${option.label}** (\`${option.id}\`): ${scope || 'Permisos a definir.'}`;
    })
    .join('\n');
}

export function buildMarkdown(answers: Answers, completedAt: string): string {
  const sections = getSections(answers);
  const modules = getActiveModules(answers);
  const tables = getRecommendedTables(modules);
  const reader = createReader(answers);
  const text = (id: string) => oneLine(sections.flatMap((s) => s.items).find((i) => i.id === id)?.text ?? EMPTY_TEXT);

  const blocks = [
    `# Blueprint Técnico ${BRAND.name}: ${text('negocio_nombre')}`,
    `> ${BRAND.slogan}\n> Rubro: ${getRubro(answers)?.label ?? EMPTY_TEXT} | Urgencia: ${text('urgencia')} | Fecha: ${formatDate(completedAt)}`,
    '## 1. Prioridad del cliente',
    itemsToMarkdown(sections.filter((s) => s.id === 'prioridades').flatMap((s) => s.items)),
    `**Enfoque sugerido**\n\n${notesToMarkdown(URGENCY_NOTES, reader)}`,
    '## 2. A definir antes de presupuestar',
    notesToMarkdown(PENDING_QUESTIONS, reader).replace(/^- /gm, '- [ ] '),
    '## 3. Relevamiento',
    ...sections.filter((s) => s.id !== 'prioridades').map((s) => `### ${s.title}\n\n${itemsToMarkdown(s.items)}`),
    '## 4. Módulos del sistema',
    modules.map((m) => `- [x] **${m.name}:** ${m.detail}`).join('\n'),
    '## 5. Roles y permisos',
    rolesToMarkdown(answers, modules, reader),
    '## 6. Tablas base para Supabase',
    ...tables.map(
      (t) => `### \`${t.name}\`${t.isView ? ' (vista)' : ''}\n\n${t.purpose}.\n\n${t.columns.map((c) => `- \`${c}\``).join('\n')}`,
    ),
    '## 7. Recomendaciones técnicas',
    notesToMarkdown(TECH_NOTES, reader),
    '## 8. Instrucciones de desarrollo',
    [
      '1. Tomá este documento como especificación inicial. Si quedan preguntas sin responder en la sección 2, plantealas antes de programar.',
      '2. Proponé una primera entrega que resuelva el dolor principal de la sección 1.',
      '3. Escribí las migraciones SQL de las tablas de la sección 6, con claves foráneas, índices y las políticas RLS que surgen de la sección 5.',
      '4. Desarrollá los módulos de a uno, empezando por usuarios y permisos, y verificá cada uno antes de seguir.',
    ].join('\n'),
  ];
  return `${blocks.join('\n\n')}\n`;
}

export function buildJson(answers: Answers, completedAt: string): string {
  const respuestas = Object.fromEntries(
    getSections(answers).map((s) => [s.id, Object.fromEntries(s.items.map((i) => [i.id, i.value]))]),
  );
  return JSON.stringify({ version: 2, generado_el: completedAt, respuestas }, null, 2);
}

export function buildWhatsAppUrl(answers: Answers): string {
  const sections = getSections(answers).map(
    (s) => `*${s.title}*\n${s.items.filter((i) => i.text !== EMPTY_TEXT).map((i) => `- ${i.label}: ${oneLine(i.text)}`).join('\n')}`,
  );
  const modules = `*Módulos sugeridos*\n${getActiveModules(answers).map((m) => `- ${m.name}`).join('\n')}`;
  const message = [`Hola ${BRAND.name}, completé el diagnóstico de mi negocio.`, ...sections, modules].join('\n\n');
  // toWellFormed: un emoji cortado por maxLength haría fallar encodeURIComponent.
  return `https://wa.me/${CONSULTANT_WHATSAPP.replace(/\D/g, '')}?text=${encodeURIComponent(message.toWellFormed())}`;
}

export function getFileName(answers: Answers): string {
  const slug = String(answers.negocio_nombre ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `seven-tangos-onboarding-${slug || 'negocio'}.json`;
}
