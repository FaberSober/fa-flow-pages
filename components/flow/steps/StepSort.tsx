import {
  closestCenter, type CollisionDetection, DndContext, KeyboardSensor, type Modifier, PointerSensor, pointerWithin, useSensor, useSensors,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { HolderOutlined } from '@ant-design/icons';
import { type ReactNode, useEffect } from 'react';

// 目标行的前半段和后半段对应两个插入位置，移除原行后再计算新下标。
export function targetIndex(from: number, over: number, belowMiddle: boolean) {
  if (from === over) return from;
  const insertion = belowMiddle ? over + 1 : over;
  return from < over ? insertion - 1 : insertion;
}

const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

const stepCollision = (ids: string[]): CollisionDetection => args => {
  if (!args.pointerCoordinates) return closestCenter(args);
  const { left, width } = args.collisionRect;
  const [hit] = pointerWithin({ ...args, pointerCoordinates: { x: left + width / 2, y: args.pointerCoordinates.y } });
  if (!hit) return [];
  const { active, droppableRects, pointerCoordinates } = args;
  const rect = droppableRects.get(hit.id);
  if (!rect) return [];
  const from = ids.indexOf(String(active.id));
  const over = ids.indexOf(String(hit.id));
  const index = targetIndex(from, over, pointerCoordinates.y >= rect.top + rect.height / 2);
  return [{ id: ids[index] }];
};

interface SortProps {
  ids: string[];
  onMove: (from: number, to: number) => void;
  children: ReactNode;
}

export function StepSort({ ids, onMove, children }: SortProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: { y: 4 } } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  return (
    <DndContext sensors={sensors} modifiers={[verticalOnly]} collisionDetection={stepCollision(ids)} onDragEnd={({ active, over }) => {
      if (!over || active.id === over.id) return;
      onMove(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
    }}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>{children}</SortableContext>
    </DndContext>
  );
}

interface RowProps {
  id: string;
  name?: string;
  editable: boolean;
  selected: boolean;
  children: ReactNode;
}

export function StepRow({ id, name, editable, selected, children }: RowProps) {
  const { attributes, listeners, setActivatorNodeRef, setNodeRef, transform, transition, isDragging, isOver, activeIndex, index, active } =
    useSortable({ id, disabled: { draggable: !editable, droppable: !editable } });
  // 让排序传感器处理 Esc，避免同一次按键又收起工作台。
  useEffect(() => {
    if (!isDragging) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') event.preventDefault();
    };
    window.addEventListener('keydown', handleEscape, true);
    return () => window.removeEventListener('keydown', handleEscape, true);
  }, [isDragging]);

  return (
    <div className="flow-step-slot">
      {isOver && <div className="flow-step-target" data-direction={activeIndex < index ? 'down' : 'up'} style={{
        height: active?.rect.current.initial?.height,
        [activeIndex < index ? 'bottom' : 'top']: 0,
      }} />}
      <fieldset ref={setNodeRef} aria-label={name} className="flow-step-row" data-selected={selected} data-dragging={isDragging}
        style={{ transform: CSS.Translate.toString(transform), transition }}>
        {editable && <button type="button" ref={setActivatorNodeRef} className="flow-step-grip" title="拖动排序"
          {...attributes} {...listeners} aria-label={`拖动排序：${name}`}><HolderOutlined /></button>}
        {children}
      </fieldset>
    </div>
  );
}
