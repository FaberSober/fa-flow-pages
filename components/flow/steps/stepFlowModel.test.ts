import { type Flw, FlwEnums } from '@features/fa-flow-pages/types';
import { describe, expect, it, vi } from 'vitest';
import { flowSaveSnapshot } from '../../../pages/admin/flow/manage/deploy/cube/flowSaveSnapshot';
import { createFlowNode } from '../createFlowNode';
import { parseEditorModel, validateProcessModelContent } from '../modelValidation';
import { matchesStep, moveStep, readSteps, stepFields, writeSteps } from './stepFlowModel';

vi.mock('../utils', () => ({ getNodeKey: () => crypto.randomUUID() }));

const { NodeType } = FlwEnums;
const start: Flw.Node = { nodeKey: 'start', nodeName: '发起人', type: NodeType.major };
const end: Flw.Node = { nodeKey: 'end', nodeName: '结束', type: NodeType.end };
const approval = { ...createFlowNode(NodeType.approval), nodeAssigneeList: [{ id: '1', name: '主管' }] };
const cc = { ...createFlowNode(NodeType.cc), nodeAssigneeList: [{ id: '2', name: '人事' }] };
const rule = { label: '请假天数', field: 'days', operator: '>', value: '3' };
const field = { label: '请假天数', value: 'days', numeric: true };
const steps = [{ node: start }, { node: approval, condition: rule }, { node: cc }, { node: end }];

describe('步骤与画布共用模型', () => {
  it('顺序审批、抄送、删除和端点保护', () => {
    const linear = steps.map(({ node }) => ({ node }));
    const root = writeSteps(linear);
    expect(writeSteps(readSteps(root)!)).toEqual(root);
    expect(moveStep(linear, 0, 1)).toBe(linear);
    expect(moveStep(linear, 1, 3)).toBe(linear);
    expect(writeSteps(linear.filter(item => item.node !== approval)).childNode?.nodeKey).toBe(cc.nodeKey);
    expect(writeSteps([linear[0], linear[3]])).toEqual({ ...start, childNode: end });
  });

  it('条件审批通过现有校验，保存格式重开并重排后保留路由、人员与扩展', () => {
    const root = writeSteps(steps);
    const content = JSON.stringify({ name: '请假', key: 'leave', nodeConfig: root });
    expect(validateProcessModelContent(content, 'leave').errors).toEqual([]);
    const data = { id: 1, modelContent: content, processKey: 'leave' };
    const saved = JSON.parse(flowSaveSnapshot(data));
    expect(saved.modelContent).toBe(content);
    const reopened = parseEditorModel(saved.modelContent).model!.nodeConfig as Flw.Node;
    const parsed = readSteps(reopened)!;
    expect(writeSteps(parsed)).toEqual(root);
    const moved = readSteps(writeSteps(moveStep(parsed, 1, 2)))!;
    expect(moved[2].gateway?.nodeKey).toBe(root.childNode?.nodeKey);
    expect(moved[2].gateway?.conditionNodes).toEqual(root.childNode?.conditionNodes);
    expect(moved[2].node).toEqual(approval);
    expect(moved[1].node.nodeKey).toBe(cc.nodeKey);
    expect(writeSteps(parsed.map(step => ({ ...step, condition: undefined }))).childNode?.type).toBe(NodeType.approval);
  });

  it('拒绝多节点条件、嵌套、默认路径有任务、并行、包容和重复标识', () => {
    const branch = writeSteps(steps).childNode!;
    for (const childNode of [cc, branch]) {
      for (const index of [0, 1]) {
        const copy = structuredClone(branch);
        if (index === 0) copy.conditionNodes![0].childNode!.childNode = childNode;
        else copy.conditionNodes![1].childNode = childNode;
        expect(readSteps({ ...start, childNode: copy })).toBeUndefined();
      }
    }
    for (const type of [NodeType.parallelBranch, NodeType.inclusiveBranch, NodeType.routeBranch]) {
      expect(readSteps({ ...start, childNode: { ...branch, type } })).toBeUndefined();
    }
    const nested = structuredClone(branch);
    Object.assign(nested.conditionNodes![1], { parallelNodes: [cc] });
    expect(readSteps({ ...start, childNode: nested })).toBeUndefined();
    expect(readSteps({ ...start, childNode: { ...end, nodeKey: 'start' } })).toBeUndefined();
  });
});

describe('路径试算', () => {
  it('3 天走默认分支，4 天执行额外审批，缺值不猜测', () => {
    expect(matchesStep(rule, field, '3')).toBe(false);
    expect(matchesStep(rule, field, '4')).toBe(true);
    expect(matchesStep(rule, field, '10')).toBe(true);
    expect(matchesStep(rule, field, '')).toBeUndefined();
    expect(matchesStep(rule, undefined, '4')).toBeUndefined();
    expect(matchesStep({ ...rule, operator: '>=' }, field, '3')).toBe(true);
    expect(matchesStep({ ...rule, operator: '==' }, { ...field, numeric: false }, '03')).toBe(false);
  });

  it('使用表单绑定名并排除子表', () => {
    const item = { id: 'a', label: '请假天数', name: 'days', type: 'inputnumber' } as const;
    expect(stepFields([item, { id: 'sub', type: 'high_subtable', children: [item] }])).toEqual([field]);
  });
});
