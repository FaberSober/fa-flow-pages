import { ApartmentOutlined, CheckOutlined, MailOutlined, PlayCircleOutlined, UserOutlined } from '@ant-design/icons';
import { parseEditorModel } from '@features/fa-flow-pages/components/flow/modelValidation';
import { buildNavigationTree, type NavigationTreeItem } from '@features/fa-flow-pages/components/flow/navigationIndex';
import { findNodeContextByKey } from '@features/fa-flow-pages/components/flow/nodeLookup';
import { FlwEnums, type Flw } from '@features/fa-flow-pages/types';
import { Alert, Empty } from 'antd';

const { NodeType } = FlwEnums;

function stepIcon(type: number) {
  switch (type) {
    case NodeType.major: return <PlayCircleOutlined />;
    case NodeType.end: return <CheckOutlined />;
    case NodeType.approval: return <UserOutlined />;
    case NodeType.cc: return <MailOutlined />;
    default: return <ApartmentOutlined />;
  }
}

function stepDetail(root: Flw.Node, step: NavigationTreeItem) {
  if (step.type === NodeType.end) return null;
  if (![NodeType.major, NodeType.approval, NodeType.cc].includes(step.type)) {
    return step.name === step.typeName ? null : step.typeName;
  }
  const node = findNodeContextByKey(root, step.key)?.node;
  const people = node?.nodeAssigneeList?.map(actor => actor.name).join('、');
  if (people) return people;
  if (node?.setType) return FlwEnums.NodeSetTypeMap[node.setType];
  return step.type === NodeType.major ? '所有人' : '待配置人员';
}

function ProcessSteps({ steps, root }: { steps: NavigationTreeItem[]; root: Flw.Node }) {
  return (
    <ol className="flow-workspace-steps">
      {steps.map(step => (
        <li key={step.key}>
          <div className="flow-workspace-step">
            <span className="flow-workspace-icon">{stepIcon(step.type)}</span>
            <strong>{step.name}</strong>
            <small>{stepDetail(root, step)}</small>
          </div>
          {step.children && <ProcessSteps steps={step.children} root={root} />}
        </li>
      ))}
    </ol>
  );
}

export default function ProcessPreview({ modelContent }: { modelContent: string }) {
  const { model, error } = parseEditorModel(modelContent);
  if (!model) return <Alert type="warning" showIcon title={error} />;
  const root = model.nodeConfig as Flw.Node;
  const steps = buildNavigationTree(root);
  if (!steps.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="尚未配置节点" />;
  return <ProcessSteps steps={steps} root={root} />;
}
