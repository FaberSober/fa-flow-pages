import { ReloadOutlined } from '@ant-design/icons';
import { Fa, useApiLoading } from '@fa/ui';
import { Alert, Button, Empty, Space, Spin, Tag, Typography } from 'antd';
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flowProcessApi } from '@/services';
import { Flow, FlowEnums } from '@/types';
import FlowProcessEdit from '../../deploy/cube/FlowProcessEdit';
import { FlowLeaveContext } from '../../deploy/cube/FlowLeaveContext';
import { commitFlowRefresh } from '../../deploy/cube/flowRefresh';
import FlowProcessModal from '../../deploy/modal/FlowProcessModal';
import ProcessPreview from '../workspace/ProcessPreview';

interface FlowFormProcessManageProps {
  flowForm: Flow.FlowForm;
  preview?: boolean;
}

function getProcessState(processState: number) {
  if (processState === 1) return { text: '已启用', color: 'green' };
  if (processState === 2) return { text: '历史版本', color: 'blue' };
  return { text: '未启用', color: 'default' };
}

export default function FlowFormProcessManage({ flowForm, preview }: FlowFormProcessManageProps) {
  const [processes, setProcesses] = useState<Flow.FlowProcess[]>([]);
  const [loadError, setLoadError] = useState(false);
  const leaveScope = useContext(FlowLeaveContext);
  const requestId = useRef(0);
  const [refreshing, setRefreshing] = useState(true);
  const apiLoading = useApiLoading([flowProcessApi.getUrl('list')]);
  const loading = apiLoading || refreshing;

  const createDefaults = useMemo<Partial<Flow.FlowProcess>>(
    () => ({
      catagoryId: flowForm.catagoryId,
      formType: FlowEnums.FlowProcessFormType.CUSTOM,
      formId: flowForm.id,
      useScope: 0,
      processState: 0,
      sort: 0,
    }),
    [flowForm.catagoryId, flowForm.id],
  );

  const loadProcesses = useCallback(async () => {
    const request = ++requestId.current;
    const isCurrent = () => request === requestId.current;
    setRefreshing(true);
    setLoadError(false);
    try {
      const res = await flowProcessApi.list({ query: { formId: flowForm.id }, sorter: 'sort asc,id asc' });
      if (!isCurrent()) return;
      if (res.status !== Fa.RES_CODE.OK) {
        setLoadError(true);
        return;
      }
      const next: Flow.FlowProcess[] = (res.data || []).filter((item: Flow.FlowProcess) => item.formType === FlowEnums.FlowProcessFormType.CUSTOM && Number(item.formId) === Number(flowForm.id));
      await commitFlowRefresh(isCurrent, action => leaveScope ? leaveScope.run(action) : Promise.resolve(action()), () => setProcesses(next));
    } catch {
      if (isCurrent()) setLoadError(true);
    } finally {
      if (isCurrent()) setRefreshing(false);
    }
  }, [flowForm.id, leaveScope]);

  useEffect(() => {
    void loadProcesses();
    return () => { requestId.current++; };
  }, [loadProcesses]);

  const selected = processes.length === 1 ? processes[0] : undefined;
  const state = selected && getProcessState(selected.processState);
  const refresh = () => void loadProcesses();
  const errorAlert = loadError && (
    <Alert
      type="error"
      showIcon
      title="关联流程加载失败"
      action={<Button size="small" icon={<ReloadOutlined />} onClick={refresh}>重试</Button>}
    />
  );

  if (preview) {
    if (loading) return <div className="fa-full fa-flex-center"><Spin /></div>;
    if (errorAlert) return errorAlert;
    if (processes.length > 1) return <Alert type="warning" showIcon title="关联了多个流程，请展开处理旧配置" />;
    if (!selected) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="未关联流程，可展开添加审批" />;
    return (
      <>
        <Space>
          <Typography.Text strong>{selected.processName}</Typography.Text>
          <Tag color={state?.color}>{state?.text}</Tag>
        </Space>
        <ProcessPreview modelContent={selected.modelContent} />
      </>
    );
  }

  return (
    <div className="fa-full-content fa-flex-column fa-gap12">
      <div className="fa-flex-row-center fa-gap12">
        {state && <Tag color={state.color}>{state.text}</Tag>}
        <Typography.Text type="secondary" className="fa-flex-1">
          流程节点读取已保存的表单字段，修改字段后请先保存表单配置。
        </Typography.Text>
        <Button size="small" type="text" icon={<ReloadOutlined />} loading={loading} onClick={refresh}>刷新关联流程</Button>
      </div>
      {errorAlert}
      {selected && (
        <div className="fa-flex-1 fa-relative" style={{ minHeight: 0 }}>
          <FlowProcessEdit
            key={selected.id}
            item={selected}
            fixedFormId={flowForm.id}
            embedded
            onDefinitionSaved={() => { requestId.current++; setRefreshing(false); }}
            onSuccess={refresh}
          />
        </div>
      )}
      {!processes.length && !loadError && (
        <div className="fa-flex-1 fa-flex-center">
          {loading ? <Spin /> : (
            <Empty description="当前表单还没有关联流程">
              <FlowProcessModal addBtn title="新增关联流程" defaultValues={createDefaults} fixedFormId={flowForm.id} onCreated={refresh} />
            </Empty>
          )}
        </div>
      )}
      {processes.length > 1 && (
        <div className="fa-flex-1 fa-scroll-auto-y">
          <Alert
            type="warning"
            showIcon
            title={`该表单关联了 ${processes.length} 个流程，请先处理旧配置`}
            description="一张表单最多关联一个流程。请保留一个流程，为其他流程逐一重新关联独立申请表单。原业务数据与流程实例不会删除。"
          />
          {processes.map(item => (
            <div key={item.id} className="fa-flex-row-center fa-gap12 fa-p12 fa-border-b">
              <Typography.Text strong>{item.processName || '未命名流程'}</Typography.Text>
              <Typography.Text type="secondary">{item.processKey}</Typography.Text>
              <Tag>{getProcessState(item.processState).text}</Tag>
              <FlowProcessModal record={item} title="重新关联表单" fetchFinish={refresh}>
                <Button type="link">重新关联表单</Button>
              </FlowProcessModal>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
