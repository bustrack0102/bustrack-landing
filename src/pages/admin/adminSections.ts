import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Banknote,
  Building2,
  Bus,
  Clock,
  Cpu,
  Flag,
  LayoutDashboard,
  MapPin,
  Route,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  Users,
} from 'lucide-react';

export type AdminMenuGroup =
  | 'Operación'
  | 'Catálogo'
  | 'Accesos'
  | 'Inteligencia'
  | 'Sistema';

export interface AdminStat {
  label: string;
  value: string;
  hint?: string;
}

export interface AdminCard {
  title: string;
  description: string;
  meta?: string;
}

export interface AdminSetting {
  label: string;
  description: string;
  value: string;
}

export type AdminSectionKind = 'dashboard' | 'table' | 'cards' | 'settings';

export interface AdminSection {
  key: string;
  path: string;
  label: string;
  icon: LucideIcon;
  menuGroup: AdminMenuGroup;
  description: string;
  kind: AdminSectionKind;
  stats?: AdminStat[];
  columns?: string[];
  rows?: string[][];
  cards?: AdminCard[];
  settings?: AdminSetting[];
  notice?: string;
}

export const ADMIN_MENU_GROUPS: AdminMenuGroup[] = [
  'Operación',
  'Catálogo',
  'Accesos',
  'Inteligencia',
  'Sistema',
];

export const DEMO_NOTICE =
  'Contenido de ejemplo con datos ficticios. No representa información real ni ejecuta operaciones contra la API.';

