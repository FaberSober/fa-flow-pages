import type { Flow } from '@/types';
import { ApartmentOutlined, DatabaseOutlined, ExpandOutlined, FormOutlined, SearchOutlined, TableOutlined } from '@ant-design/icons';
import { FaFormShow } from '@features/fa-flow-pages/components';
import { getMainFormFieldMap } from '@features/fa-flow-pages/pages/admin/flow/view/form/simpleTable/columnDisplay';
import { Empty, Splitter } from 'antd';
import type { ReactNode } from 'react';
import FlowFormProcessManage from '../modal/FlowFormProcessManage';
import { panelNames, type Overview, type Panel } from './workspace';
import { exampleCell, exampleRows } from './workspaceMock';

const icons = { form: <FormOutlined />, process: <ApartmentOutlined />, table: <TableOutlined />, database: <DatabaseOutlined /> };

interface PreviewPanelProps {
  panel: Panel;
  summary?: string;
  children: ReactNode;
  onExpand: (panel: Panel) => void;
}

function PreviewPanel({ panel, summary, children, onExpand }: PreviewPanelProps) {
  return (
    <section className="flow-workspace-panel" data-panel={panel}>
      <button type="button" className="flow-workspace-heading" onClick={() => onExpand(panel)} aria-label={`展开${panelNames[panel]}`}>
        <span className="flow-workspace-icon">{icons[panel]}</span>
        <strong>{panelNames[panel]}</strong>
        <small>{summary}</small>
        <ExpandOutlined />
      </button>
      <div className="flow-workspace-preview">{children}</div>
    </section>
  );
}

function TablePreview({ items, queries, columns }: Overview) {
  const fieldMap = getMainFormFieldMap(items);
  if (!queries.length && !columns.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="尚未设置查询和展示列" />;
  return (
    <>
      <div className="flow-workspace-query">
        {queries.map(query => <span key={query.field}><SearchOutlined /> {query.label || query.field}</span>)}
        <small>示例数据</small>
      </div>
      {columns.length ? (
        <table aria-label="表格示例">
          <thead><tr>{columns.map(column => <th key={column.field}>{column.label || column.field}</th>)}</tr></thead>
          <tbody>
            {exampleRows.map((row, index) => (
              <tr key={row.user}>
                {columns.map(column => <td key={column.field}>{exampleCell(column, fieldMap.get(column.field), index)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="尚未设置展示列" />}
    </>
  );
}

function DatabasePreview({ tableName, fields }: Overview) {
  if (!tableName) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="未关联主表" />;
  return (
    <>
      <div className="flow-workspace-query">
        <code><TableOutlined /> {tableName}</code>
        <small>主表配置</small>
      </div>
      {fields.length ? (
        <table aria-label="主表业务字段">
          <thead><tr><th>业务字段</th><th>字段名</th><th>类型</th></tr></thead>
          <tbody>
            {fields.map(column => (
              <tr key={column.field}>
                <td>{column.comment || '—'}</td>
                <td><code>{column.field}</code></td>
                <td>{column.type || column.dataType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无已同步的业务字段" />}
    </>
  );
}

interface WorkspaceOverviewProps {
  form: Flow.FlowForm;
  overview: Overview;
  onExpand: (panel: Panel) => void;
  ratios: Record<'rows' | 'top' | 'bottom', string>;
  stacked: boolean;
}

export default function WorkspaceOverview({ form, overview, onExpand, ratios, stacked }: WorkspaceOverviewProps) {
  function split(key: keyof typeof ratios, first: ReactNode, second: ReactNode) {
    if (stacked) return <>{first}{second}</>;
    const vertical = key === 'rows';
    const min = vertical ? '25%' : '30%';
    return (
      <Splitter
        vertical={vertical}
        className="flow-workspace-split"
        onResizeEnd={([a, b]) => {
          if (a + b > 0) ratios[key] = `${100 * a / (a + b)}%`;
        }}
      >
        <Splitter.Panel defaultSize={ratios[key]} min={min}>{first}</Splitter.Panel>
        <Splitter.Panel min={min}>{second}</Splitter.Panel>
      </Splitter>
    );
  }

  const top = split('top',
    <PreviewPanel panel="form" summary={`${overview.items.length} 个控件`} onExpand={onExpand}>
      {overview.items.length ? (
        <FaFormShow config={form.config} disabled />
      ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="尚未添加表单控件" />}
    </PreviewPanel>,
    <PreviewPanel panel="process" onExpand={onExpand}>
      <FlowFormProcessManage flowForm={form} preview />
    </PreviewPanel>,
  );
  const bottom = split('bottom',
    <PreviewPanel panel="table" summary={`${overview.columns.length} 列`} onExpand={onExpand}>
      <TablePreview {...overview} />
    </PreviewPanel>,
    <PreviewPanel panel="database" summary={`${overview.fields.length} 个业务字段`} onExpand={onExpand}>
      <DatabasePreview {...overview} />
    </PreviewPanel>,
  );
  return <div className="flow-workspace-grid">{split('rows', top, bottom)}</div>;
}
