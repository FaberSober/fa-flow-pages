import { flowCatagoryApi, flowProcessApi } from '@/services';
import { Flow, Flw } from '@/types';
import { ApartmentOutlined, AppstoreOutlined, FolderOutlined, FormOutlined } from '@ant-design/icons';
import { BaseDrawer, Fa, FaFlexRestLayout, FaLazyContainer, FaUtils, useApiLoading } from '@fa/ui';
import { FaIconDisplay, FolderTree, useTreeData } from '@features/fa-admin-pages/components';
import { FaFlowFormCreate, FaWorkFlow } from '@features/fa-flow-pages/components';
import { Button, Form, Segmented, Space, Splitter } from 'antd';
import { useEffect, useState } from 'react';
import { useFlowAuditContext } from '../contexts/FlowAuditContext';
import {dispatch} from 'use-bus'


export default function FlowAuditStart() {
  const { refreshCount } = useFlowAuditContext();
  const [form] = Form.useForm();

  const categoryTree = useTreeData(flowCatagoryApi);
  const [categoryId, setCategoryId] = useState<number>();
  const [flows, setFlows] = useState<Flow.FlowProcess[]>([]);
  const [selectedProcessId, setSelectedProcessId] = useState<number>();
  const [formLoading, setFormLoading] = useState<boolean>(false);

  const [tab, setTab] = useState('basic');

  useEffect(() => {
    let active = true;
    setFlows([]);
    flowProcessApi.list({
      query: { catagoryId: categoryId, processState: 1 },
      sorter: 'sort ASC',
    }).then(res => {
      if (active) setFlows(res.data);
    });
    return () => { active = false; };
  }, [categoryId]);

  function handleStart() {
    form.submit();
  }

  function handleFormSubmit(flow: Flow.FlowProcess, formValues: any, requestId: string) {
    // start flow
    return flowProcessApi.start({ processId: flow.id, processKey: flow.processKey, requestId, args: formValues }).then(res => {
      FaUtils.showResponse(res, '发起流程');
      if (res.status !== Fa.RES_CODE.OK) return false;

      // 成功后清空共享的表单实例，避免下次从其他流程发起时带入上一条记录。
      form.resetFields();
      dispatch({ type: '@@action/CLOSE_DRAWER' })
      // 成功提交审批流程后，刷新任务数量统计
      refreshCount();
      return true;
    })
  }

  const loading = useApiLoading([flowProcessApi.getUrl('start')]);
  return (
    <div className='fa-full-content'>
      <Splitter className="fa-islands-layout">
        {/* 左侧面板 */}
        <Splitter.Panel defaultSize={260} min={240} max="50%" collapsible>
          <aside className="fa-islands-sidebar" aria-label="流程分类">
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
              showTreeControls
              readOnly
            />
          </aside>
        </Splitter.Panel>

        {/* 右侧面板 */}
        <Splitter.Panel>
          <div className="fa-flex-column fa-full fa-islands-main">
            <section className="fa-full fa-islands-panel fa-p12 fa-scroll-auto-y" aria-label="可发起的流程">
            <div className='fa-gap12' style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', width: '100%' }}>
              {flows.map(flow => {
                const processModel:Flw.ProcessModel = JSON.parse(flow.modelContent);
                // get start node config
                const startNode = processModel.nodeConfig;
                return (
                  <div key={flow.id}>
                    <BaseDrawer
                      triggerDom={(
                        <button
                          type="button"
                          className="fa-card fa-hover flow-audit-process-card"
                          style={{ width: '100%', height: 100, padding: 12 }}
                          aria-pressed={selectedProcessId === flow.id}
                          onClick={() => setSelectedProcessId(flow.id)}
                        >
                          <span className="fa-h3">
                            {flow.processIcon && <><FaIconDisplay value={flow.processIcon} size={18} />{' '}</>}
                            {flow.processName}
                          </span>
                          <span className='fa-text-small fa-text-light100'>{flow.remark}</span>
                        </button>
                      )}
                      size={1000}
                      push={false}
                    >
                      <div className='fa-full-content-p12 fa-flex-column'>
                        <div className='fa-mb12'>
                          <Segmented
                            options={[
                              { label: '发起表单', value: 'basic', icon: <FormOutlined /> },
                              { label: '流程配置', value: 'workflow', icon: <ApartmentOutlined /> },
                            ]}
                            value={tab}
                            onChange={(value) => {
                              setTab(value as string);
                            }}
                          />
                        </div>

                        <FaFlexRestLayout>
                          <FaLazyContainer showCond={tab === 'basic'}>
                            <div className='fa-full-content fa-flex-column'>
                              <div className='fa-h3 fa-mb12'>发起流程：{flow.processName}</div>
                              <FaFlexRestLayout>
                                <FaFlowFormCreate
                                  form={form}
                                  flow={flow}
                                  startNode={startNode}
                                  onFormSubmit={handleFormSubmit}
                                  onLoadingChange={setFormLoading}
                                />
                              </FaFlexRestLayout>

                              <Space>
                                <Button type='primary' onClick={() => handleStart()} loading={loading || formLoading}>提交审批</Button>
                              </Space>
                            </div>
                          </FaLazyContainer>
                          <FaLazyContainer showCond={tab === 'workflow'}>
                            <FaWorkFlow flowProcess={flow} processModel={JSON.parse(flow.modelContent)} readOnly />
                          </FaLazyContainer>
                        </FaFlexRestLayout>

                      </div>
                    </BaseDrawer>
                  </div>
                )
              })}
            </div>
            </section>
          </div>
        </Splitter.Panel>
      </Splitter>
    </div>
  )
}
