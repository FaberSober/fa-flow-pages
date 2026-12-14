import type { Flw } from '@features/fa-flow-pages/types';
import { Button, Input, Popover, Select } from 'antd';
import { useState } from 'react';
import { operators, type StepField } from './stepFlowModel';

const labels: Record<string, string> = {
  '==': '等于', '!=': '不等于', '>': '大于', '>=': '大于等于', '<': '小于', '<=': '小于等于',
};

interface Props {
  stepName?: string;
  rule?: Flw.NodeExpression;
  fields: StepField[];
  onChange: (rule?: Flw.NodeExpression) => void;
}

export default function StepCondition({ stepName, rule, fields, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Flw.NodeExpression>({});
  const field = fields.find(item => item.value === draft.field);
  const choices = field?.numeric ? operators : ['==', '!='];
  const valid = field && choices.includes(draft.operator ?? '') && draft.value?.trim() &&
    (!field.numeric || Number.isFinite(Number(draft.value)));
  function apply(next?: Flw.NodeExpression) {
    setOpen(false);
    onChange(next);
  }
  return (
    <Popover trigger="click" placement="bottomRight" title="执行条件" open={open} onOpenChange={visible => {
      if (visible) setDraft(rule ?? {});
      setOpen(visible);
    }} content={
      <div className="flow-step-condition">
        <Select aria-label="表单字段" options={fields} placeholder="选择字段" value={draft.field}
          notFoundContent="请先保存数字或文本字段"
          onChange={value => {
            const item = fields.find(option => option.value === value)!;
            setDraft({ ...draft, field: value, label: item.label, operator: item.numeric ? '>' : '==', value: '' });
          }} />
        <Select aria-label="判断方式" value={draft.operator} disabled={!field} placeholder="判断方式"
          options={choices.map(value => ({ value, label: labels[value] }))}
          onChange={operator => setDraft({ ...draft, operator })} />
        <Input aria-label="比较值" type={field?.numeric ? 'number' : 'text'} disabled={!field} placeholder="比较值"
          value={draft.value ?? ''} onChange={event => setDraft({ ...draft, value: event.target.value })}
          onPressEnter={event => { if (valid && !event.nativeEvent.isComposing) apply(draft); }} />
        <div className="flow-condition-preview" aria-live="polite">
          {valid ? <>仅当 <strong>{field.label} {labels[draft.operator!]} {draft.value}</strong> 时，执行「{stepName || '当前步骤'}」。</>
            : '满足条件时执行此步骤，否则跳过。'}
        </div>
        <div className="flow-condition-footer">
          {rule && <Button type="text" danger onClick={() => apply()}>移除条件</Button>}
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button type="primary" disabled={!valid} onClick={() => apply(draft)}>应用条件</Button>
        </div>
      </div>
    }>
      <Button data-condition-summary={!!rule} size="small" type={rule ? 'link' : 'text'}>
        {rule ? `${rule.label || rule.field} ${labels[rule.operator!]} ${rule.value}` : '设置条件'}
      </Button>
    </Popover>
  );
}
