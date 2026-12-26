import type {
  CameraPresetId,
  FacadeId,
  FrameColorId,
  PackageTier,
  ProjectConfig,
  TimeOfDay,
} from '@/types';
import { PROJECTS } from '@/data/projects';

/**
 * Единая точка настройки сайта под конкретного заказчика.
 * Поменяйте название, контакты или цены здесь — они обновятся на всём сайте,
 * в 3D-конфигураторе, PDF-расчёте и форме заявки.
 */
export const COMPANY = {
  name: 'FORMA',
  partnership: 'AXIOM × FORMA',
  fullName: 'AXIOM × FORMA — Interactive Architecture Experience',
  description:
    'Проектируем современные загородные дома, объединяя природу, пространство и технологии.',
  contacts: {
    phone: '+7 (495) 000-00-00',
    phoneHref: 'tel:+74950000000',
    email: 'hello@forma-concept.ru',
    whatsappUrl: 'https://wa.me/74950000000',
    telegramUrl: 'https://t.me/+74950000000',
    city: 'Москва и Московская область',
    workingHours: 'Пн–Пт · 10:00–19:00',
    note: 'Демонстрационные контакты концепции — замените на реальные в src/config/company.ts',
  },
  colors: {
    obsidian: '#141614',
    ivory: '#FFF8EE',
    grey: '#939488',
    champagne: '#FFB629',
    walnut: '#B83C18',
    olive: '#4F8A4C',
    terracotta: '#E85A36',
    cobalt: '#2855D9',
    forest: '#173F35',
    plum: '#9B3668',
  },
  /**
   * Коммерческий контур заявок.
   * В демо-режиме (demoMode: true) персональные данные НЕ уходят в интернет.
   * Чтобы начать принимать реальные заявки: укажите URL вашего серверного вебхука
   * (CRM / интеграционный скрипт на вашем домене) и поставьте demoMode: false.
   */
  commercial: {
    demoMode: true,
    leadWebhookUrl: '',
    analyticsId: '',
  },
  pricing: {
    currency: '₽',
    currencyCode: 'RUB',
    baseConstruction: 7_200_000,
    baseArea: 180,
    baseIncludes: [
      'Архитектурная и конструктивная часть дома MONOLITH 01 площадью 180 м²',
      'Фундамент, железобетонные перекрытия и плоская крыша с парапетами и фонарями',
      'Панорамное остекление в алюминиевых профилях',
      'Фасадная отделка выбранного материала и входная группа',
      'Внутренняя базовая планировка из 4 спален и общественной зоны',
    ],
    facades: [
      {
        id: 'oak' as FacadeId,
        name: 'Натуральный дуб',
        shortName: 'Дуб',
        priceDelta: 0,
        color: '#b88d5e',
        swatch: '#b88d5e',
        roughness: 0.68,
        kind: 'wood',
        description:
          'Тёплая фактура дерева с выраженным природным рисунком. Мягко связывает строгую геометрию объёма с ландшафтом.',
      },
      {
        id: 'walnut' as FacadeId,
        name: 'Тёмный орех',
        shortName: 'Орех',
        priceDelta: 180_000,
        color: '#5a3d2c',
        swatch: '#5a3d2c',
        roughness: 0.62,
        kind: 'wood',
        description:
          'Глубокий шоколадный тон и спокойный глянец масла. Выразительный контраст со светлым бетоном перекрытий.',
      },
      {
        id: 'concrete' as FacadeId,
        name: 'Белый бетон',
        shortName: 'Бетон',
        priceDelta: -240_000,
        color: '#e7e3da',
        swatch: '#e7e3da',
        roughness: 0.92,
        kind: 'concrete',
        description:
          'Монолитная светлая поверхность с тонкой минеральной фактурой. Максимум света и чистая скульптурность объёма.',
      },
      {
        id: 'graphite' as FacadeId,
        name: 'Графит',
        shortName: 'Графит',
        priceDelta: -160_000,
        color: '#3b3e3d',
        swatch: '#3b3e3d',
        roughness: 0.78,
        kind: 'concrete',
        description:
          'Сдержанный глубокий графитовый оттенок, подчёркивающий тонкие линии парапетов и панорамных порталов.',
      },
      {
        id: 'sandstone' as FacadeId,
        name: 'Песочный камень',
        shortName: 'Камень',
        priceDelta: 320_000,
        color: '#d4c2a4',
        swatch: '#d4c2a4',
        roughness: 0.86,
        kind: 'stone',
        description:
          'Тёплая минеральная палитра природного известняка. Крупные плоскости с мягкой солнечной тенью.',
      },
    ],
    frames: [
      {
        id: 'black' as FrameColorId,
        name: 'Чёрный',
        swatch: '#1d1f1e',
        color: '#1c1e1d',
      },
      {
        id: 'white' as FrameColorId,
        name: 'Белый',
        swatch: '#f0eee8',
        color: '#eae8e2',
      },
      {
        id: 'bronze' as FrameColorId,
        name: 'Бронзовый',
        swatch: '#8b6d4f',
        color: '#8a6b4d',
      },
    ],
    options: {
      pool: {
        label: 'Бассейн',
        price: 890_000,
        hint: 'Прямоугольная чаша 10,6 × 3,6 м, каменные бортики и зона шезлонгов',
      },
      terrace: {
        label: 'Терраса',
        price: 450_000,
        hint: 'Деревянный настил, пергола и обеденная группа на открытом воздухе',
      },
      garage: {
        label: 'Гараж',
        price: 750_000,
        hint: 'Пристроенный тёплый гараж на один автомобиль и каменный подъезд',
      },
      landscape: {
        label: 'Ландшафтное оформление',
        shortLabel: 'Ландшафт',
        price: 240_000,
        hint: 'Деревья, декоративные кустарники, камни и садовые дорожки',
      },
      lighting: {
        label: 'Архитектурная подсветка',
        shortLabel: 'Подсветка',
        price: 120_000,
        hint: 'Светодиодные линии, подсветка ступеней, входа и садовые светильники',
      },
      solar: {
        label: 'Солнечная станция',
        shortLabel: 'Солнечная станция',
        price: 1_250_000,
        hint: '8 фотомодулей с рамами на плоской крыше — хорошо видны в ракурсе «Вид сверху»',
      },
      hotTub: {
        label: 'Купель с подогревом',
        shortLabel: 'Купель',
        price: 980_000,
        hint: 'Кедровая купель с металлическими обручами, тёплой водой и паром на садовой палубе',
      },
      turnkey: {
        label: 'Отделка под ключ',
        shortLabel: 'Отделка под ключ',
        price: 2_900_000,
        hint: 'Терракотовый ковёр, изумрудное и синее кресла и каскадная люстра в гостиной — видно через панораму',
      },
    },
  },
  projects: PROJECTS,
} as const;

