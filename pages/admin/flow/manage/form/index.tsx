import { FaIconDisplay, SearchGrid } from '@features/fa-admin-pages/components';
import { SearchOutlined } from '@ant-design/icons';
import { AuthDelBtn, BaseBizTable, BaseTableUtils, clearForm, CompactSystemList, ExportExcelButton, type FaberTable, TableActionButton, useDelete, useDeleteByQuery, useTableQueryParams } from '@fa/ui';
import { Button, Form, Input, Space } from 'antd';
import { flowFormApi as api } from '@/services';
import { Flow } from '@/types';
import FlowFormConfigDrawer from './modal/FlowFormConfigDrawer';
import FlowFormModal from './modal/FlowFormModal';
import FlowFormViewDataDrawer from './modal/FlowFormViewDataDrawer';

const serviceName = '表单';
const numericColumns = new Set(['id', 'sort']);
const biz = 'flow_form';

/**
 * FLOW-流程表单表格查询
 */
export default function FlowFormList() {
  const [form] = Form.useForm();

  const { queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, fetchPageList, loading, list, dicts, paginationProps } =
          useTableQueryParams<Flow.FlowForm>(api.page, {}, serviceName)

  const [handleDelete] = useDelete<number>(api.remove, fetchPageList, serviceName)
  const [, deleteByQuery] = useDeleteByQuery(api.removeByQuery, queryParams, fetchPageList);

  /** 生成表格字段List */
  function genColumns() {
    const { sorter } = queryParams;
    const columns = [
      BaseTableUtils.genIdColumn('ID', 'id', 70, sorter),
      {
        ...BaseTableUtils.genEllipsisSorterColumn('所属分类', 'catagoryId', 150, sorter),
        render: (_, record) => record.catagoryName || '未分类',
      },
      {
        ...BaseTableUtils.genEllipsisSorterColumn('表单名称', 'name', 240, sorter),
        render: (_, record) => record.icon
          ? <Space size={6}><FaIconDisplay value={record.icon} />{record.name}</Space>
          : record.name,
      },
      BaseTableUtils.genEnumSorterColumn('状态', 'status', 100, sorter, dicts),
      ...BaseTableUtils.genUpdateColumns(sorter),
      BaseTableUtils.genEllipsisSorterColumn('编码', 'no', 120, sorter),
      BaseTableUtils.genEnumSorterColumn('表单类型', 'type', 100, sorter, dicts),
      BaseTableUtils.genSimpleSorterColumn('排序', 'sort', 100, sorter),
      BaseTableUtils.genEllipsisSorterColumn('表名', 'tableName', 150, sorter),
      BaseTableUtils.genEllipsisSorterColumn('备注', 'remark', 200, sorter),
      ...BaseTableUtils.genCtrColumns(sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_, r) => (
          <Space size={2}>
            {r.tableName && r.dataConfig?.main && <FlowFormViewDataDrawer item={r} />}
            <FlowFormConfigDrawer itemId={r.id} refresh={fetchPageList} />
            <FlowFormModal title="编辑表单" record={r} fetchFinish={fetchPageList}>
              <TableActionButton>编辑</TableActionButton>
            </FlowFormModal>
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 140,
        minWidth: 140,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<Flow.FlowForm>[];
    return columns.map((column) => {
      if (typeof column.dataIndex !== 'string') return column;
      if (numericColumns.has(column.dataIndex)) {
        return { ...column, className: 'fa-system-list-number', align: 'right' as const };
      }
      if (column.dataIndex === 'crtTime' || column.dataIndex === 'updTime') {
        return { ...column, className: 'fa-system-list-number', width: 184 };
      }
      return column;
    });
  }

  return (
    <CompactSystemList
      title="表单管理"
      query={
        <SearchGrid
          form={form}
          onFinish={setFormValues}
          btns={
            <>
              <Button type="primary" htmlType="submit" loading={loading} icon={<SearchOutlined />}>查询</Button>
              <Button onClick={() => clearForm(form)}>重置</Button>
            </>
          }
          layout="inline"
          labelCol={{}}
          colon={false}
          className="fa-system-list-query"
          style={{ flex: '1 1 320px', minHeight: 0 }}
        >
          <Form.Item name="name" label="表单名称">
            <Input placeholder="搜索表单名称" allowClear />
          </Form.Item>
          <Form.Item name="no" label="编码">
            <Input placeholder="请输入编码" allowClear />
          </Form.Item>
        </SearchGrid>
      }
    >
      <BaseBizTable
        rowKey="id"
        biz={biz}
        className="fa-system-list-table"
        scrollbarPosition="bottom"
        columnConfigInToolbar
        topBtns={
          <Space>
            <ExportExcelButton exportApi={api.exportExcel} queryParams={queryParams} />
            <FlowFormModal addBtn title="新增表单" fetchFinish={fetchPageList} />
          </Space>
        }
        columns={genColumns()}
        pagination={paginationProps}
        loading={loading}
        dataSource={list}
        onChange={handleTableChange}
        refreshList={() => fetchPageList()}
        batchDelete={(ids) => api.removeBatchByIds(ids)}
        onSceneChange={(v) => setSceneId(v)}
        onConditionChange={(cL) => setConditionList(cL)}
        showDeleteByQuery
        onDeleteByQuery={deleteByQuery}
      />
    </CompactSystemList>
  );
}
