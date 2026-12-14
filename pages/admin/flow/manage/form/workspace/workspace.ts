import type { Flow } from '@/types';
import { isSystemColumn } from '../cube/database/columnUtils';

export const panelNames = {
  form: '表单设计',
  process: '审批流程',
  table: '表格设计',
  database: '数据库',
};

export type Panel = keyof typeof panelNames;
export const panels = Object.keys(panelNames) as Panel[];

export function getWorkspaceOverview(form: Flow.FlowForm) {
  const items = form.config?.items ?? [];
  const main = form.dataConfig?.main;
  const columns = form.tableConfig?.table?.columns ?? [];
  const queries = form.tableConfig?.query?.columns ?? [];
  const fields = main?.columns?.filter(column => !isSystemColumn(column)) ?? [];

  return { items, columns, queries, fields, tableName: main?.tableName };
}

export type Overview = ReturnType<typeof getWorkspaceOverview>;
