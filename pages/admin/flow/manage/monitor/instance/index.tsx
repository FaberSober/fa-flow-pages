import { BaseTree } from '@fa/ui';
import { FolderOpenOutlined } from '@ant-design/icons';
import { flowCatagoryApi } from '@features/fa-flow-pages/services';
import { Flow } from '@features/fa-flow-pages/types';
import { Button, Splitter } from 'antd';
import { useState } from 'react';
import FlwHisInstanceList from './cube/FlwHisInstanceList';

/**
 * @author xu.pengfei
 * @date 2025/8/22 16:43
 */
export default function FlowMonitorInstancePage() {
  const [viewRecord, setViewRecord] = useState<Flow.FlowCatagory>();

  function onTreeSelect(keys: any[], event: any) {
    setViewRecord(keys.length > 0 ? event.node.sourceData : undefined);
  }

  return (
    <div className="fa-full-content-p12">
      <Splitter className="fa-islands-layout">
        {/* 左侧面板 */}
        <Splitter.Panel defaultSize={260} min={240} max="50%" collapsible>
          <aside className="fa-islands-sidebar fa-relative" aria-label="流程分类导航">
            <Button
              type="text"
              icon={<FolderOpenOutlined />}
              title="显示全部分类"
              aria-pressed={!viewRecord}
              onClick={() => setViewRecord(undefined)}
              style={{
                position: 'absolute',
                top: 8,
                left: 12,
                zIndex: 1,
                maxWidth: 'calc(100% - 96px)',
                height: 30,
                paddingInline: 6,
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 600,
                color: viewRecord ? undefined : 'var(--primary-color)',
                background: viewRecord ? undefined : 'color-mix(in srgb, var(--primary-color) 10%, transparent)',
              }}
            >
              流程分类
            </Button>
            <BaseTree
              // showRoot
              rootName="全部"
              onSelect={onTreeSelect}
              selectedKeys={viewRecord ? [viewRecord.id] : []}
              // 自定义配置
              serviceName="分类"
              serviceApi={flowCatagoryApi}
              showTopAddBtn={false}
            />
          </aside>
        </Splitter.Panel>

        {/* 右侧面板 */}
        <Splitter.Panel>
          <div className="fa-flex-column fa-full fa-islands-main">
            <FlwHisInstanceList />
          </div>
        </Splitter.Panel>
      </Splitter>
    </div>
  );
}
