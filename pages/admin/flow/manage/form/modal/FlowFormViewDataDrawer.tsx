import type { Flow } from '@/types';
import { FaFullContentModal, TableActionButton } from '@fa/ui';
import { useState } from 'react';
import FlowFormDataTable from '../cube/data/FlowFormDataTable';
import FormSimpleTable from '../../../view/form/simpleTable/FormSimpleTable';


export interface FlowFormViewDataDrawerProps {
  item: Flow.FlowForm;
}

/**
 * @author xu.pengfei
 * @date 2025-12-19 13:44:06
 */
export default function FlowFormViewDataDrawer({ item }: FlowFormViewDataDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <span>
      <FaFullContentModal
        triggerDom={<TableActionButton>数据</TableActionButton>}
        title="查询数据"
        open={open}
        onOpenChange={setOpen}
        showOk={false}
        showCancel={false}
      >
        {open && (item.flowProcessId ? (
          <FlowFormDataTable flowForm={item} />
        ) : (
          <FormSimpleTable flowForm={item} />
        ))}
      </FaFullContentModal>
    </span>
  );
}