export const DEFAULT_PROJECT_CONFIG: ProjectConfig = {
  facade: 'oak',
  frameColor: 'black',
  pool: true,
  terrace: true,
  garage: true,
  landscape: true,
  lighting: true,
  solar: false,
  hotTub: false,
  turnkey: false,
};

export const BASE_ONLY_CONFIG: ProjectConfig = {
  facade: 'oak',
  frameColor: 'black',
  pool: false,
  terrace: false,
  garage: false,
  landscape: false,
  lighting: false,
  solar: false,
  hotTub: false,
  turnkey: false,
};

/** Три готовые пакетные комплектации для продаж с более высоким средним чеком. */
export const PACKAGE_TIERS: PackageTier[] = [
  {
    id: 'family',
    name: 'Семейный уют',
    tagline: 'Дом для спокойной жизни с садом и большой тёплой террасой.',
    accentColor: '#37463E',
    softColor: '#EFEDE8',
    highlights: [
      'Терраса с деревянным настилом, перголой и мебелью',
      'Ландшафтный сад с деревьями и кустарниками',
      'Тёплая архитектурная подсветка вечером',
      'Фасад в натуральном дубе — включён в базу',
    ],
    config: {
      facade: 'oak',
      frameColor: 'black',
      pool: false,
      terrace: true,
      garage: true,
      landscape: true,
      lighting: true,
      solar: false,
      hotTub: false,
      turnkey: false,
    },
  },
  {
    id: 'resort',
    name: 'Дом-курорт',
    tagline: 'Бассейн и купель: отпуск на собственном участке круглый год.',
    accentColor: '#94452E',
    softColor: '#F1EBE6',
    recommended: true,
    highlights: [
      'Прямоугольный бассейн 10,6 × 3,6 м с каменными бортиками',
      'Уличная кедровая купель с подогревом и паром',
      'Терраса, пергола, ландшафт и садовый свет',
      'Фасад в благородном тёмном орехе',
    ],
    config: {
      facade: 'walnut',
      frameColor: 'black',
      pool: true,
      terrace: true,
      garage: true,
      landscape: true,
      lighting: true,
      solar: false,
      hotTub: true,
      turnkey: false,
    },
  },
  {
    id: 'signature',
    name: 'Сигнатура под ключ',
    tagline: 'Максимальная комплектация: энергия солнца и дизайнерский интерьер.',
    accentColor: '#3D4B5C',
    softColor: '#ECEEF0',
    highlights: [
      'Дизайнерская чистовая отделка с цветными акцентами и люстрами',
      'Солнечная станция из 8 фотомодулей на крыше',
      'Бассейн, купель, терраса и гараж — всё включено',
      'Песочный камень на фасаде и бронзовые рамы',
    ],
    config: {
      facade: 'sandstone',
      frameColor: 'bronze',
      pool: true,
      terrace: true,
      garage: true,
      landscape: true,
      lighting: true,
      solar: true,
      hotTub: true,
      turnkey: true,
    },
  },
];

