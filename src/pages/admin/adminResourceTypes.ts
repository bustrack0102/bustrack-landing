import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { AdminListResult } from '../../core/models/adminResources';

export type FormFieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'textarea'
  | 'checkbox'
  | 'select';

export type FormValues = Record<string, string>;

export interface FormFieldOption {
  value: string;
  label: string;
}

export interface FormFieldDef {
  name: string;
  label: string;
  type: FormFieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  step?: string;
  options?: FormFieldOption[];
  defaultValue?: string;
}

export interface FilterDef {
  name: string;
  label: string;
  options: FormFieldOption[];
  defaultValue?: string;
}

export interface ColumnDef<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
}

export interface MapPoint {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  detail?: string;
}

export interface MapConfig<T> {
  title: string;
  description?: string;
  pointsOf: (item: T) => MapPoint | null;
}

export interface ResourceListParams {
  page: number;
  pageSize: number;
  q: string;
  filters: Record<string, string>;
}

export interface ResourceConfig<T> {
  key: string;
  label: string;
  singular: string;
  description: string;
  icon: LucideIcon;
  note?: string;
  searchPlaceholder?: string;
  filters?: FilterDef[];
  columns: ColumnDef<T>[];
  idOf: (item: T) => string;
  labelOf: (item: T) => string;
  load: (token: string, params: ResourceListParams) => Promise<AdminListResult<T>>;
  map?: MapConfig<T>;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  fields?: FormFieldDef[];
  createEmptyForm?: () => FormValues;
  toForm?: (item: T) => FormValues;
  validate?: (values: FormValues) => Record<string, string>;
  submitCreate?: (token: string, values: FormValues) => Promise<unknown>;
  submitUpdate?: (token: string, item: T, values: FormValues) => Promise<unknown>;
  submitDelete?: (token: string, item: T) => Promise<unknown>;
  createSuccessMessage?: string;
  updateSuccessMessage?: string;
  deleteSuccessMessage?: (item: T) => string;
  deleteWarning?: (item: T) => string;
}
