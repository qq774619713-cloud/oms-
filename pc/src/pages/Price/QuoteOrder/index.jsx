import { useState } from 'react'
import { Table, Button, Space, Tag, Modal, message, Form, Select, Input, InputNumber, Card, Row, Col, Divider, Statistic } from 'antd'
import { PlusOutlined, CalculatorOutlined, SaveOutlined, ExportOutlined, CheckCircleOutlined } from '@ant-design/icons'

const products = [
  { value: 'wardrobe', label: '衣柜' },
  { value: 'cabinet', label: '橱柜' },
  { value: 'shoes_cabinet', label: '鞋柜' },
  { value: 'bookcase', label: '书柜' },
  { value: 'tv_cabinet', label: '电视柜' },
]

const materials = [
  { value: 'MT-001', label: '实木颗粒板', price: 188 },
  { value: 'MT-002', label: '中密度纤维板', price: 158 },
  { value: 'MT-003', label: '多层实木板', price: 268 },
  { value: 'MT-004', label: '禾香板', price: 228 },
  { value: 'MT-007', label: '烤漆板-白色', price: 328 },
]

const crafts = [
  { value: 'GY-001', label: '门板镂铣', price: 58, unit: '元/个' },
  { value: 'GY-002', label: '线条加工', price: 12, unit: '元/米' },
  { value: 'GY-005', label: '封边-普通', price: 5, unit: '元/米' },
  { value: 'GY-007', label: '喷漆-普通', price: 45, unit: '元/㎡' },
]

const calcTypes = [
  { value: 'count', label: '按个数', unit: '个' },
  { value: 'length', label: '按长度', unit: '米' },
  { value: 'area', label: '按面积', unit: '㎡' },
]

const discountRules = [
  { id: 'D001', name: '季度促销-衣柜系列', productName: '衣柜', sets: '5-10', discountValue: '9折', status: 'approved' },
  { id: 'D002', name: '新品上市-橱柜', productName: '橱柜', amount: '10万-30万', discountValue: '95折', status: 'approved' },
]

const mockOrders = [
  { id: 'Q20260424001', customer: '李先生', phone: '138****5678', product: '衣柜', material: '多层实木板', area: 15.5, sets: 6, originalPrice: 12800, discount: '9折', finalPrice: 11520, status: 'pending', channel: '门店A', createTime: '2026-04-24 09:30' },
  { id: 'Q20260424002', customer: '王女士', phone: '139****1234', product: '橱柜', material: '烤漆板-白色', area: 8.2, sets: 3, originalPrice: 15600, discount: '-', finalPrice: 15600, status: 'confirmed', channel: '门店B', createTime: '2026-04-24 10:15' },
  { id: 'Q20260424003', customer: '张先生', phone: '137****9876', product: '全屋定制', material: '实木颗粒板', area: 45.0, sets: 12, originalPrice: 45000, discount: '85折', finalPrice: 38250, status: 'converted', channel: '经销商', createTime: '2026-04-24 11:00' },
]

const statusMap = {
  pending: { color: 'processing', label: '待确认' },
  confirmed: { color: 'success', label: '已确认' },
  converted: { color: 'blue', label: '已转订单' },
  cancelled: { color: 'default', label: '已取消' },
}

