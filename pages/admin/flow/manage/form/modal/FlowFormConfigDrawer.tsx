import { flowFormApi } from '@/services';
import { RobotOutlined } from '@ant-design/icons';
import { Fa, FaFullContentModal, FaUtils, TableActionButton, useApiLoading } from '@fa/ui';
import { Alert, Button, Modal, Space, Spin, message } from 'antd';
import { cloneDeep, isEqual } from 'lodash';
import { useMemo, useRef, useState } from 'react';
import type { Flow } from '@/types';
import { createFlowLeaveScope } from '../../deploy/cube/flowLeaveScope';
import { useFlowFormEditStore } from '../store/useFlowFormEditStore';
import FlowFormWorkspace from '../workspace/FlowFormWorkspace';


export interface FlowFormConfigDrawerProps {
  itemId: number;
  refresh?: () => void;
}

/**
 * @author xu.pengfei
 * @date 2025-12-16 16:49:56
 */
export default function FlowFormConfigDrawer({ itemId, refresh }: FlowFormConfigDrawerProps) {
  const [open, setOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const leaveScope = useMemo(() => createFlowLeaveScope(), []);
  const flowForm = useFlowFormEditStore(state => open ? state.flowForm : null);
  const { setFlowForm, clear } = useFlowFormEditStore.getState();
  const [loadError, setLoadError] = useState('');
  const saving = useApiLoading(flowFormApi.getUrl('update'));
  const requestId = useRef(0);
  const savingRef = useRef(false);
  const savedConfig = useRef<Flow.FlowFormConfig>();
  const savedTableConfig = useRef<Flow.FlowFormTableConfig>();

  function handleConfigChange(config: Flow.FlowFormConfig) {
    const latest = useFlowFormEditStore.getState().flowForm;
    if (latest && !isEqual(latest.config, config)) setFlowForm({ ...latest, config });
  }

  async function handleOpen() {
    const request = ++requestId.current;
    clear();
    setOpen(true);
    setAssistantOpen(window.matchMedia('(min-width: 1120px)').matches);
    setLoadError('');
    try {
      const res = await flowFormApi.getById(itemId);
      if (request !== requestId.current) return;
      if (res.status !== Fa.RES_CODE.OK || !res.data) { setLoadError(res.message || '加载表单失败'); return; }
      savedConfig.current = cloneDeep(res.data.config);
      savedTableConfig.current = cloneDeep(res.data.tableConfig);
      setFlowForm(res.data);
    } catch {
      if (request === requestId.current) setLoadError('加载表单失败，请重试');
    }
  }

  function closeModal() {
    ++requestId.current;
    setOpen(false);
    clear();
    refresh?.();
  }

  function handleClose() {
    void leaveScope.run(confirmFormClose);
  }

  function confirmFormClose() {
    if (savingRef.current || saving) return;
    const latest = useFlowFormEditStore.getState().flowForm;
    if (latest && (!isEqual(latest.config, savedConfig.current) || !isEqual(latest.tableConfig, savedTableConfig.current))) {
      return new Promise<void>(resolve => {
        Modal.confirm({
          title: '表单或列表配置有未保存的修改',
          content: '关闭会放弃本次表单和列表设计修改。已执行的数据库结构修改和同步不受影响。',
          okText: '放弃并关闭',
          cancelText: '继续编辑',
          onOk: () => { closeModal(); resolve(); },
          onCancel: () => { resolve(); },
          afterClose: () => { resolve(); },
        });
      });
    }
    closeModal();
    return undefined;
  }

  async function handleSave() {
    const latest = useFlowFormEditStore.getState().flowForm;
    if (!latest || savingRef.current) return;
    savingRef.current = true;
    try {
      const res = await flowFormApi.update(latest.id, { config: latest.config, tableConfig: latest.tableConfig });
      if (res.status !== Fa.RES_CODE.OK) { message.error(res.message || '保存配置失败'); return; }
      savedConfig.current = cloneDeep(latest.config);
      savedTableConfig.current = cloneDeep(latest.tableConfig);
      FaUtils.showResponse(res, '保存配置');
    } catch {
      message.error('保存配置失败，请重试');
    } finally {
      savingRef.current = false;
    }
  }

  return (
    <FaFullContentModal
      displayMode="fullscreen"
      title={<span className="flow-workspace-title" title={flowForm?.name}>{flowForm?.name || '表单工作台'}</span>}
      triggerDom={<TableActionButton>配置</TableActionButton>}
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) handleOpen();
        else handleClose();
      }}
      showOk={false}
      showCancel={false}
      headerExtra={
        <Space>
          <Button
            icon={<RobotOutlined />}
            aria-label="AI 助手"
            aria-expanded={assistantOpen}
            type={assistantOpen ? 'link' : 'default'}
            onClick={() => setAssistantOpen(value => !value)}
            disabled={!flowForm}
          >
            <span className="flow-workspace-toggle">AI 助手</span>
          </Button>
          <Button type="primary" loading={saving} onClick={handleSave} disabled={!flowForm}>保存表单配置</Button>
        </Space>
      }
    >
      {loadError && <Alert type="error" title={loadError} action={<Button onClick={handleOpen}>重试</Button>} />}
      {open && !flowForm && !loadError && <Spin />}
      {flowForm && (
        <div className="fa-full fa-tabs" style={{ pointerEvents: saving ? 'none' : undefined, opacity: saving ? 0.6 : 1 }}>
          <FlowFormWorkspace
            form={flowForm}
            onChange={handleConfigChange}
            leaveScope={leaveScope}
            assistantOpen={assistantOpen}
            onCollapseAssistant={() => setAssistantOpen(false)}
          />
        </div>
      )}
    </FaFullContentModal>
  );
}
