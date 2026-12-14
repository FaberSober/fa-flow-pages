import { type Flow, type Flw, FlwEnums } from '@features/fa-flow-pages/types';
import { hasEmptyConditions } from '../branchSemantics';
import { createFlowNode } from '../createFlowNode';

const { NodeType } = FlwEnums;
export const operators = ['==', '!=', '>', '>=', '<', '<='];
export interface FlowStep {
  node: Flw.Node;
  gateway?: Flw.Node;
  condition?: Flw.NodeExpression;
}

function isTask(node: Flw.Node) {
  return node.type === NodeType.approval || node.type === NodeType.cc;
}

function hasBranches(node: Flw.ParentNode) {
  return ['conditionNodes', 'parallelNodes', 'inclusiveNodes', 'routeNodes'].some(key => key in node);
}

// 只折叠「命中执行一个节点，否则直接汇合」的两路条件，原路由保留用于无损写回。
export function readSteps(root: Flw.Node): FlowStep[] | undefined {
  if (root.type !== NodeType.major || hasBranches(root)) return;
  const keys = new Set<string>();
  function register(node: Flw.ParentNode) {
    if (!node.nodeKey || keys.has(node.nodeKey)) return false;
    keys.add(node.nodeKey);
    return true;
  }
  if (!register(root)) return;
  const steps: FlowStep[] = [{ node: root }];
  for (let current = root.childNode; current; current = current.childNode) {
    if (!register(current)) return;
    if (current.type === NodeType.conditionBranch) {
      if (current.parallelNodes || current.inclusiveNodes || current.routeNodes || current.conditionNodes?.length !== 2) return;
      const [match, fallback] = current.conditionNodes;
      if (!register(match) || !register(fallback) || match.type !== NodeType.conditionNode || fallback.type !== NodeType.conditionNode) return;
      if (hasBranches(match) || hasBranches(fallback)) return;
      if (match.priorityLevel !== 1 || fallback.priorityLevel !== 2 || fallback.childNode || !hasEmptyConditions(fallback.conditionList)) return;
      const task = match.childNode;
      if (!task || !register(task) || !isTask(task) || task.childNode || hasBranches(task)) return;
      if (match.conditionList?.length !== 1 || match.conditionList[0].length !== 1) return;
      const condition = match.conditionList[0][0];
      if (!condition.field || !operators.includes(condition.operator ?? '') || typeof condition.value !== 'string') return;
      steps.push({ node: task, gateway: current, condition });
    } else {
      if (hasBranches(current)) return;
      if (current.type === NodeType.end && !current.childNode) return [...steps, { node: current }];
      if (!isTask(current)) return;
      steps.push({ node: current });
    }
  }
  return undefined;
}

export function writeSteps(steps: FlowStep[]): Flw.Node {
  let next = steps[steps.length - 1].node;
  for (let i = steps.length - 2; i >= 0; i--) {
    const { node, gateway, condition } = steps[i];
    if (!condition) {
      next = { ...node, childNode: next };
      continue;
    }
    const branch = gateway ?? createFlowNode(NodeType.conditionBranch);
    const [match, fallback] = branch.conditionNodes!;
    const task = { ...node };
    delete task.childNode;
    next = {
      ...branch, childNode: next,
      conditionNodes: [{ ...match, conditionList: [[condition]], childNode: task }, fallback],
    };
  }
  return next;
}

export function moveStep(steps: FlowStep[], from: number, to: number) {
  if (from <= 0 || to <= 0 || from >= steps.length - 1 || to >= steps.length - 1 || from === to) return steps;
  const reordered = [...steps];
  reordered.splice(to, 0, ...reordered.splice(from, 1));
  return reordered;
}

export interface StepField { value: string; label: string; numeric: boolean }

export function stepFields(items: Flow.FlowFormItem[]): StepField[] {
  return items.flatMap(item => {
    if (item.type === 'high_subtable') return [];
    if (item.children?.length) return stepFields(item.children);
    if (!item.name || !['inputnumber', 'input', 'textarea'].includes(item.type)) return [];
    return [{ value: item.name, label: item.label || item.name, numeric: item.type === 'inputnumber' }];
  });
}

export function matchesStep(rule: Flw.NodeExpression, field: StepField | undefined, input?: string) {
  if (!field || !input?.trim() || !rule.value?.trim()) return;
  const left = field.numeric ? Number(input) : input;
  const right = field.numeric ? Number(rule.value) : rule.value;
  if (field.numeric && (!Number.isFinite(left) || !Number.isFinite(right))) return;
  if (rule.operator === '==') return left === right;
  if (rule.operator === '!=') return left !== right;
  if (!field.numeric) return;
  switch (rule.operator) {
    case '>': return left > right;
    case '>=': return left >= right;
    case '<': return left < right;
    case '<=': return left <= right;
    default: return undefined;
  }
}
