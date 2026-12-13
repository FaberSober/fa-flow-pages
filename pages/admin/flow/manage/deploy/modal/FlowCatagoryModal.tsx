import { flowCatagoryApi as api } from '@/services';
import type { Flow } from '@/types';
import { DragModal, Fa, FaUtils, useApiLoading } from '@fa/ui';
import { FlowCatagoryCascader } from '@features/fa-flow-pages/components';
import { App, Form, Input } from 'antd';

interface FlowCatagoryModalProps {
  title: string;
  open: boolean;
  parentId?: number;
  record?: Flow.FlowCatagory;
  onCancel: () => void;
  fetchFinish: () => void;
}

type CategoryFields = Pick<Flow.FlowCatagory, 'name' | 'parentId'>;

export default function FlowCatagoryModal({
  title,
  open,
  parentId = Fa.Constant.TREE_SUPER_ROOT_ID,
  record,
  onCancel,
  fetchFinish,
}: FlowCatagoryModalProps) {
  const [form] = Form.useForm<CategoryFields>();
  const { message } = App.useApp();
  const loading = useApiLoading([api.getUrl('save'), api.getUrl('update')]);

  async function onFinish(values: CategoryFields) {
    const response = record ? await api.update(record.id, { ...record, ...values }) : await api.save(values);
    if (response.status !== Fa.RES_CODE.OK) return;
    message.success(record ? '分类已更新' : '分类已新增');
    fetchFinish();
  }

  return (
    <DragModal
      title={title}
      open={open}
      destroyOnHidden
      afterOpenChange={(nextOpen) => {
        if (!nextOpen) return;
        form.resetFields();
        form.setFieldsValue({ parentId: record?.parentId ?? parentId, name: record?.name });
      }}
      onOk={() => form.submit()}
      confirmLoading={loading}
      onCancel={onCancel}
      width={700}
    >
      <Form form={form} onFinish={onFinish} {...FaUtils.formItemFullLayout}>
        <Form.Item name="parentId" label="上级节点" rules={[{ required: true }]}>
          <FlowCatagoryCascader showRoot />
        </Form.Item>
        <Form.Item name="name" label="名称" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
      </Form>
    </DragModal>
  );
}
