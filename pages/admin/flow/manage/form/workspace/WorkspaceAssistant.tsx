import { ArrowUpOutlined, CloseOutlined, RightOutlined, RobotOutlined } from '@ant-design/icons';
import { Button, Input } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { panelNames, panels, type Overview, type Panel } from './workspace';
import { type AssistantReply, getMockReply, suggestions } from './workspaceMock';

interface AssistantProps {
  open: boolean;
  active?: Panel;
  overview: Overview;
  onCollapse: () => void;
  onNavigate: (panel: Panel) => void;
}

interface Exchange {
  question: string;
  reply: AssistantReply;
}

export default function WorkspaceAssistant({ open, active, overview, onCollapse, onNavigate }: AssistantProps) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [input, setInput] = useState('');
  const sidebar = useRef<HTMLElement>(null);
  const chat = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [open, exchanges]);

  function send(suggestion?: string) {
    const question = suggestion ?? input.trim();
    if (!question) return;
    setExchanges(previous => [...previous, { question, reply: getMockReply(question, overview, active) }]);
    if (!suggestion) setInput('');
  }

  function openPanel(panel: Panel) {
    if (sidebar.current && getComputedStyle(sidebar.current).position === 'absolute') onCollapse();
    onNavigate(panel);
  }

  if (!open) return null;
  const summary = {
    form: `${overview.items.length} 个控件`,
    process: '关联流程',
    table: `${overview.columns.length} 列 · ${overview.queries.length} 个查询条件`,
    database: `${overview.fields.length} 个业务字段`,
  };

  return (
    <aside ref={sidebar} className="flow-workspace-assistant" aria-label="AI 设计助手">
      <div className="flow-workspace-heading">
        <span className="flow-workspace-icon"><RobotOutlined /></span>
        <strong>AI 设计助手</strong>
        <small className="flow-workspace-demo">模拟</small>
        <Button type="text" icon={<CloseOutlined />} onClick={onCollapse} aria-label="收起助手" />
      </div>
      <div className="flow-workspace-chat" ref={chat} role="log">
        <strong>想先调整哪一部分？</strong>
        <p>我可以帮你检查当前配置，或带你进入对应的编辑面板。模拟对话不会修改数据。</p>
        <div className="flow-workspace-summary">
          {panels.map(panel => (
            <button key={panel} type="button" onClick={() => openPanel(panel)}>
              <span>{panelNames[panel]}</span><small>{summary[panel]}</small><RightOutlined />
            </button>
          ))}
        </div>
        {exchanges.map(({ question, reply: { text, panel } }, index) => (
          <div key={index} className="flow-workspace-exchange">
            <div>{question}</div>
            <p>{text}</p>
            {panel && panel !== active && (
              <Button type="link" size="small" onClick={() => openPanel(panel)}>打开{panelNames[panel]}<RightOutlined /></Button>
            )}
          </div>
        ))}
      </div>
      <div className="flow-workspace-suggestions">
        {suggestions.map(text => <Button size="small" key={text} onClick={() => send(text)}>{text}</Button>)}
      </div>
      <div className="flow-workspace-composer">
        <Input.TextArea
          value={input}
          aria-label="咨询配置"
          placeholder="询问表单、审批或表格配置…"
          variant="borderless"
          autoSize={{ minRows: 2, maxRows: 5 }}
          onChange={event => setInput(event.target.value)}
          onPressEnter={event => {
            if (event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            send();
          }}
        />
        <div>
          <small>{active ? panelNames[active] : '工作台总览'}</small>
          <Button type="primary" aria-label="发送" icon={<ArrowUpOutlined />} disabled={!input.trim()} onClick={() => send()} />
        </div>
      </div>
    </aside>
  );
}
