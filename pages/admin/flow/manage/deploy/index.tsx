import { BaseTree } from '@fa/ui';
import { flowCatagoryApi } from '@features/fa-flow-pages/services';
import { Flow } from '@features/fa-flow-pages/types';
import { Splitter } from 'antd';
import { useState } from 'react';
import FlowProcessList from './cube/FlowProcessList';
import FlowCatagoryModal from './modal/FlowCatagoryModal';

/**
 * @author xu.pengfei
 * @date 2025/8/22 16:43
 */
export default function FlowDeployPage() {
  const [viewRecord, setViewRecord] = useState<Flow.FlowCatagory>();

  function onTreeSelect(keys: any[], event: any) {
    setViewRecord(keys.length > 0 ? event.node.sourceData : undefined);
  }

  function onAfterDelItem() {
    setViewRecord(undefined);
  }

  return (
    <div className="fa-full-content-p12">
      <Splitter className="fa-islands-layout">
        {/* 左侧面板 */}
        <Splitter.Panel defaultSize={260} min={240} max="50%" collapsible>
          <aside className="fa-islands-sidebar" aria-label="流程分类导航">
            <BaseTree
              // showRoot
              rootName="全部"
              showOprBtn
              onSelect={onTreeSelect}
              onAfterDelItem={onAfterDelItem}
              // 自定义配置
              serviceName="分类"
              ServiceModal={FlowCatagoryModal}
              serviceApi={flowCatagoryApi}
            />
          </aside>
        </Splitter.Panel>

        {/* 右侧面板 */}
        <Splitter.Panel>
          <div className="fa-flex-column fa-full fa-islands-main">
            <FlowProcessList catagoryId={viewRecord?.id} catagoryName={viewRecord?.name} />
          </div>
        </Splitter.Panel>
      </Splitter>
    </div>
  );
}
