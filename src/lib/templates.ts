import type { Dict } from '../i18n/translations';

export type TemplateId = 'formal' | 'cancellation' | 'request' | 'personal' | 'admin';

export interface TemplateDef {
  id: TemplateId;
  tint: string;
  tintSoft: string;
  subjectKey: string;
}

export const TEMPLATES: TemplateDef[] = [
  { id: 'formal', tint: '#A9C9EE', tintSoft: '#E4EEFB', subjectKey: 'subjectFormal' },
  { id: 'cancellation', tint: '#BCE3CE', tintSoft: '#E6F6EC', subjectKey: 'subjectCancellation' },
  { id: 'request', tint: '#D8D2F2', tintSoft: '#EFECFB', subjectKey: 'subjectRequest' },
  { id: 'personal', tint: '#F6D9C7', tintSoft: '#FBEFE6', subjectKey: '' },
  { id: 'admin', tint: '#A9C9EE', tintSoft: '#E4EEFB', subjectKey: '' },
];

export function templateName(id: TemplateId, dict: Dict): string {
  switch (id) {
    case 'formal':
      return dict.create.templateFormal;
    case 'cancellation':
      return dict.create.templateCancellation;
    case 'request':
      return dict.create.templateRequest;
    case 'personal':
      return dict.create.templatePersonal;
    case 'admin':
      return dict.create.templateAdmin;
  }
}

export function templateSubject(id: TemplateId, dict: Dict): string {
  const def = TEMPLATES.find((t) => t.id === id);
  if (!def || !def.subjectKey) return '';
  const value = (dict.create as unknown as Record<string, string>)[def.subjectKey];
  return value ?? '';
}
