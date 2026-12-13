import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space } from 'antd';
import {
  AuthDelBtn,
  BaseBizTable,
  BaseDrawer,
  BaseTableUtils,
  clearForm,
  CompactSystemList,
  compactSystemColumns,
  ExportExcelButton,
  type FaberTable,
  FaDateUtils,
  TableActionButton,
  TableEmptyValue,
  useDelete,
  useDeleteByQuery,
  useTableQueryParams,
} from '@fa/ui';
import { flwHisInstanceApi as api } from '@/services';
import { Flow, FlwEnums } from '@/types';
import FlowInstanceView from '../components/FlowInstanceView';

const serviceName = '流程实例监控';
const biz = 'flw_his_instance';

/**
 * 历史流程实例表表格查询
 */
export default function FlwHisInstanceList() {
  const [form] = Form.useForm();

  const { queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, fetchPageList, loading, list, paginationProps } =
    useTableQueryParams<Flow.FlwHisInstance>(api.page, {}, serviceName);

  const [handleDelete] = useDelete<string>(api.remove, fetchPageList, serviceName);
  const [, deleteByQuery] = useDeleteByQuery(api.removeByQuery, queryParams, fetchPageList);

  /** 生成表格字段List */
  function genColumns() {
    const { sorter } = queryParams;
    return [
      BaseTableUtils.genIndexColumn(paginationProps),
      // BaseTableUtils.genIdColumn("主键ID", "id", 70, sorter),

      BaseTableUtils.genEllipsisSorterColumn('流程名称', 'processName', 200, sorter),
      BaseTableUtils.genEllipsisSorterColumn('任务名称', 'currentNodeName', 200, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('实例状态', 'instanceState', 100, sorter),
        render: (v) => FlwEnums.InstanceStateEnumMap[v as FlwEnums.InstanceStateEnum] || v,
      },
      BaseTableUtils.genSimpleSorterColumn('创建人', 'createBy', 100, sorter),
      BaseTableUtils.genSimpleSorterColumn('期望完成时间', 'expireTime', 184, sorter),
      BaseTableUtils.genSimpleSorterColumn('创建时间', 'createTime', 184, sorter),
      BaseTableUtils.genSimpleSorterColumn('结束时间', 'endTime', 184, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('处理耗时', 'duration', 140, sorter),
        align: 'right' as const,
        render: (v) => v == null ? <TableEmptyValue /> : FaDateUtils.formatDuration(Math.floor(v / 1000)),
      },
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_, r) => (
          <Space size={2}>
            <BaseDrawer triggerDom={<TableActionButton>查看</TableActionButton>} size={1000}>
              <FlowInstanceView instance={r} />
            </BaseDrawer>
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 96,
        minWidth: 96,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<Flow.FlwHisInstance>[];
  }

  return (
    <CompactSystemList
      title={serviceName}
      query={
        <Form form={form} layout="inline" colon={false} className="fa-system-list-query" onFinish={setFormValues}>
          <Form.Item name="_search">
            <Input placeholder="搜索流程实例" aria-label="搜索流程实例" prefix={<SearchOutlined />} allowClear />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>查询</Button>
            <Button icon={<ReloadOutlined />} onClick={() => clearForm(form)}>重置</Button>
          </Space>
        </Form>
      }
    >
      <BaseBizTable
        scrollbarPosition="bottom"
        className="fa-system-list-table"
        columnConfigInToolbar
        rowKey="id"
        biz={biz}
        columns={compactSystemColumns(genColumns(), ['index', 'expireTime', 'createTime', 'endTime', 'duration'])}
        pagination={{ ...paginationProps, size: 'small' }}
        loading={loading}
        dataSource={list}
        onChange={handleTableChange}
        refreshList={() => fetchPageList()}
        batchDelete={(ids) => api.removeBatchByIds(ids)}
        onSceneChange={(v) => setSceneId(v)}
        onConditionChange={(cL) => setConditionList(cL)}
        showDeleteByQuery
        onDeleteByQuery={deleteByQuery}
        topBtns={<ExportExcelButton exportApi={api.exportExcel} queryParams={queryParams} />}
      />
    </CompactSystemList>
  );
}
