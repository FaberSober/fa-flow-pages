import { FaIconDisplay } from '@features/fa-admin-pages/components';
import { useEffect } from 'react';
import {
  ReloadOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Form, Input, Modal, Select, Space, Tag } from 'antd';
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
  TableActionButton,
  FaUtils,
  useDelete,
  useDeleteByQuery,
  useTableQueryParams,
} from '@fa/ui';
import { CommonExcelUploadModal } from '@/components';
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
  const [, deleteByQuery] = useDeleteByQuery(api.removeByQuery, queryParams, fetchPageList);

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
      BaseTableUtils.genEllipsisSorterColumn('流程 Key', 'processKey', 200, sorter),
      {
        ...BaseTableUtils.genEllipsisSorterColumn('流程名称', 'processName', 150, sorter),
        render: (_, record) => record.processIcon
          ? <Space size={6}><FaIconDisplay value={record.processIcon} />{record.processName}</Space>
          : record.processName,
      },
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
      BaseTableUtils.genEllipsisSorterColumn('备注说明', 'remark', 200, sorter),
      BaseTableUtils.genSimpleSorterColumn('使用范围', 'useScope', 100, sorter),
      // BaseTableUtils.genSimpleSorterColumn('流程模型定义JSON内容', 'modelContent', 100, sorter),
      // BaseTableUtils.genSimpleSorterColumn('排序ID', 'sort', 100, sorter),
      ...BaseTableUtils.genCtrColumns(sorter),
      ...BaseTableUtils.genUpdateColumns(sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_, r) => (
          <Space size={2}>
            <BaseDrawer triggerDom={<TableActionButton>查看</TableActionButton>}>
              <FlowProcessView item={r} />
            </BaseDrawer>
            <FlowProcessEdit item={r} onSuccess={fetchPageList} triggerDom={<TableActionButton>编辑</TableActionButton>} />
            {r.processState === 1 && <TableActionButton onClick={() => handleDeactive(r.id)}>停用</TableActionButton>}
            {r.processState === 0 && <TableActionButton onClick={() => handleActive(r.id)}>启用</TableActionButton>}
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 168,
        minWidth: 168,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<Flow.FlowProcess>[];
  }

  return (
    <CompactSystemList
      title={serviceName}
      titleExtra={catagoryName && <Tag>{catagoryName}</Tag>}
      embedded
      query={
        <Form form={form} layout="inline" colon={false} className="fa-system-list-query" onFinish={setFormValues}>
          <Form.Item name="processName">
            <Input placeholder="搜索流程名称" aria-label="流程名称" prefix={<SearchOutlined />} allowClear />
          </Form.Item>
          <Form.Item name="processKey">
            <Input placeholder="搜索流程 Key" aria-label="流程 Key" allowClear />
          </Form.Item>
          <Form.Item name="processState">
            <Select
              placeholder="流程状态"
              aria-label="流程状态"
              allowClear
              options={[
                { label: '启用', value: 1 },
                { label: '停用', value: 0 },
                { label: '历史版本', value: 2 },
              ]}
            />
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
        columns={compactSystemColumns(genColumns(), ['catagoryId', 'processVersion'])}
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
        topBtns={
          <Space wrap>
            <FlowProcessModal
              addBtn
              title={`新增${serviceName}信息`}
              defaultValues={{ catagoryId }}
              fetchFinish={fetchPageList}
            />
            <ExportExcelButton exportApi={api.exportExcel} queryParams={queryParams} />
            <CommonExcelUploadModal fetchFinish={fetchPageList} apiDownloadTplExcel={api.exportTplExcel} apiImportExcel={api.importExcel} type={biz}>
              <Button icon={<UploadOutlined />}>上传</Button>
            </CommonExcelUploadModal>
          </Space>
        }
      />
    </CompactSystemList>
  );
}
