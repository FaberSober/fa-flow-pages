import { flowFormApi } from '@/services';
import { Flow } from '@/types';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { AuthDelBtn, BaseBizTable, BaseTableUtils, CompactSystemList, compactSystemColumns, type FaberTable, TableActionButton, useDelete, useTableQueryParams, useViewItemPro } from '@fa/ui';
import { Button, Form, Input, Select, Space } from 'antd';
import { each } from 'lodash';
import { useMemo } from 'react';
import { normalizeFlowFormTableValues } from '@features/fa-flow-pages/components/formShow/utils';
import { getDefaultQueryValues } from './queryDefaults';
import NumericRangeInput from './NumericRangeInput';
import DateRangeInput from './DateRangeInput';
import { formatNumberColumnValue, isNumericColumn } from './numberDisplay';
import { formatFormColumnValue, getMainFormFieldMap } from './columnDisplay';
import FormAdd from './cube/FormAdd';
import FormEdit from './cube/FormEdit';
import FormView from './cube/FormView';

export interface FormSimpleTableProps {
  flowForm: Flow.FlowForm;
}

/**
 * 简单表格：即不包含流程的简单表格，功能如下：
 * 1. 增删改查；
 * 2. 导入导出；
 * @author xu.pengfei
 * @date 2026-02-05 17:29:24
 */
export default function FormSimpleTable({ flowForm }: FormSimpleTableProps) {
  const [form] = Form.useForm();
  const queryFieldMap = useMemo(() => getMainFormFieldMap(flowForm.config?.items), [flowForm.config]);
  const defaultQueryValues = useMemo(() => getDefaultQueryValues(flowForm.tableConfig?.query?.columns), [flowForm.tableConfig]);

  const { queryParams, setFormValues, handleTableChange, fetchPageList, loading, list, paginationProps } =
    useTableQueryParams<any>(flowFormApi.pageFormData, { flowFormId: flowForm.id, formValues: defaultQueryValues }, flowForm.name);

  const tableValues = useMemo(() => normalizeFlowFormTableValues(flowForm, list), [flowForm, list]);
  const viewItem = useViewItemPro<any>(tableValues);
  const editItem = useViewItemPro<any>(tableValues);

  const [handleDelete] = useDelete<number>((id) => flowFormApi.removeFormDataById(flowForm.id, id), fetchPageList, flowForm.name);

  function genColumns() {
    const { sorter } = queryParams;
    const columns = ((flowForm.tableConfig?.table?.detail?.showIndex ?? true)
      ? [BaseTableUtils.genIndexColumn(paginationProps)] : []) as FaberTable.ColumnsProp<any>[];

    const fieldMap = getMainFormFieldMap(flowForm.config?.items);
    if (flowForm.tableConfig) {
      each(flowForm.tableConfig.table.columns, col => {
        const dataIndex = col.field;
        const columnSorter = col.sorter ? sorter || true : false;
        const column = col.dataType === 'date'
          ? BaseTableUtils.genDateSorterColumn(col.label || col.field, dataIndex, col.width, columnSorter)
          : ['datetime', 'timestamp'].includes(col.dataType)
            ? BaseTableUtils.genTimeSorterColumn(col.label || col.field, dataIndex, col.width, columnSorter)
            : BaseTableUtils.genSimpleSorterColumn(col.label || col.field, dataIndex, col.width, columnSorter);
        column.fixed = col.fix === 'left' || col.fix === 'right' ? col.fix : undefined;
        const formItem = fieldMap.get(col.field);
        if (formItem && ['radio', 'select', 'switch', 'checkbox'].includes(formItem.type)) {
          column.render = value => formatFormColumnValue(formItem, value);
        } else if (isNumericColumn(col.dataType) && col.numberPrecision != null) {
          column.render = value => formatNumberColumnValue(value, col.numberPrecision!);
        }
        columns.push(column);
      })
    }

    columns.push(
      {
        title: '操作',
        dataIndex: 'opr',
        render: (_, r) => (
          <Space size={2}>
            <TableActionButton onClick={() => {
              const index = tableValues.findIndex((item: any) => item.id === r.id);
              viewItem.show(r, index);
            }}>查看</TableActionButton>
            <TableActionButton onClick={() => {
              const index = tableValues.findIndex((item: any) => item.id === r.id);
              editItem.show(r, index);
            }}>编辑</TableActionButton>
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 132,
        minWidth: 132,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    );

    return columns;
  }

  return (
    <CompactSystemList
      title={flowForm.name}
      query={
        <Form form={form} initialValues={defaultQueryValues} layout="inline" colon={false} className="fa-system-list-query" onFinish={setFormValues}>
          {flowForm.tableConfig?.query?.columns?.map(col => {
            return (
              <Form.Item name={col.field} label={col.label} key={col.field}>
                {col.queryType === 'date_range' ? <DateRangeInput /> : col.queryType === 'number_range' ? <NumericRangeInput /> : col.multiple || col.queryType === 'in'
                  ? <Select mode="tags" options={queryFieldMap.get(col.field)?.options} tokenSeparators={[',', '，']}
                      style={{ minWidth: 180 }} placeholder="选择或输入后按回车添加" allowClear />
                  : <Input placeholder={`请输入${col.label}`} allowClear />}
              </Form.Item>
            )
          })}

          <Space>
            <Button type="primary" htmlType="submit" loading={loading} icon={<SearchOutlined />}>查询</Button>
            <Button icon={<ReloadOutlined />} onClick={() => { form.resetFields(); setFormValues(defaultQueryValues); }}>重置</Button>
          </Space>
        </Form>
      }
    >
      <BaseBizTable
        rowKey="id"
        className="fa-system-list-table"
        scrollbarPosition="bottom"
        columnConfigInToolbar
        topBtns={<FormAdd flowForm={flowForm} onSuccess={fetchPageList} />}
        size={flowForm.tableConfig?.table?.detail?.size ?? 'small'}
        bordered={flowForm.tableConfig?.table?.detail?.bordered ?? false}
        biz={flowForm.no}
        columns={compactSystemColumns(genColumns(), ['index'])}
        pagination={{ ...paginationProps, size: 'small' }}
        loading={loading}
        dataSource={tableValues}
        onChange={handleTableChange}
        refreshList={() => fetchPageList()}
      />

      <FormView 
        flowForm={flowForm} 
        record={viewItem.item} 
        open={viewItem.open} 
        onOpenChange={(open) => !open && viewItem.hide()}
        onPrev={viewItem.prev}
        onNext={viewItem.next}
        hasPrev={viewItem.hasPrev}
        hasNext={viewItem.hasNext}
      />

      <FormEdit
        flowForm={flowForm}
        record={editItem.item}
        open={editItem.open}
        onOpenChange={(open) => !open && editItem.hide()}
        onSuccess={fetchPageList}
        onPrev={editItem.prev}
        onNext={editItem.next}
        hasPrev={editItem.hasPrev}
        hasNext={editItem.hasNext}
      />
    </CompactSystemList>
  );
}