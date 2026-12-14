import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { flowFormApi } from '@features/fa-flow-pages/services';
import { type Flw, FlwEnums } from '@features/fa-flow-pages/types';
import { Alert, Button, Popconfirm, Segmented } from 'antd';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { createFlowNode } from '../createFlowNode';
import type { ProcessModelIssue } from '../modelValidation';
import { useWorkFlowStore } from '../stores/useWorkFlowStore';
import { WorkFlowHistoryButtons } from '../WorkFlowHistory';
import { StepRow, StepSort } from './StepSort';
import StepCondition from './StepCondition';
import StepFlowPreview from './StepFlowPreview';
import { type FlowStep, moveStep, readSteps, type StepField, stepFields, writeSteps } from './stepFlowModel';
import './StepFlowEditor.scss';

const { NodeType } = FlwEnums;

function assignees(node: Flw.Node) {
  if (node.type === NodeType.end) return '';
  const people = node.nodeAssigneeList?.map(actor => actor.name).join('、');
  if (people) return people;
  if (node.type === NodeType.major) return '所有人';
  if (node.setType && node.setType !== FlwEnums.NodeSetType.specifyMembers) return FlwEnums.NodeSetTypeMap[node.setType];
  return '待配置人员';
}

export default function StepFlowEditor({ canvas, issue }: { canvas: ReactNode; issue?: ProcessModelIssue }) {
  const root = useWorkFlowStore(state => state.processModel.nodeConfig);
  const formId = useWorkFlowStore(state => state.flowProcess.formId);
  const selected = useWorkFlowStore(state => state.selectedNodeKey);
  const select = useWorkFlowStore(state => state.selectNode);
  const update = useWorkFlowStore(state => state.updateNodeConfig);
  const steps = useMemo(() => readSteps(root), [root]);
  const [canvasMode, setCanvasMode] = useState(!steps);
  const [preview, setPreview] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fields, setFields] = useState<StepField[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!formId) return;
    let active = true;
    setFields([]);
    setLoadError(false);
    flowFormApi.getById(formId).then(({ data }) => {
      if (!active) return;
      const config = data.config;
      setFields(stepFields(config?.items?.length ? config.items : Object.values(config?.formItemMap ?? {})));
    }).catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [formId, retry]);

  useEffect(() => {
    if (!steps || (issue?.nodeKey && !steps.some(step => step.node.nodeKey === issue.nodeKey))) setCanvasMode(true);
  }, [steps, issue]);

  function commit(next: FlowStep[], key: string) {
    const nodeConfig = writeSteps(next);
    update(model => { model.nodeConfig = nodeConfig; });
    select(key);
  }

  function add(type: FlwEnums.NodeType.approval | FlwEnums.NodeType.cc) {
    if (!steps) return;
    const node = createFlowNode(type);
    commit([...steps.slice(0, -1), { node }, steps[steps.length - 1]], node.nodeKey);
  }

  function move(from: number, to: number) {
    if (!steps) return;
    const next = moveStep(steps, from, to);
    if (next !== steps) commit(next, steps[from].node.nodeKey);
  }

  const showSteps = steps && !canvasMode;
  return (
    <div className="flow-step-editor">
      <div className="flow-step-toolbar">
        <Segmented value={showSteps ? 'steps' : 'canvas'} onChange={mode => setCanvasMode(mode === 'canvas')}
          options={[{ label: '步骤模式', value: 'steps', disabled: !steps }, { label: '画布模式', value: 'canvas' }]} />
        {!steps && <span>当前结构需在画布中编辑</span>}
        {showSteps && <>
          <Button type={preview ? 'primary' : 'default'} aria-pressed={preview} onClick={() => setPreview(!preview)}>路径试算</Button>
          <WorkFlowHistoryButtons />
        </>}
      </div>
      {!steps || canvasMode ? <div className="fa-flex-1 fa-relative">{canvas}</div> : (
        <div className="flow-step-list">
          {loadError && <Alert type="warning" title="读取表单字段失败" action={<Button onClick={() => setRetry(retry + 1)}>重试</Button>} />}
          {preview && <StepFlowPreview steps={steps} fields={fields} values={values} onChange={setValues} />}
          <StepSort ids={steps.map(step => step.node.nodeKey)} onMove={move}>
            {steps.map(({ node, condition }, index) => {
              const editable = index > 0 && index < steps.length - 1;
              return (
                <StepRow key={node.nodeKey} id={node.nodeKey} name={node.nodeName} editable={editable} selected={selected === node.nodeKey}>
                  <button type="button" className="flow-step-select" aria-pressed={selected === node.nodeKey} onClick={() => select(node.nodeKey)}>
                    <span>{index + 1}</span>
                    <strong>{node.nodeName || '未命名步骤'}</strong>
                    <small>{assignees(node)}</small>
                  </button>
                  {editable && <div className="flow-step-actions">
                    <StepCondition stepName={node.nodeName} fields={fields} rule={condition} onChange={rule => {
                      const next = [...steps];
                      next[index] = { ...next[index], condition: rule };
                      commit(next, node.nodeKey);
                    }} />
                    <Popconfirm title="删除此步骤及其执行条件？" onConfirm={() => commit(steps.filter(step => step.node !== node), steps[index - 1].node.nodeKey)}>
                      <Button type="text" size="small" danger aria-label="删除步骤" icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </div>}
                </StepRow>
              );
            })}
          </StepSort>
          <div className="flow-step-add">
            <Button icon={<PlusOutlined />} onClick={() => add(NodeType.approval)}>添加审批</Button>
            <Button icon={<PlusOutlined />} onClick={() => add(NodeType.cc)}>添加抄送</Button>
          </div>
        </div>
      )}
    </div>
  );
}