export const adminSections: AdminSection[] = [
  {
    key: 'dashboard',
    path: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    menuGroup: 'Operación',
    description: 'Resumen general de la operación, catálogo y estado del panel administrativo.',
    kind: 'dashboard',
    stats: [
      { label: 'Empresas activas', value: '3', hint: 'Dato ficticio' },
      { label: 'Rutas publicadas', value: '24', hint: 'Dato ficticio' },
      { label: 'Paradas registradas', value: '96', hint: 'Dato ficticio' },
      { label: 'Usuarios activos', value: '12', hint: 'Dato ficticio' },
    ],
  },
  {
    key: 'empresas',
    path: 'empresas',
    label: 'Empresas',
    icon: Building2,
    menuGroup: 'Operación',
    description: 'Administración del catálogo de empresas transportistas (estructura visual de ejemplo).',
    kind: 'table',
    stats: [
      { label: 'Empresas totales', value: '3', hint: 'Dato ficticio' },
      { label: 'Activas', value: '2', hint: 'Dato ficticio' },
      { label: 'En revisión', value: '1', hint: 'Dato ficticio' },
    ],
    columns: ['Empresa', 'Operadores', 'Rutas', 'Estado'],
    rows: [
      ['Transportes Demo Norte', '8', '12', 'Activa'],
      ['Corredores Demo del Valle', '5', '7', 'Activa'],
      ['Líneas Demo Metropolitanas', '3', '4', 'En revisión'],
    ],
  },
  {
    key: 'medios-transporte',
    path: 'medios-transporte',
    label: 'Medios de transporte',
    icon: Bus,
    menuGroup: 'Operación',
    description: 'Tipos de vehículos y medios considerados en el catálogo (datos de ejemplo).',
    kind: 'table',
    stats: [
      { label: 'Medios registrados', value: '3', hint: 'Dato ficticio' },
      { label: 'Activos', value: '2', hint: 'Dato ficticio' },
      { label: 'En mantenimiento', value: '1', hint: 'Dato ficticio' },
    ],
    columns: ['Medio', 'Capacidad', 'Rutas asignadas', 'Estado'],
    rows: [
      ['Autobús urbano (demo)', '40', '18', 'Activo'],
      ['Van ejecutiva (demo)', '14', '6', 'Activo'],
      ['Combi regional (demo)', '18', '9', 'Mantenimiento'],
    ],
  },
  {
    key: 'rutas',
    path: 'rutas',
    label: 'Rutas',
    icon: Route,
    menuGroup: 'Catálogo',
    description: 'Trayectos autorizados y su estado editorial dentro del catálogo (datos de ejemplo).',
    kind: 'table',
    stats: [
      { label: 'Rutas totales', value: '24', hint: 'Dato ficticio' },
      { label: 'Publicadas', value: '18', hint: 'Dato ficticio' },
      { label: 'Borradores', value: '6', hint: 'Dato ficticio' },
    ],
    columns: ['Ruta', 'Origen', 'Destino', 'Empresa', 'Estado'],
    rows: [
      ['Ruta Demo 01', 'Central Tula (demo)', 'Campus UTTT (demo)', 'Transportes Demo Norte', 'Publicada'],
      ['Ruta Demo 02', 'Tepeji Centro (demo)', 'Tula de Allende (demo)', 'Corredores Demo del Valle', 'Publicada'],
      ['Ruta Demo 03', 'Pachuca Centro (demo)', 'Real del Monte (demo)', 'Líneas Demo Metropolitanas', 'Borrador'],
    ],
  },
  {
    key: 'paradas',
    path: 'paradas',
    label: 'Paradas',
    icon: MapPin,
    menuGroup: 'Catálogo',
    description: 'Puntos de ascenso y descenso con su estado de validación (datos de ejemplo).',
    kind: 'table',
    stats: [
      { label: 'Paradas totales', value: '96', hint: 'Dato ficticio' },
      { label: 'Validadas', value: '88', hint: 'Dato ficticio' },
      { label: 'Pendientes', value: '8', hint: 'Dato ficticio' },
    ],
    columns: ['Parada', 'Zona', 'Rutas', 'Estado'],
    rows: [
      ['Parada Demo Central', 'Tula (demo)', '6', 'Validada'],
      ['Parada Demo Campus', 'UTTT (demo)', '4', 'Validada'],
      ['Parada Demo Industrial', 'Tepeji (demo)', '3', 'Pendiente'],
    ],
  },
  {
    key: 'destinos',
    path: 'destinos',
    label: 'Destinos',
    icon: Flag,
    menuGroup: 'Catálogo',
    description: 'Destinos relevantes para la comunidad y el turismo regional (datos de ejemplo).',
    kind: 'table',
    stats: [
      { label: 'Destinos', value: '4', hint: 'Dato ficticio' },
      { label: 'Activos', value: '3', hint: 'Dato ficticio' },
      { label: 'En revisión', value: '1', hint: 'Dato ficticio' },
    ],
    columns: ['Destino', 'Región', 'Rutas', 'Estado'],
    rows: [
      ['Campus UTTT (demo)', 'Tula-Tepeji', '14', 'Activo'],
      ['Real del Monte (demo)', 'Pachuca', '5', 'Activo'],
      ['Zona Arqueológica (demo)', 'Tula', '3', 'En revisión'],
    ],
  },
  {
    key: 'horarios',
    path: 'horarios',
    label: 'Horarios',
    icon: Clock,
    menuGroup: 'Catálogo',
    description: 'Programación de salidas por ruta y días de operación (datos de ejemplo).',
    kind: 'table',
    stats: [
      { label: 'Horarios', value: '48', hint: 'Dato ficticio' },
      { label: 'Vigentes', value: '41', hint: 'Dato ficticio' },
      { label: 'Borradores', value: '7', hint: 'Dato ficticio' },
    ],
    columns: ['Horario', 'Ruta', 'Días', 'Salida', 'Estado'],
    rows: [
      ['H-001 (demo)', 'Ruta Demo 01', 'Lun–Vie', '08:15', 'Vigente'],
      ['H-002 (demo)', 'Ruta Demo 02', 'Lun–Sáb', '06:40', 'Vigente'],
      ['H-003 (demo)', 'Ruta Demo 03', 'Dom', '09:00', 'Borrador'],
    ],
  },
  {
    key: 'tarifas',
    path: 'tarifas',
    label: 'Tarifas',
    icon: Banknote,
    menuGroup: 'Catálogo',
    description: 'Esquemas de cobro por ruta y vigencia (valores ilustrativos).',
    kind: 'table',
    stats: [
      { label: 'Tarifas', value: '32', hint: 'Dato ficticio' },
      { label: 'Vigentes', value: '28', hint: 'Dato ficticio' },
      { label: 'Pendientes', value: '4', hint: 'Dato ficticio' },
    ],
    columns: ['Tarifa', 'Ruta', 'General', 'Estudiante', 'Vigencia'],
    rows: [
      ['T-01 (demo)', 'Ruta Demo 01', '$12.00', '$6.00', '2026'],
      ['T-02 (demo)', 'Ruta Demo 02', '$14.00', '$8.00', '2026'],
      ['T-03 (demo)', 'Ruta Demo 03', '$18.00', '$12.00', 'Pendiente'],
    ],
  },
  {
    key: 'usuarios',
    path: 'usuarios',
    label: 'Usuarios',
    icon: Users,
    menuGroup: 'Accesos',
    description: 'Cuentas registradas en la API central (consulta paginada de solo lectura).',
    kind: 'table',
    notice:
      'Módulo conectado a GET /api/v1/SDDUsuarios. Los datos provienen de la API central; la tabla semilla de ejemplo ya no se usa.',
  },
  {
    key: 'roles-permisos',
    path: 'roles-permisos',
    label: 'Roles y permisos',
    icon: ShieldCheck,
    menuGroup: 'Accesos',
    description: 'Estructura visual para la futura gestión de roles y permisos del panel.',
    kind: 'table',
    stats: [
      { label: 'Roles', value: '3', hint: 'Dato ficticio' },
      { label: 'Permisos', value: '12', hint: 'Dato ficticio' },
      { label: 'Aplicados en rutas', value: '0', hint: 'Sin RBAC real' },
    ],
    columns: ['Rol', 'Usuarios', 'Permisos', 'Estado'],
    rows: [
      ['Administrador (demo)', '1', 'Acceso total (demo)', 'Borrador'],
      ['Operador (demo)', '2', 'Catálogo y horarios (demo)', 'Borrador'],
      ['Consulta (demo)', '3', 'Solo lectura (demo)', 'Borrador'],
    ],
    notice:
      'Los roles y permisos son ilustrativos. El contrato real debe definirse con la API central antes de aplicarse.',
  },
  {
    key: 'valoraciones',
    path: 'valoraciones',
    label: 'Valoraciones',
    icon: Star,
    menuGroup: 'Accesos',
    description: 'Opiniones de la comunidad y su estado de moderación (datos de ejemplo).',
    kind: 'table',
    stats: [
      { label: 'Valoraciones', value: '213', hint: 'Dato ficticio' },
      { label: 'Promedio', value: '4.5', hint: 'Dato ficticio' },
      { label: 'Pendientes', value: '7', hint: 'Dato ficticio' },
    ],
    columns: ['Ruta', 'Calificación', 'Comentarios', 'Moderación'],
    rows: [
      ['Ruta Demo 01', '4.8', '128', 'Aprobada'],
      ['Ruta Demo 02', '4.5', '64', 'Pendiente'],
      ['Ruta Demo 03', '4.2', '21', 'En revisión'],
    ],
  },
  {
    key: 'inteligencia-artificial',
    path: 'inteligencia-artificial',
    label: 'Inteligencia artificial',
    icon: Sparkles,
    menuGroup: 'Inteligencia',
    description: 'Espacio visual para el asistente y las salvaguardas de IA (sin conexión real).',
    kind: 'cards',
    stats: [
      { label: 'Consultas demo', value: '0', hint: 'Dato ficticio' },
      { label: 'Respuestas fundamentadas', value: '—', hint: 'Sin integración' },
      { label: 'Estado', value: 'No conectado', hint: 'Ilustrativo' },
    ],
    cards: [
      {
        title: 'Asistente de rutas',
        description: 'Estructura visual para el asistente conversacional de rutas y horarios.',
        meta: 'Placeholder · sin API',
      },
      {
        title: 'Grounding del catálogo',
        description: 'Área prevista para verificar respuestas contra el catálogo oficial.',
        meta: 'Placeholder · sin API',
      },
      {
        title: 'Moderación de contenido',
        description: 'Revisión previa de entradas y lenguaje antes de su publicación.',
        meta: 'Placeholder · pendiente',
      },
    ],
    notice: 'Módulo visual. No realiza inferencias ni consume servicios de IA.',
  },
  {
    key: 'machine-learning',
    path: 'machine-learning',
    label: 'Machine Learning',
    icon: Cpu,
    menuGroup: 'Inteligencia',
    description: 'Estructura visual para modelos de detección de paradas y aforo (sin conexión real).',
    kind: 'cards',
    stats: [
      { label: 'Modelos activos', value: '0', hint: 'Dato ficticio' },
      { label: 'Eventos procesados', value: '—', hint: 'Sin integración' },
      { label: 'Estado', value: 'Sin conexión', hint: 'Ilustrativo' },
    ],
    cards: [
      {
        title: 'Detección de paradas',
        description: 'Espacio para revisar paradas sugeridas por el modelo, con validación humana.',
        meta: 'Placeholder · sin API',
      },
      {
        title: 'Estimación de aforo',
        description: 'Área prevista para el aforo aproximado por unidad y horario.',
        meta: 'Placeholder · sin API',
      },
      {
        title: 'Calidad de datos',
        description: 'Panel futuro de métricas, sesgos y monitoreo de modelos.',
        meta: 'Placeholder · pendiente',
      },
    ],
    notice: 'Módulo visual. No ejecuta inferencia ni consume el microservicio de ML.',
  },
  {
    key: 'importaciones',
    path: 'importaciones',
    label: 'Importaciones',
    icon: Upload,
    menuGroup: 'Inteligencia',
    description: 'Carga masiva de catálogos (estructura visual, sin procesar archivos reales).',
    kind: 'table',
    stats: [
      { label: 'Lotes demo', value: '3', hint: 'Dato ficticio' },
      { label: 'Registros simulados', value: '264', hint: 'Dato ficticio' },
      { label: 'En cola', value: '1', hint: 'Dato ficticio' },
    ],
    columns: ['Archivo', 'Tipo', 'Registros', 'Estado'],
    rows: [
      ['catalogo-demo.csv', 'Rutas', '120', 'Simulado'],
      ['paradas-demo.json', 'Paradas', '96', 'Simulado'],
      ['tarifas-demo.xlsx', 'Tarifas', '48', 'Pendiente'],
    ],
    notice: 'No se procesan archivos reales. La carga es únicamente ilustrativa.',
  },
  {
    key: 'actividad-auditoria',
    path: 'actividad-auditoria',
    label: 'Actividad y auditoría',
    icon: Activity,
    menuGroup: 'Sistema',
    description: 'Bitácora de eventos del panel (registros ficticios de ejemplo).',
    kind: 'table',
    stats: [
      { label: 'Eventos hoy', value: '3', hint: 'Dato ficticio' },
      { label: 'Correctos', value: '2', hint: 'Dato ficticio' },
      { label: 'Rechazados', value: '1', hint: 'Dato ficticio' },
    ],
    columns: ['Evento', 'Usuario', 'Fecha', 'Resultado'],
    rows: [
      ['Inicio de sesión (demo)', 'admin.demo', 'Hoy · 08:12', 'Correcto'],
      ['Consulta de rutas (demo)', 'operador.demo', 'Hoy · 07:40', 'Correcto'],
      ['Intento fallido (demo)', 'usuario.demo', 'Ayer · 22:05', 'Rechazado'],
    ],
  },
  {
    key: 'estado-servicios',
    path: 'estado-servicios',
    label: 'Estado de servicios',
    icon: Server,
    menuGroup: 'Sistema',
    description: 'Verificación real de la API central y su readiness (incluye SQL Server).',
    kind: 'cards',
    notice:
      'Módulo conectado a GET /api/v1/Ping y GET /health/ready. El resto de dependencias no tiene sonda disponible.',
  },
  {
    key: 'configuracion',
    path: 'configuracion',
    label: 'Configuración',
    icon: Settings,
    menuGroup: 'Sistema',
    description: 'Preferencias generales del panel (visual, sin persistencia).',
    kind: 'settings',
    settings: [
      {
        label: 'Analítica con consentimiento',
        description: 'Activa GA4 solo tras la aceptación del visitante.',
        value: 'Desactivada (demo)',
      },
      {
        label: 'Modo mantenimiento',
        description: 'Oculta temporalmente funciones públicas del portal.',
        value: 'Desactivado (demo)',
      },
      {
        label: 'Retención de auditoría',
        description: 'Periodo de conservación de eventos del panel.',
        value: '90 días (demo)',
      },
      {
        label: 'Idioma del panel',
        description: 'Preferencia regional de la interfaz administrativa.',
        value: 'Español (México)',
      },
    ],
    notice: 'Configuración visual. Los cambios no se guardan ni se envían a la API.',
  },
];

export function getAdminSection(key: string): AdminSection | undefined {
  return adminSections.find((section) => section.key === key);
}
