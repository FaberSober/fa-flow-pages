import { ApartmentOutlined, CloseCircleOutlined, DownloadOutlined, EyeOutlined, FormOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space, Typography } from 'antd';
import { SearchGrid } from '@/components';
import {
  AuthDelBtn,
  BaseBizTable,
  BaseDrawer,
  BaseTableUtils,
  clearForm,
  FaberTable,
  FaDateUtils,
  FaHref,
  useDelete,
  useDeleteByQuery,
  useExport,
  useTableQueryParams,
} from '@fa/ui';
import { flwHisInstanceApi as api } from '@/services';
import { Flow, FlwEnums } from '@/types';
import FlowInstanceView from '../components/FlowInstanceView';

const serviceName = '历史流程实例表';
const biz = 'flw_his_instance';

/**
 * 历史流程实例表表格查询
 */
export default function FlwHisInstanceList() {
  const [form] = Form.useForm();

  const { queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, fetchPageList, loading, list, paginationProps } =
    useTableQueryParams<Flow.FlwHisInstance>(api.page, {}, serviceName);

  const [handleDelete] = useDelete<string>(api.remove, fetchPageList, serviceName);
  const [exporting, fetchExportExcel] = useExport(api.exportExcel, queryParams);
  const [_, deleteByQuery] = useDeleteByQuery(api.removeByQuery, queryParams, fetchPageList);

  /** 生成表格字段List */
  function genColumns() {
    const { sorter } = queryParams;
    return [
      BaseTableUtils.genIndexColumn(paginationProps),
      // BaseTableUtils.genIdColumn("主键ID", "id", 70, sorter),

      BaseTableUtils.genSimpleSorterColumn('流程名称', 'processName', 200, sorter),
      BaseTableUtils.genSimpleSorterColumn('任务名称', 'currentNodeName', undefined, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('实例状态', 'instanceState', 100, sorter),
        render: (v) => FlwEnums.InstanceStateEnumMap[v as FlwEnums.InstanceStateEnum] || v,
      },
      BaseTableUtils.genSimpleSorterColumn('创建人', 'createBy', 100, sorter),
      BaseTableUtils.genSimpleSorterColumn('期望完成时间', 'expireTime', 170, sorter),
      BaseTableUtils.genSimpleSorterColumn('创建时间', 'createTime', 170, sorter),
      BaseTableUtils.genSimpleSorterColumn('结束时间', 'endTime', 170, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('处理耗时', 'duration', 140, sorter),
        render: (v) => (v ? FaDateUtils.formatDuration(Math.floor(v / 1000)) : null),
      },
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_, r) => (
          <Space>
            <BaseDrawer triggerDom={<FaHref tooltip="查看流程" icon={<EyeOutlined />} />} size={1000}>
              <FlowInstanceView instance={r} />
            </BaseDrawer>

            <FaHref tooltip="查看变量" icon={<FormOutlined />} />
            <FaHref tooltip="作废流程" icon={<CloseCircleOutlined />} color="gold" />

            <AuthDelBtn handleDelete={() => handleDelete(r.id)} text="" />
          </Space>
        ),
        width: 120,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<Flow.FlwHisInstance>[];
  }

  return (
    <div className="fa-full fa-flex-column fa-islands-content">
      <header className="fa-islands-toolbar">
        <div className="fa-islands-heading">
          <span className="fa-islands-heading-icon">
            <ApartmentOutlined />
          </span>
          <div className="fa-islands-heading-text">
            <Typography.Title level={4} style={{ margin: 0 }}>
              流程实例监控
            </Typography.Title>
            <Typography.Text type="secondary">查看流程实例状态、处理节点及历史记录</Typography.Text>
          </div>
        </div>
        <SearchGrid
          form={form}
          onFinish={setFormValues}
          defaultCount={1}
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))' }}
          btns={
            <>
              <Button type="primary" htmlType="submit" loading={loading} icon={<SearchOutlined />}>
                查询
              </Button>
              <Button onClick={() => clearForm(form)}>重置</Button>
            </>
          }
        >
          <Form.Item name="_search" label="搜索">
            <Input placeholder="请输入搜索内容" allowClear />
          </Form.Item>
        </SearchGrid>
      </header>

      <section className="fa-islands-table" aria-label="流程实例列表">
        <BaseBizTable
          rowKey="id"
          biz={biz}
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
          topBtns={
            <Space style={{ padding: 8 }}>
              <Button loading={exporting} icon={<DownloadOutlined />} onClick={fetchExportExcel}>
                导出
              </Button>
            </Space>
          }
        />
      </section>
    </div>
  );
}
