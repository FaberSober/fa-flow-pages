import { type Flw, FlwEnums } from '@features/fa-flow-pages/types';
import { getNodeKey } from './utils';

const { NodeType, NodeSetType } = FlwEnums;

export function createFlowNode(type: FlwEnums.NodeType.approval | FlwEnums.NodeType.cc | FlwEnums.NodeType.conditionBranch, childNode?: Flw.Node): Flw.Node {
  const base = { type, nodeKey: getNodeKey(), childNode, extendConfig: {} };
  if (type === NodeType.cc) {
    return { ...base, nodeName: '抄送人', userSelectFlag: true, nodeAssigneeList: [] };
  }
  if (type === NodeType.conditionBranch) {
    return {
      ...base, nodeName: '条件路由',
      conditionNodes: ['条件1', '默认分支'].map((nodeName, index) => ({
        nodeName, nodeKey: getNodeKey(), type: NodeType.conditionNode, priorityLevel: index + 1, conditionList: [],
      })),
    };
  }
  return {
    ...base, nodeName: '审核', setType: NodeSetType.specifyMembers, nodeAssigneeList: [],
    examineLevel: 1, directorLevel: 1, selectMode: 1, termAuto: false, term: 0, termMode: 1,
    examineMode: 1, groupStrategy: 0, passWeight: 50, directorMode: 0, remind: false,
    approveSelf: 1, rejectStrategy: 2, rejectStart: 1, extendConfig: { btnSubmitValid: true },
  };
}
