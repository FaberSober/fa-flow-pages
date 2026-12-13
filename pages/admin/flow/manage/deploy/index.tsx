import { AppstoreOutlined, FolderOutlined } from '@ant-design/icons';
import { FolderTree, useTreeData } from '@features/fa-admin-pages/components';
import { flowCatagoryApi } from '@features/fa-flow-pages/services';
import type { Flow } from '@features/fa-flow-pages/types';
import { Space, Splitter } from 'antd';
import { useState } from 'react';
import FlowProcessList from './cube/FlowProcessList';
import FlowCatagoryModal from './modal/FlowCatagoryModal';

/**
 * @author xu.pengfei
 * @date 2025/8/22 16:43
 */
export default function FlowDeployPage() {
  const categoryTree = useTreeData(flowCatagoryApi);
  const [categoryId, setCategoryId] = useState<number>();
  const [editor, setEditor] = useState<{ parentId: number; record?: Flow.FlowCatagory }>();
  const categoryName = categoryTree.list.find((category) => category.id === categoryId)?.name;

  return (
    <div className="fa-full-content" style={{ overflow: 'hidden' }}>
      <Splitter className="fa-full">
        {/* 左侧面板 */}
        <Splitter.Panel defaultSize={268} min={220} max="50%" collapsible style={{ overflow: 'hidden' }}>
          <aside className="fa-full" aria-label="流程分类导航">
            <FolderTree
              title={
                <Space size={6}>
                  <FolderOutlined style={{ color: 'var(--primary-color)' }} />
                  <span>流程分类</span>
                </Space>
              }
              tree={categoryTree}
              value={categoryId}
              onChange={setCategoryId}
              pinned={[{ value: undefined, label: '全部流程', icon: <AppstoreOutlined /> }]}
              itemLabel="分类"
              onCreate={(parentId) => setEditor({ parentId })}
              onEdit={(record) => setEditor({ parentId: record.parentId, record })}
              onRemoved={() => setCategoryId(undefined)}
            />
          </aside>
        </Splitter.Panel>

        {/* 右侧面板 */}
        <Splitter.Panel style={{ overflow: 'hidden' }}>
          <FlowProcessList catagoryId={categoryId} catagoryName={categoryName} />
        </Splitter.Panel>
      </Splitter>
      <FlowCatagoryModal
        title={editor?.record ? '编辑分类' : '新增分类'}
        open={Boolean(editor)}
        parentId={editor?.parentId}
        record={editor?.record}
        onCancel={() => setEditor(undefined)}
        fetchFinish={() => {
          setEditor(undefined);
          void categoryTree.reload();
        }}
      />
    </div>
  );
}
