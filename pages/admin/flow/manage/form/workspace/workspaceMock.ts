import type { Flow } from '@/types';
import { formatNumberColumnValue, isNumericColumn } from '@features/fa-flow-pages/pages/admin/flow/view/form/simpleTable/numberDisplay';
import { panelNames, type Overview, type Panel } from './workspace';

// MOCK：仅用于工作台预览。示例行和助手回复均不写入表单配置。
export const exampleRows = [
  { user: '林晓', department: '产品部', date: '2026-12-14', number: 3, node: '主管审批' },
  { user: '陈宇', department: '技术部', date: '2026-12-13', number: 1, node: '已结束' },
  { user: '周敏', department: '市场部', date: '2026-12-12', number: 5, node: '经理审批' },
];

export function exampleCell(column: Flow.TableConfigTableColumn, item: Flow.FlowFormItem | undefined, index: number) {
  const row = exampleRows[index];
  if (column.field === 'current_node_name') return row.node;
  if (item?.options?.length) return item.options[index % item.options.length].label;
  if (item?.type === 'biz_user_select' || /人姓名|申请人|请假人|员工姓名/.test(column.label)) return row.user;
  if (item?.type === 'biz_dept_select') return row.department;
  if (item?.type === 'datepicker' || ['date', 'datetime', 'timestamp'].includes(column.dataType)) return row.date;
  if (item?.type === 'switch' || item?.type === 'checkbox') return index % 2 ? '否' : '是';
  if (item?.type === 'inputnumber' || isNumericColumn(column.dataType)) return formatNumberColumnValue(row.number, column.numberPrecision ?? 0);
  return `示例${index + 1}`;
}

export interface AssistantReply {
  text: string;
  panel?: Panel;
}

export const suggestions = ['检查配置', '如何添加字段？', '配置审批流程'];

export function getMockReply(question: string, overview: Overview, active?: Panel): AssistantReply {
  const { items, columns, fields, tableName, queries } = overview;
  if (/检查|概览|进度/.test(question)) {
    if (!tableName) return { text: '还没有关联主表。先在数据库中创建或选择主表，再同步业务字段。', panel: 'database' };
    if (!fields.length) return { text: '主表配置里没有业务字段。请检查字段并同步到配置。', panel: 'database' };
    if (!items.length) return { text: '表单还没有控件，可以从数据表添加字段。', panel: 'form' };
    if (!columns.length) return { text: '表格还没有展示列，请在列表字段中选择要展示的内容。', panel: 'table' };
    return { text: `主表 ${tableName} 有 ${fields.length} 个业务字段。表单有 ${items.length} 个顶层控件，表格有 ${columns.length} 个展示列、${queries.length} 个查询条件。此检查不含审批规则。` };
  }
  if (/审批|流程|节点/.test(question)) return { text: '在审批流程中选择节点设置人员和条件。新字段需要先保存表单配置，再供流程使用。', panel: 'process' };
  if (/列表|表格|查询|展示列/.test(question)) return { text: '在表格设计中选择查询字段和列表字段，再拖动调整顺序。', panel: 'table' };
  if (/数据库|主表|子表|建表/.test(question)) return { text: '在数据库中维护主表和子表。增删字段会直接修改数据库，操作后请同步配置。', panel: 'database' };
  if (/字段|控件|表单/.test(question)) {
    if (!fields.length) return { text: '请先添加并同步业务字段，再从数据表导入表单。', panel: 'database' };
    return { text: '在表单设计中点击“从数据表添加字段”，选择已有字段。新增数据库字段需要先在数据库面板维护并同步。', panel: 'form' };
  }
  return { text: `当前是${active ? panelNames[active] : '工作台总览'}。模拟助手仅提供配置检查和操作指引，试试“检查配置”或“如何添加字段？”。` };
}
