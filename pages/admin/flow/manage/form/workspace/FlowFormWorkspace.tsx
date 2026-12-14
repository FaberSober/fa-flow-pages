import type { Flow } from '@/types';
import { CompressOutlined } from '@ant-design/icons';
import { FaFormEditor } from '@features/fa-flow-pages/components';
import { useSize } from 'ahooks';
import { Button, Splitter } from 'antd';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FlowLeaveContext } from '../../deploy/cube/FlowLeaveContext';
import type { createFlowLeaveScope } from '../../deploy/cube/flowLeaveScope';
import FormTableEdit from '../cube/database/FormTableEdit';
import TableShowDesign from '../cube/table/TableShowDesign';
import FlowFormProcessManage from '../modal/FlowFormProcessManage';
import WorkspaceAssistant from './WorkspaceAssistant';
import WorkspaceOverview from './WorkspaceOverview';
import { getWorkspaceOverview, panelNames, panels, type Panel } from './workspace';
import './FlowFormWorkspace.scss';

interface WorkspaceProps {
  form: Flow.FlowForm;
  leaveScope: ReturnType<typeof createFlowLeaveScope>;
  assistantOpen: boolean;
  onCollapseAssistant: () => void;
  onChange: (config: Flow.FlowFormConfig) => void;
}

export default function FlowFormWorkspace({ form, leaveScope, assistantOpen, onCollapseAssistant, onChange }: WorkspaceProps) {
  const [active, setActive] = useState<Panel>();
  const workspace = useRef<HTMLDivElement>(null);
  const width = useSize(workspace)?.width ?? 0;
  const overlay = width <= 1095;
  const [assistantWidth, setAssistantWidth] = useState<number>();
  const ratios = useRef({ rows: '55%', top: '57%', bottom: '57%' });
  const stage = useRef<HTMLDivElement>(null);
  const transition = useRef<{ panel: Panel; from: DOMRect }>();
  const overview = getWorkspaceOverview(form);

  function navigate(next?: Panel) {
    if (next === active) return;
    void leaveScope.run(() => {
      const panel = active ?? next;
      if (panel && (!active || !next)) {
        const origin = stage.current?.querySelector(`[data-panel="${panel}"]`);
        if (origin) transition.current = { panel, from: origin.getBoundingClientRect() };
      }
      setActive(next);
    });
  }

  // 只缩放发生切换的卡片，编辑器始终按最终宽高布局。
  useLayoutEffect(() => {
    const change = transition.current;
    transition.current = undefined;
    if (!change) return;
    const { panel, from } = change;
    const target = stage.current?.querySelector<HTMLElement>(`[data-panel="${panel}"]`);
    if (!target) return;
    target.querySelector('button')?.focus({ preventScroll: true });
    if (!active) target.scrollIntoView({ block: 'nearest' });
    const to = target.getBoundingClientRect();
    if (!to.width || !to.height || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const transform = `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width}, ${from.height / to.height})`;
    const animation = target.animate([
      { transform, transformOrigin: 'top left', opacity: 0.75, zIndex: 1 },
      { transform: 'none', transformOrigin: 'top left', opacity: 1, zIndex: 1 },
    ], { duration: active ? 270 : 220, easing: 'cubic-bezier(.2,.75,.25,1)' });
    return () => animation.cancel();
  }, [active]);

  useEffect(() => {
    if (!active) return;
    function onEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !stage.current?.getClientRects().length) return;
      const target = event.target;
      if (target !== document.body && (!(target instanceof Element) || !stage.current.contains(target) || target.closest('.ant-select-open, .ant-picker-focused'))) return;
      navigate();
    }
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [active, leaveScope]);

  return (
    <FlowLeaveContext.Provider value={leaveScope}>
      <div className="flow-workspace" ref={workspace}>
        <Splitter className="flow-workspace-split" onResize={sizes => setAssistantWidth(sizes[1])}>
          <Splitter.Panel>
            <div className="flow-workspace-stage" ref={stage}>
              {active ? (
                <div className="flow-workspace-expanded" data-panel={active}>
                  <nav aria-label="切换编辑面板">
                    <Button type="text" icon={<CompressOutlined />} onClick={() => navigate()}>返回总览</Button>
                    {panels.map(panel => (
                      <Button key={panel} type="text" aria-current={panel === active ? 'page' : undefined} onClick={() => navigate(panel)}>
                        {panelNames[panel]}
                      </Button>
                    ))}
                  </nav>
                  <div className="flow-workspace-editor">
                    <div>
                      {active === 'form' && <FaFormEditor flowForm={form} config={form.config} onChange={onChange} />}
                      {active === 'process' && <FlowFormProcessManage flowForm={form} />}
                      {active === 'table' && <TableShowDesign />}
                      {active === 'database' && <FormTableEdit />}
                    </div>
                  </div>
                </div>
              ) : <WorkspaceOverview form={form} overview={overview} onExpand={navigate} ratios={ratios.current} stacked={width > 0 && width <= 780} />}
            </div>
          </Splitter.Panel>
          <Splitter.Panel
            className="flow-workspace-side"
            size={assistantOpen && !overlay ? Math.min(assistantWidth ?? Math.max(310, width / 4), width * 0.4) : 0}
            min={assistantOpen && !overlay ? 280 : 0}
            max="40%"
            resizable={assistantOpen && !overlay}
          >
            <WorkspaceAssistant
              open={assistantOpen}
              active={active}
              overview={overview}
              onCollapse={onCollapseAssistant}
              onNavigate={navigate}
            />
          </Splitter.Panel>
        </Splitter>
      </div>
    </FlowLeaveContext.Provider>
  );
}