export default function QuoteOrder() {
  const [orders, setOrders] = useState(mockOrders)
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [quoteItems, setQuoteItems] = useState([])
  const [appliedDiscount, setAppliedDiscount] = useState(null)
  const [calculatedPrice, setCalculatedPrice] = useState(0)

  const columns = [
    { title: '报价单号', dataIndex: 'id', width: 150 },
    { title: '客户', dataIndex: 'customer', width: 100 },
    { title: '联系电话', dataIndex: 'phone', width: 120 },
    { title: '产品', dataIndex: 'product', width: 100 },
    { title: '材质', dataIndex: 'material', width: 120 },
    { title: '面积', dataIndex: 'area', width: 80, render: val => `${val}㎡` },
    { title: '套数', dataIndex: 'sets', width: 60 },
    {
      title: '原价',
      dataIndex: 'originalPrice',
      width: 100,
      render: val => `¥${val.toLocaleString()}`
    },
    { title: '折扣', dataIndex: 'discount', width: 80 },
    {
      title: '报价',
      dataIndex: 'finalPrice',
      width: 120,
      render: val => <span style={{ color: '#FF6B00', fontWeight: 500 }}>¥{val.toLocaleString()}</span>
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: val => {
        const status = statusMap[val] || statusMap.pending
        return <Tag color={status.color}>{status.label}</Tag>
      }
    },
    { title: '渠道', dataIndex: 'channel', width: 80 },
    { title: '创建时间', dataIndex: 'createTime', width: 150 },
    {
      title: '操作',
      width: 180,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button type="link" size="small">查看</Button>
          <Button type="link" size="small" disabled={record.status !== 'pending'}>编辑</Button>
          {record.status === 'pending' && <Button type="link" size="small" onClick={() => handleConvert(record)}>转订单</Button>}
        </Space>
      )
    }
  ]

  const handleAdd = () => {
    setModalVisible(true)
    setQuoteItems([])
    setAppliedDiscount(null)
    setCalculatedPrice(0)
    form.resetFields()
  }

  const handleAddItem = () => {
    const product = form.getFieldValue('product')
    const material = materials.find(m => m.value === form.getFieldValue('material'))
    const craft = crafts.find(c => c.value === form.getFieldValue('craft'))
    const calcType = calcTypes.find(c => c.value === form.getFieldValue('calcType'))
    const qty = form.getFieldValue('qty') || 1

    if (!product || !material || !craft) {
      message.warning('请选择产品、材质、工艺')
      return
    }

    const newItem = {
      key: Date.now(),
      product: products.find(p => p.value === product)?.label,
      material: material.label,
      craft: craft.label,
      calcType: calcType.label,
      qty,
      unitPrice: craft.price,
      subtotal: craft.price * qty,
    }

    setQuoteItems([...quoteItems, newItem])
    calculatePrice([...quoteItems, newItem])
  }

  const calculatePrice = (items) => {
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)

    const product = form.getFieldValue('product')
    const sets = form.getFieldValue('sets') || 0

    let matchedRule = null
    for (const rule of discountRules) {
      if (rule.productName.includes(product) && rule.status === 'approved') {
        if (rule.sets) {
          const [min, max] = rule.sets.split('-').map(Number)
          if (sets >= min && sets <= max) {
            matchedRule = rule
            break
          }
        }
      }
    }

    setAppliedDiscount(matchedRule)

    let finalPrice = subtotal
    if (matchedRule) {
      const discountValue = matchedRule.discountValue
      if (discountValue.endsWith('折')) {
        finalPrice = subtotal * parseFloat(discountValue) / 10
      } else if (discountValue.startsWith('减')) {
        finalPrice = subtotal - parseFloat(discountValue.substring(1))
      }
    }

    setCalculatedPrice(finalPrice)
  }

  const handleRemoveItem = (key) => {
    const newItems = quoteItems.filter(item => item.key !== key)
    setQuoteItems(newItems)
    calculatePrice(newItems)
  }

  const handleSave = () => {
    if (quoteItems.length === 0) {
      message.warning('请添加报价明细')
      return
    }

    const newOrder = {
      id: `Q${new Date().getTime()}`,
      customer: form.getFieldValue('customer') || '客户',
      phone: form.getFieldValue('phone') || '138****0000',
      product: products.find(p => p.value === form.getFieldValue('product'))?.label || '-',
      material: materials.find(m => m.value === form.getFieldValue('material'))?.label || '-',
      area: form.getFieldValue('area') || 0,
      sets: form.getFieldValue('sets') || 0,
      originalPrice: quoteItems.reduce((sum, item) => sum + item.subtotal, 0),
      discount: appliedDiscount ? appliedDiscount.discountValue : '-',
      finalPrice: calculatedPrice,
      status: 'pending',
      channel: form.getFieldValue('channel') || '门店',
      createTime: new Date().toLocaleString(),
    }

    setOrders([newOrder, ...orders])
    setModalVisible(false)
    message.success('报价单已保存')
  }

  const handleConvert = (record) => {
    Modal.confirm({
      title: '确认转为正式订单？',
      content: '报价单将转为正式订单，进入生产流程',
      onOk: () => {
        setOrders(orders.map(item =>
          item.id === record.id ? { ...item, status: 'converted' } : item
        ))
        message.success('已转为正式订单')
      }
    })
  }

  const itemColumns = [
    { title: '产品', dataIndex: 'product', width: 100 },
    { title: '材质', dataIndex: 'material', width: 120 },
    { title: '工艺', dataIndex: 'craft', width: 120 },
    { title: '算价方式', dataIndex: 'calcType', width: 100 },
    { title: '数量', dataIndex: 'qty', width: 80 },
    { title: '单价', dataIndex: 'unitPrice', width: 100, render: val => `¥${val}` },
    { title: '小计', dataIndex: 'subtotal', width: 100, render: val => `¥${val}` },
    { title: '操作', width: 80, render: (_, record) => <Button type="link" size="small" onClick={() => handleRemoveItem(record.key)}>删除</Button> },
  ]

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>报价单管理</h2>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新建报价</Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={orders}
        rowKey="id"
        scroll={{ x: 1700, y: 'calc(100vh - 300px)' }}
        pagination={{
          total: orders.length,
          pageSize: 20,
          showSizeChanger: true,
          showTotal: total => `共 ${total} 条`
        }}
      />

      <Modal
        title="新建报价单"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        width={900}
        footer={[
          <Button key="cancel" onClick={() => setModalVisible(false)}>取消</Button>,
          <Button key="save" type="primary" icon={<SaveOutlined />} onClick={handleSave}>保存报价单</Button>,
        ]}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="customer" label="客户姓名">
                <Input placeholder="请输入客户姓名" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="phone" label="联系电话">
                <Input placeholder="请输入联系电话" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="channel" label="渠道">
                <Select placeholder="请选择渠道">
                  <Select.Option value="门店A">门店A</Select.Option>
                  <Select.Option value="门店B">门店B</Select.Option>
                  <Select.Option value="经销商">经销商</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="product" label="产品系列">
                <Select placeholder="请选择产品" onChange={() => calculatePrice(quoteItems)}>
                  {products.map(p => <Select.Option key={p.value} value={p.value}>{p.label}</Select.Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="sets" label="套数">
                <InputNumber placeholder="请输入套数" min={1} style={{ width: '100%' }} onChange={() => calculatePrice(quoteItems)} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="area" label="面积">
                <InputNumber placeholder="请输入面积" min={0} step={0.1} addonAfter="㎡" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Form>

        <Divider>报价明细</Divider>

        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Select placeholder="选择材质" style={{ width: '100%' }} onChange={(val) => {
              const m = materials.find(m => m.value === val)
              form.setFieldValue('materialPrice', m?.price)
            }}>
              {materials.map(m => <Select.Option key={m.value} value={m.value}>{m.label}</Select.Option>)}
            </Select>
          </Col>
          <Col span={6}>
            <Form.Item name="material" noStyle>
              <Select placeholder="选择工艺" style={{ width: '100%' }}>
                {crafts.map(c => <Select.Option key={c.value} value={c.value}>{c.label}（{c.unit}）</Select.Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="calcType" noStyle>
              <Select placeholder="算价方式" style={{ width: '100%' }}>
                {calcTypes.map(c => <Select.Option key={c.value} value={c.value}>{c.label}</Select.Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="qty" noStyle>
              <InputNumber placeholder="数量" min={1} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={2}>
            <Button type="primary" onClick={handleAddItem}>添加</Button>
          </Col>
        </Row>

        <Table
          columns={itemColumns}
          dataSource={quoteItems}
          rowKey="key"
          size="small"
          pagination={false}
          scroll={{ x: 700 }}
        />

        <Card size="small" style={{ marginTop: 16, background: '#fafafa' }}>
          <Row gutter={16}>
            <Col span={16}>
              {appliedDiscount && (
                <div style={{ marginBottom: 8 }}>
                  <Tag color="green">已匹配折扣规则：{appliedDiscount.name}</Tag>
                  <span style={{ marginLeft: 8 }}>折扣：{appliedDiscount.discountValue}</span>
                </div>
              )}
              {!appliedDiscount && <span style={{ color: '#999' }}>未匹配到折扣规则</span>}
            </Col>
            <Col span={8}>
              <Statistic
                title="原价合计"
                value={quoteItems.reduce((sum, item) => sum + item.subtotal, 0)}
                prefix="¥"
                style={{ textAlign: 'right' }}
              />
              <Statistic
                title="最终报价"
                value={calculatedPrice}
                prefix="¥"
                valueStyle={{ color: '#FF6B00', fontSize: 24 }}
                style={{ textAlign: 'right', marginTop: 8 }}
              />
            </Col>
          </Row>
        </Card>
      </Modal>
    </div>
  )
}