export const CAMERA_PRESETS: Array<{
  id: CameraPresetId;
  index: string;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
}> = [
  {
    id: 'facade',
    index: '01',
    label: 'Главный фасад',
    shortLabel: 'Фасад',
    position: [21.5, 11.2, 29.5],
    target: [-1.1, 2.4, 3.2],
  },
  {
    id: 'pool',
    index: '02',
    label: 'Терраса и бассейн',
    shortLabel: 'Бассейн',
    position: [14.5, 5.2, 25.5],
    target: [1.2, 2.2, 7.6],
  },
  {
    id: 'top',
    index: '03',
    label: 'Вид сверху',
    shortLabel: 'Сверху',
    position: [2.5, 42, 22],
    target: [0.5, 0, 4.5],
  },
  {
    id: 'side',
    index: '04',
    label: 'Боковой фасад',
    shortLabel: 'Сбоку',
    position: [32, 9.2, 11],
    target: [1.5, 2.6, 1.0],
  },
];

export const TIME_OF_DAY_PRESETS: Array<{
  id: TimeOfDay;
  label: string;
  sky: string;
  fog: string;
  ground: string;
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  exposure: number;
  windowGlow: number;
  lightGlow: number;
  waterColor: string;
}> = [
  {
    id: 'morning',
    label: 'Утро',
    sky: '#dff2ff',
    fog: '#dff2ff',
    ground: '#e8eef0',
    ambientColor: '#f2f8ff',
    ambientIntensity: 0.9,
    sunColor: '#ffd79a',
    sunIntensity: 2.6,
    sunPosition: [-18, 11, 14],
    hemiSky: '#bfe4ff',
    hemiGround: '#7da05e',
    hemiIntensity: 1.2,
    exposure: 1.08,
    windowGlow: 0.1,
    lightGlow: 0.6,
    waterColor: '#2bbdd1',
  },
  {
    id: 'day',
    label: 'День',
    sky: '#dfe6ec',
    fog: '#e5e8ea',
    ground: '#e8f1f6',
    ambientColor: '#ffffff',
    ambientIntensity: 1.15,
    sunColor: '#fff4dc',
    sunIntensity: 3.3,
    sunPosition: [16, 28, 18],
    hemiSky: '#b5e2ff',
    hemiGround: '#76a255',
    hemiIntensity: 1.35,
    exposure: 1.1,
    windowGlow: 0,
    lightGlow: 0.55,
    waterColor: '#19c3d6',
  },
  {
    id: 'sunset',
    label: 'Закат',
    sky: '#d9b59c',
    fog: '#dfc2ae',
    ground: '#b87962',
    ambientColor: '#ffb58c',
    ambientIntensity: 0.7,
    sunColor: '#ff6b26',
    sunIntensity: 3.8,
    sunPosition: [-26, 7.5, 10],
    hemiSky: '#ff9978',
    hemiGround: '#5c3d35',
    hemiIntensity: 0.9,
    exposure: 1.08,
    windowGlow: 1.2,
    lightGlow: 2.8,
    waterColor: '#4f8f9f',
  },
  {
    id: 'night',
    label: 'Ночь',
    sky: '#132448',
    fog: '#162b52',
    ground: '#171d21',
    ambientColor: '#8aa2c7',
    ambientIntensity: 0.52,
    sunColor: '#a8c2ee',
    sunIntensity: 1.35,
    sunPosition: [18, 24, 22],
    hemiSky: '#5c77a3',
    hemiGround: '#2b3035',
    hemiIntensity: 1.05,
    exposure: 1.12,
    windowGlow: 1.35,
    lightGlow: 4.2,
    waterColor: '#26586b',
  },
];

export const STORAGE_KEY = 'axiom-forma:project-config:v1';
