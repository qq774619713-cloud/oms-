import { useState } from 'react'
import { Table, Button, Space, Tag, Modal, message, Tabs, Form, Input, InputNumber, Select, Switch } from 'antd'

const calcTypeRules = [
  { id: 'CTR001', calcType: 'length', unit: '米', unitPrice: 50, description: '按长度计算，适用于线条类工艺', status: true },
  { id: 'CTR002', calcType: 'count', unit: '个', unitPrice: 15, description: '按个数计算，适用于打孔、镂铣等', status: true },
  { id: 'CTR003', calcType: 'area', unit: '㎡', unitPrice: 280, description: '按面积计算，适用于喷漆、覆膜等', status: true },
  { id: 'CTR004', calcType: 'fixed', unit: '项', unitPrice: 188, description: '固定价格，适用于整单加工', status: false },
]

const channelPrices = [
  { id: 'CP001', productName: '衣柜', material: '实木颗粒板', storePrice: 188, dealerPrice: 168, engineeringPrice: 158 },
  { id: 'CP002', productName: '衣柜', material: '多层实木板', storePrice: 268, dealerPrice: 248, engineeringPrice: 228 },
  { id: 'CP003', productName: '橱柜', material: '烤漆板-白色', storePrice: 328, dealerPrice: 308, engineeringPrice: 288 },
  { id: 'CP004', productName: '鞋柜', material: '中密度纤维板', storePrice: 158, dealerPrice: 138, engineeringPrice: 128 },
  { id: 'CP005', productName: '书柜', material: '实木颗粒板', storePrice: 198, dealerPrice: 178, engineeringPrice: 158 },
]

const coefficientRules = [
  { id: 'CF001', type: 'size', name: '尺寸超限系数', formula: '超出标准尺寸10%以上时', multiplier: 1.2, status: true },
  { id: 'CF002', type: 'complexity', name: '复杂度系数', formula: '根据花色/工艺复杂度', multiplier: 1.1, status: true },
  { id: 'CF003', type: 'batch', name: '批量系数', formula: '订单套数≥10套', multiplier: 0.95, status: true },
  { id: 'CF004', type: 'rush', name: '加急系数', formula: '交期≤7天', multiplier: 1.3, status: false },
]

const comboRules = [
  { id: 'CB001', name: '套餐报价-经济型', products: '衣柜+鞋柜+电视柜', materials: '实木颗粒板', price: 28800, status: true },
  { id: 'CB002', name: '套餐报价-标准型', products: '衣柜+橱柜+鞋柜', materials: '多层实木板', price: 48800, status: true },
  { id: 'CB003', name: '套餐报价-高端型', products: '全屋定制', materials: '烤漆板', price: 88800, status: true },
]

const calcTypeColumns = [
  { title: '算价方式', dataIndex: 'calcType', width: 120 },
  { title: '单位', dataIndex: 'unit', width: 80 },
  { title: '默认单价', dataIndex: 'unitPrice', width: 120, render: val => `¥${val}` },
  { title: '说明', dataIndex: 'description', width: 300 },
  {
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: val => <Tag color={val ? 'success' : 'default'}>{val ? '启用' : '停用'}</Tag>
  },
  {
    title: '操作',
    width: 100,
    render: () => <Button type="link" size="small">编辑</Button>
  }
]

const channelPriceColumns = [
  { title: '产品', dataIndex: 'productName', width: 100 },
  { title: '材质', dataIndex: 'material', width: 120 },
  { title: '门店价', dataIndex: 'storePrice', width: 100, render: val => `¥${val}` },
  { title: '经销商价', dataIndex: 'dealerPrice', width: 100, render: val => `¥${val}` },
  { title: '工程价', dataIndex: 'engineeringPrice', width: 100, render: val => `¥${val}` },
  {
    title: '操作',
    width: 100,
    render: () => <Button type="link" size="small">编辑</Button>
  }
]

const coefficientColumns = [
  { title: '系数类型', dataIndex: 'type', width: 100, render: val => ({ size: '尺寸', complexity: '复杂度', batch: '批量', rush: '加急' }[val] || val) },
  { title: '名称', dataIndex: 'name', width: 150 },
  { title: '计算规则', dataIndex: 'formula', width: 200 },
  { title: '系数值', dataIndex: 'multiplier', width: 100, render: val => `×${val}` },
  {
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: val => <Tag color={val ? 'success' : 'default'}>{val ? '启用' : '停用'}</Tag>
  },
  {
    title: '操作',
    width: 100,
    render: () => <Button type="link" size="small">编辑</Button>
  }
]

const comboColumns = [
  { title: '套餐名称', dataIndex: 'name', width: 180 },
  { title: '包含产品', dataIndex: 'products', width: 200 },
  { title: '材质要求', dataIndex: 'materials', width: 120 },
  { title: '套餐价格', dataIndex: 'price', width: 120, render: val => `¥${val.toLocaleString()}` },
  {
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: val => <Tag color={val ? 'success' : 'default'}>{val ? '启用' : '停用'}</Tag>
  },
  {
    title: '操作',
    width: 100,
    render: () => <Button type="link" size="small">编辑</Button>
  }
]

export default function PriceRule() {
  const [calcTypeData, setCalcTypeData] = useState(calcTypeRules)
  const [channelData, setChannelData] = useState(channelPrices)
  const [coeffData, setCoeffData] = useState(coefficientRules)
  const [comboData, setComboData] = useState(comboRules)

  const handleToggle = (record, setData) => {
    Modal.confirm({
      title: `确认${record.status ? '停用' : '启用'}该规则？`,
      onOk: () => {
        setData(data => data.map(item =>
          item.id === record.id ? { ...item, status: !item.status } : item
        ))
        message.success(`已${record.status ? '停用' : '启用'}`)
      }
    })
  }

  const tabItems = [
    {
      key: 'calcType',
      label: '算价方式',
      children: (
        <div>
          <div style={{ marginBottom: 16 }}>
            <Space>
              <Button type="primary">新增算价方式</Button>
            </Space>
          </div>
          <Table
            columns={calcTypeColumns}
            dataSource={calcTypeData}
            rowKey="id"
            pagination={false}
          />
        </div>
      )
    },
    {
      key: 'channel',
      label: '渠道定价',
      children: (
        <div>
          <div style={{ marginBottom: 16 }}>
            <Space>
              <Button type="primary">新增渠道定价</Button>
              <Button>批量导入</Button>
            </Space>
          </div>
          <Table
            columns={channelPriceColumns}
            dataSource={channelData}
            rowKey="id"
            scroll={{ x: 600 }}
            pagination={false}
          />
        </div>
      )
    },
    {
      key: 'coefficient',
      label: '系数管理',
      children: (
        <div>
          <div style={{ marginBottom: 16 }}>
            <Space>
              <Button type="primary">新增系数</Button>
            </Space>
          </div>
          <Table
            columns={coefficientColumns}
            dataSource={coeffData}
            rowKey="id"
            pagination={false}
          />
        </div>
      )
    },
    {
      key: 'combo',
      label: '组合报价',
      children: (
        <div>
          <div style={{ marginBottom: 16 }}>
            <Space>
              <Button type="primary">新增套餐</Button>
            </Space>
          </div>
          <Table
            columns={comboColumns}
            dataSource={comboData}
            rowKey="id"
            pagination={false}
          />
        </div>
      )
    }
  ]

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>价格规则配置</h2>
      <Tabs items={tabItems} />
    </div>
  )
}
