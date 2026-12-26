import monolithDay from '@/assets/renders/monolith-day.webp';
import monolithEvening from '@/assets/renders/monolith-evening.webp';
import nordDay from '@/assets/renders/nord-day.webp';
import nordEvening from '@/assets/renders/nord-evening.webp';
import vistaDay from '@/assets/renders/vista-day.webp';
import vistaEvening from '@/assets/renders/vista-evening.webp';
import auraDay from '@/assets/renders/aura-day.webp';
import auraEvening from '@/assets/renders/aura-evening.webp';

export interface ProjectRenderPair {
  day: string;
  evening: string;
  dayCaption: string;
  eveningCaption: string;
}

/**
 * Авторские архитектурные визуализации четырёх проектов.
 * Подписаны честно как визуализации проекта — не выдаются за фотографии реализованных объектов.
 */
export const PROJECT_RENDERS: Record<string, ProjectRenderPair> = {
  'monolith-01': {
    day: monolithDay,
    evening: monolithEvening,
    dayCaption: 'MONOLITH 01 · Вид днём (визуализация)',
    eveningCaption: 'MONOLITH 01 · Вечерняя подсветка (визуализация)',
  },
  'nord-02': {
    day: nordDay,
    evening: nordEvening,
    dayCaption: 'NORD 02 · Вид днём (визуализация)',
    eveningCaption: 'NORD 02 · Витраж вечером (визуализация)',
  },
  'vista-03': {
    day: vistaDay,
    evening: vistaEvening,
    dayCaption: 'VISTA 03 · Террасы днём (визуализация)',
    eveningCaption: 'VISTA 03 · Вечер на террасах (визуализация)',
  },
  'aura-04': {
    day: auraDay,
    evening: auraEvening,
    dayCaption: 'AURA 04 · Внутренний двор (визуализация)',
    eveningCaption: 'AURA 04 · Двор вечером (визуализация)',
  },
};

export function getRender(projectId: string): ProjectRenderPair {
  return PROJECT_RENDERS[projectId] ?? PROJECT_RENDERS['monolith-01'];
}
