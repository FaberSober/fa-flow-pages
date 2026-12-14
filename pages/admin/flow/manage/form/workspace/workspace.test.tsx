import type { Flow } from '@/types';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ProcessPreview from './ProcessPreview';
import { getWorkspaceOverview, type Overview } from './workspace';
import { exampleCell, getMockReply } from './workspaceMock';

const empty = getWorkspaceOverview({} as Flow.FlowForm);
const field = { field: 'total', comment: '金额', dataType: 'decimal' };
const column = { field: 'total', label: '总金额', dataType: 'decimal', numberPrecision: 2 } as Flow.TableConfigTableColumn;
const item: Flow.FlowFormItem = { id: 'amount', type: 'inputnumber', label: '金额', name: 'total' };

describe('工作台总览', () => {
  it('允许新表单尚无配置', () => {
    expect(empty).toEqual({ items: [], columns: [], queries: [], fields: [], tableName: undefined });
  });

  it('只展示主表业务字段，切换后从当前配置读取最新的列表和表单', () => {
    const form = {
      config: { items: [item] },
      dataConfig: { main: { tableName: 'ff_order', columns: [{ field: 'ID' }, field, { field: 'tenant_id' }] } },
      tableConfig: { table: { columns: [column] } },
    } as Flow.FlowForm;
    const before = structuredClone(form);
    const overview = getWorkspaceOverview(form);
    expect(overview.fields).toEqual([field]);
    expect(overview.columns).toEqual([column]);
    expect(overview.items).toEqual([item]);
    expect(exampleCell(column, item, 0)).toBe('3.00');
    expect(form).toEqual(before);
    const updated = getWorkspaceOverview({ ...form, config: { ...form.config, items: [] } });
    expect(updated.items).toEqual([]);
    expect(updated.columns).toEqual([column]);
  });

  it('保留审批人员、条件分支层级与唯一的汇合节点', () => {
    const nodeConfig = {
      nodeKey: 'a', nodeName: '发起申请', type: 0,
      childNode: {
        nodeKey: 'b', nodeName: '条件分支', type: 4,
        conditionNodes: [
          { nodeKey: 'c', nodeName: '大额', type: 3, childNode: { nodeKey: 'd', nodeName: '复核', type: 1, nodeAssigneeList: [{ name: '财务经理' }] } },
          { nodeKey: 'e', nodeName: '其他', type: 3, conditionList: [] },
        ],
        childNode: { nodeKey: 'end', nodeName: '归档结束', type: -1 },
      },
    };
    const html = renderToStaticMarkup(<ProcessPreview modelContent={JSON.stringify({ nodeConfig })} />);
    expect(html).toMatch(/发起申请.*条件分支.*大额.*复核.*财务经理.*默认分支.*归档结束/);
    expect(html.match(/归档结束/g)).toHaveLength(1);
  });

  it('损坏的流程模型只显示错误，其他面板仍可用', () => {
    expect(renderToStaticMarkup(<ProcessPreview modelContent="{" />)).toContain('流程模型不是有效 JSON');
  });
});

describe('模拟助手', () => {
  it('根据配置缺项引导到对应面板，不写入业务配置', () => {
    const overview: Overview = { ...empty, tableName: 'ff_order', fields: [field as Flow.FlowFormDataConfigColumn] };
    expect(getMockReply('检查配置', empty).panel).toBe('database');
    expect(getMockReply('检查配置', overview).panel).toBe('form');
    expect(getMockReply('检查配置', { ...overview, items: [item] }).panel).toBe('table');
    expect(getMockReply('配置审批流程', overview).panel).toBe('process');
    expect(getMockReply('如何添加字段？', overview).panel).toBe('form');
    expect(getMockReply('查询怎么配置', overview).panel).toBe('table');
    expect(overview.items).toEqual([]);
    expect(overview.fields).toEqual([field]);
  });

  it('未识别的要求只说明支持范围和所在面板', () => {
    const reply = getMockReply('直接帮我发布', empty, 'process');
    expect(reply.panel).toBeUndefined();
    expect(reply.text).toContain('审批流程');
    expect(reply.text).toContain('模拟助手');
  });
});
