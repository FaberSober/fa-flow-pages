import { Input, Tag } from 'antd';
import { matchesStep, type FlowStep, type StepField } from './stepFlowModel';

interface PreviewProps {
  steps: FlowStep[];
  fields: StepField[];
  values: Record<string, string>;
  onChange: (values: Record<string, string>) => void;
}

export default function StepFlowPreview({ steps, fields, values, onChange }: PreviewProps) {
  const used = fields.filter(field => steps.some(step => step.condition?.field === field.value));
  return (
    <section className="flow-path-preview" aria-label="路径试算">
      <strong>模拟输入</strong>
      {used.map(field => (
        <label htmlFor={`trial-${field.value}`} key={field.value}>
          {field.label}
          <Input id={`trial-${field.value}`} type={field.numeric ? 'number' : 'text'} value={values[field.value] ?? ''} placeholder="请输入模拟值"
            onChange={event => onChange({ ...values, [field.value]: event.target.value })} />
        </label>
      ))}
      <div className="flow-step-path" aria-live="polite">
        {steps.map(({ node, condition }) => {
          const field = fields.find(item => item.value === condition?.field);
          const pass = condition ? matchesStep(condition, field, field && values[field.value]) : true;
          return (
            <Tag key={node.nodeKey} color={pass === undefined ? 'warning' : pass ? 'processing' : 'default'}>
              {node.nodeName}{pass === undefined ? (field ? ' · 待试算' : ' · 字段不可用') : !pass && ' · 跳过'}
            </Tag>
          );
        })}
      </div>
    </section>
  );
}
