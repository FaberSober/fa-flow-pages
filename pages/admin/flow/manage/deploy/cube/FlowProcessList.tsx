import { useEffect } from 'react';
import {
  ApartmentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CopyOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  OrderedListOutlined,
  ReloadOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Form, Input, Modal, Select, Space, Tag, Typography } from 'antd';
import {
  AuthDelBtn,
  BaseBizTable,
  BaseDrawer,
  BaseTableUtils,
  clearForm,
  FaberTable,
  FaHref,
  FaUtils,
  useDelete,
  useDeleteByQuery,
  useExport,
  useTableQueryParams,
} from '@fa/ui';
import { CommonExcelUploadModal, SearchGrid } from '@/components';
import { flowProcessApi as api } from '@/services';
import { Flow } from '@/types';
import FlowProcessModal from '../modal/FlowProcessModal';
import FlowProcessEdit from './FlowProcessEdit';
import FlowProcessView from './FlowProcessView';

const serviceName = '流程定义';
const biz = 'flow_process';

interface FlowProcessListProps {
  catagoryId?: number;
  catagoryName?: string;
}

/**
 * FLOW-流程定义表格查询
 */
export default function FlowProcessList({ catagoryId, catagoryName }: FlowProcessListProps) {
  const [form] = Form.useForm();

  const { queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, setExtraParams, fetchPageList, loading, list, paginationProps } =
    useTableQueryParams<Flow.FlowProcess>(api.page, { extraParams: { catagoryId } }, serviceName);

  // Refresh list when catagoryId changes
  useEffect(() => {
    setExtraParams({ catagoryId });
  }, [catagoryId]);

  const [handleDelete] = useDelete<number>(api.remove, fetchPageList, serviceName);
  const [exporting, fetchExportExcel] = useExport(api.exportExcel, queryParams);
  const [_, deleteByQuery] = useDeleteByQuery(api.removeByQuery, queryParams, fetchPageList);

  function handleDeactive(id: number) {
    Modal.confirm({
      title: '停用流程定义',
      content: '确定要停用该流程定义吗？',
      onOk: () => {
        return api.update(id, { processState: 0 }).then((res) => {
          FaUtils.showResponse(res, '停用流程定义');
          fetchPageList();
        });
      },
    });
  }

  function handleActive(id: number) {
    Modal.confirm({
      title: '启用流程定义',
      content: '确定要启用该流程定义吗？',
      onOk: () => {
        return api.update(id, { processState: 1 }).then((res) => {
          FaUtils.showResponse(res, '启用流程定义');
          fetchPageList();
        });
      },
    });
  }

  /** 生成表格字段List */
  function genColumns() {
    const { sorter } = queryParams;
    return [
      BaseTableUtils.genIdColumn('ID', 'id', 70, sorter),
      BaseTableUtils.genSimpleSorterColumn('流程分类', 'catagoryId', 100, sorter),
      BaseTableUtils.genSimpleSorterColumn('流程key', 'processKey', 200, sorter),
      BaseTableUtils.genSimpleSorterColumn('流程', 'processName', 150, sorter),
      // BaseTableUtils.genSimpleSorterColumn('图标', 'processIcon', 100, sorter),
      // BaseTableUtils.genSimpleSorterColumn('类型', 'processType', 100, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('流程版本', 'processVersion', 100, sorter),
        render: (text: string) => <Tag color="blue">v{text}</Tag>,
      },
      {
        ...BaseTableUtils.genSimpleSorterColumn('流程状态', 'processState', 100, sorter),
        render: (v) => <Tag color={v === 1 ? 'green' : 'red'}>{v === 1 ? '启用' : '停用'}</Tag>,
      },
      // BaseTableUtils.genSimpleSorterColumn('实例地址', 'instanceUrl', 100, sorter),
      BaseTableUtils.genSimpleSorterColumn('备注说明', 'remark', undefined, sorter),
      BaseTableUtils.genSimpleSorterColumn('使用范围', 'useScope', 100, sorter),
      // BaseTableUtils.genSimpleSorterColumn('流程模型定义JSON内容', 'modelContent', 100, sorter),
      // BaseTableUtils.genSimpleSorterColumn('排序ID', 'sort', 100, sorter),
      ...BaseTableUtils.genCtrColumns(sorter),
      ...BaseTableUtils.genUpdateColumns(sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_, r) => (
          <Space>
            <FaHref icon={<OrderedListOutlined />} tooltip="版本管理" />

            <FlowProcessEdit item={r} onSuccess={fetchPageList} triggerDom={<FaHref icon={<EditOutlined />} tooltip="编辑" />} />

            <FaHref icon={<CopyOutlined />} tooltip="复制" />

            <BaseDrawer triggerDom={<FaHref tooltip="查看" icon={<EyeOutlined />} />}>
              <FlowProcessView item={r} />
            </BaseDrawer>

            {r.processState === 1 && <FaHref icon={<CloseCircleOutlined />} tooltip="停用" color="red" onClick={() => handleDeactive(r.id)} />}
            {r.processState === 0 && <FaHref icon={<CheckCircleOutlined />} tooltip="启用" color="green" onClick={() => handleActive(r.id)} />}

            <AuthDelBtn handleDelete={() => handleDelete(r.id)} text="" />
          </Space>
        ),
        width: 170,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<Flow.FlowProcess>[];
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
              {serviceName}
            </Typography.Title>
          </div>
          <Tag color={catagoryId ? 'blue' : 'default'}>{catagoryName || '全部分类'}</Tag>
        </div>
        <SearchGrid
          form={form}
          onFinish={setFormValues}
          defaultCount={3}
          labelAlign="left"
          labelCol={{ flex: '72px' }}
          wrapperCol={{ flex: 'auto' }}
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', alignItems: 'center', columnGap: 16 }}
          btns={
            <>
              <Button type="primary" htmlType="submit" loading={loading} icon={<SearchOutlined />}>
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={() => clearForm(form)}>
                重置
              </Button>
            </>
          }
        >
          <Form.Item name="processName" label="流程名称">
            <Input placeholder="输入流程名称关键字" allowClear />
          </Form.Item>
          <Form.Item name="processKey" label="流程 Key">
            <Input placeholder="输入流程 Key 关键字" allowClear />
          </Form.Item>
          <Form.Item name="processState" label="流程状态">
            <Select
              placeholder="全部状态"
              allowClear
              options={[
                { label: '启用', value: 1 },
                { label: '停用', value: 0 },
                { label: '历史版本', value: 2 },
              ]}
            />
          </Form.Item>
        </SearchGrid>
      </header>

      <section className="fa-islands-table" aria-label="流程定义列表">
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
            <Space wrap style={{ padding: 8 }}>
              <FlowProcessModal addBtn title={`新增${serviceName}信息`} fetchFinish={fetchPageList} />
              <Button loading={exporting} icon={<DownloadOutlined />} onClick={fetchExportExcel}>
                导出
              </Button>
              <CommonExcelUploadModal fetchFinish={fetchPageList} apiDownloadTplExcel={api.exportTplExcel} apiImportExcel={api.importExcel} type={biz}>
                <Button icon={<UploadOutlined />}>上传</Button>
              </CommonExcelUploadModal>
            </Space>
          }
        />
      </section>
    </div>
  );
}
