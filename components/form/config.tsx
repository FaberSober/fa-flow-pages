import { Icon as MdiIcon } from '@iconify/react/offline';
import mdi from '@features/fa-admin-pages/components/icons/mdi-common.json';
import { Flow } from "@/types";

/**
 * 通用表单组件列表
 */
export const FaFormItems: Flow.FaFormItem[] = [
  {
    type: 'input',
    name: '输入框',
    icon: <MdiIcon icon={mdi['form-textbox']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'inputnumber',
    name: '数字输入',
    icon: <MdiIcon icon={mdi['numeric']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'textarea',
    name: '文本域',
    icon: <MdiIcon icon={mdi['format-align-left']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'switch',
    name: '开关',
    icon: <MdiIcon icon={mdi['toggle-switch-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'radio',
    name: '单选框',
    icon: <MdiIcon icon={mdi['radiobox-marked']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'checkbox',
    name: '复选框',
    icon: <MdiIcon icon={mdi['checkbox-marked-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'select',
    name: '下拉选择',
    icon: <MdiIcon icon={mdi['form-dropdown']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'cascader',
    name: '级联选择',
    icon: <MdiIcon icon={mdi['file-tree']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'datepicker',
    name: '日期选择',
    icon: <MdiIcon icon={mdi['calendar-check-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'timepicker',
    name: '时间选择',
    icon: <MdiIcon icon={mdi['clock-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'fileupload',
    name: '文件上传',
    icon: <MdiIcon icon={mdi['folder-upload-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'imageupload',
    name: '图片上传',
    icon: <MdiIcon icon={mdi['image-plus-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'colorpicker',
    name: '颜色选择',
    icon: <MdiIcon icon={mdi['palette-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'rating',
    name: '评分',
    icon: <MdiIcon icon={mdi['star-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'slider',
    name: '滑块',
    icon: <MdiIcon icon={mdi['tune-variant']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
  {
    type: 'richtext',
    name: '富文本',
    icon: <MdiIcon icon={mdi['format-text']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'formitem'
  },
]

/**
 * 业务表单组件列表
 */
export const FaFormItemsBiz: Flow.FaFormItem[] = [
  {
    type: 'biz_user_select',
    name: '用户选择',
    icon: <MdiIcon icon={mdi['account']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'custom'
  },
    {
    type: 'biz_dept_select',
    name: '部门选择',
    icon: <MdiIcon icon={mdi['office-building-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'custom'
  },
];

/** 需要绑定数据库的类型 */
export const FaFormItemsFieldTypes = [
  ...FaFormItems.map(i => i.type),
  ...FaFormItemsBiz.map(i => i.type),
]


/**
 * 高级表单组件列表
 */
export const FaFormItemsHigh: Flow.FaFormItem[] = [
  {
    type: 'high_subtable',
    name: '设计子表',
    icon: <MdiIcon icon={mdi['table']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'container'
  },
];


/**
 * 展示表单组件列表
 */
export const FaFormItemsDecorator: Flow.FaFormItem[] = [
  {
    type: 'deco_text',
    name: '文本',
    icon: <MdiIcon icon={mdi['text-box-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'decorator'
  },
  {
    type: 'deco_href',
    name: '超链接',
    icon: <MdiIcon icon={mdi['link-variant']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'decorator'
  },
  {
    type: 'deco_hr',
    name: '分隔线',
    icon: <MdiIcon icon={mdi['minus']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'decorator'
  },
  {
    type: 'deco_alert',
    name: '提示信息',
    icon: <MdiIcon icon={mdi['information-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'decorator'
  },
];

export const FaFormItemsDecoratorTypes = FaFormItemsDecorator.map(i => i.type)

/**
 * 容器表单组件列表
 */
export const FaFormItemsContainer: Flow.FaFormItem[] = [
  {
    type: 'container_row',
    name: '行容器',
    icon: <MdiIcon icon={mdi['view-column-outline']} className="fa-form-item-icon" aria-hidden="true" />,
    group: 'container'
  },
];

export function isContainer(type: Flow.FlowFormItemType) {
  return [
    ...FaFormItemsContainer.map(i => i.type),
    ...FaFormItemsHigh.map(i => i.type),
  ].includes(type)
}

/**
 * 所有控件类型选项列表(用于 Select 组件)
 */
export const FaFormItemTypeOptions = [
  ...FaFormItems,
  ...FaFormItemsBiz,
  ...FaFormItemsHigh,
  ...FaFormItemsDecorator,
  ...FaFormItemsContainer,
].map(item => ({
  label: item.name,
  value: item.type,
}));
