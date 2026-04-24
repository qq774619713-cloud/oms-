import { useState } from 'react'
import { Table, Button, Space, Tag, Modal, message, Steps, Drawer, Form, Input, InputNumber, Select, DatePicker } from 'antd'
import { PlusOutlined, CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined } from '@ant-design/icons'

const statusMap = {
  draft: { color: 'default', label: '草稿', icon: <ClockCircleOutlined /> },
  pending: { color: 'processing', label: '待审批', icon: <ClockCircleOutlined /> },
  approved: { color: 'success', label: '已生效', icon: <CheckCircleOutlined /> },
  rejected: { color: 'error', label: '已驳回', icon: <CloseCircleOutlined /> },
  expired: { color: 'warning', label: '已失效', icon: <ClockCircleOutlined /> },
}

const discountTypes = [
  { value: 'direct', label: '直接折扣' },
  { value: '满减', label: '满减' },
  { value: '阶梯折扣', label: '阶梯折扣' },
]

const mockData = [
  {
    id: 'D001', name: '季度促销-衣柜系列', productName: '衣柜', color: '', sets: '5-10', amount: '', discountType: 'direct',
    discountValue: '9折', channel: '门店', startDate: '2026-04-01', endDate: '2026-06-30',
    status: 'approved', creator: '张产品', createTime: '2026-03-28'
  },
  {
    id: 'D002', name: '新品上市-橱柜', productName: '橱柜', color: '白色', sets: '', amount: '10万-30万', discountType: 'direct',
    discountValue: '95折', channel: '全部', startDate: '2026-04-15', endDate: '2026-05-15',
    status: 'approved', creator: '李产品', createTime: '2026-04-10'
  },
  {
    id: 'D003', name: '五一活动', productName: '全屋定制', color: '', sets: '', amount: '30万以上', discountType: '满减',
    discountValue: '减5000', channel: '门店', startDate: '2026-05-01', endDate: '2026-05-07',
    status: 'pending', creator: '王产品', createTime: '2026-04-20'
  },
  {
    id: 'D004', name: '经销商专项', productName: '全屋定制', color: '', sets: '', amount: '50万以上', discountType: 'direct',
    discountValue: '85折', channel: '经销商', startDate: '2026-04-01', endDate: '2026-12-31',
    status: 'pending', creator: '张产品', createTime: '2026-04-18'
  },
  {
    id: 'D005', name: '爆款特惠', productName: '鞋柜', color: '', sets: '', amount: '', discountType: 'direct',
    discountValue: '8折', channel: '门店', startDate: '2026-03-01', endDate: '2026-03-31',
    status: 'expired', creator: '李产品', createTime: '2026-02-25'
  },
  {
    id: 'D006', name: '样品处理', productName: '衣柜', color: '灰色', sets: '', amount: '', discountType: 'direct',
    discountValue: '7折', channel: '门店', startDate: '2026-04-01', endDate: '2026-04-20',
    status: 'rejected', creator: '王产品', createTime: '2026-04-15'
  },
]

export default function DiscountRule() {
  const [data, setData] = useState(mockData)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [form] = Form.useForm()

  const columns = [
    { title: '规则名称', dataIndex: 'name', width: 180 },
    { title: '产品名称', dataIndex: 'productName', width: 120 },
    { title: '颜色', dataIndex: 'color', width: 80, render: val => val || '-' },
    { title: '套数条件', dataIndex: 'sets', width: 100, render: val => val ? `${val}套` : '-' },
    { title: '金额条件', dataIndex: 'amount', width: 120, render: val => val || '-' },
    { title: '折扣类型', dataIndex: 'discountType', width: 100, render: val => discountTypes.find(t => t.value === val)?.label },
    { title: '折扣值', dataIndex: 'discountValue', width: 100 },
    { title: '适用渠道', dataIndex: 'channel', width: 80 },
    {
      title: '有效期',
      dataIndex: 'dateRange',
      width: 180,
      render: (_, record) => `${record.startDate} ~ ${record.endDate}`
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: val => {
        const status = statusMap[val] || statusMap.draft
        return <Tag color={status.color} icon={status.icon}>{status.label}</Tag>
      }
    },
    { title: '创建人', dataIndex: 'creator', width: 80 },
    { title: '创建时间', dataIndex: 'createTime', width: 100 },
    {
      title: '操作',
      width: 180,
      fixed: 'right',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Space>
            <Button type="link" size="small">查看</Button>
            {record.status === 'draft' && <Button type="link" size="small">编辑</Button>}
            {record.status === 'draft' && <Button type="link" size="small" onClick={() => handleSubmit(record)}>提交审批</Button>}
            {record.status === 'rejected' && <Button type="link" size="small" onClick={() => handleResubmit(record)}>重新提交</Button>}
          </Space>
        </Space>
      )
    }
  ]

  const handleSubmit = (record) => {
    Modal.confirm({
      title: '确认提交审批？',
      content: '提交后将推送至OA系统进行高层审批',
      onOk: () => {
        setData(data.map(item =>
          item.id === record.id ? { ...item, status: 'pending' } : item
        ))
        message.success('已推送OA审批')
      }
    })
  }

  const handleResubmit = (record) => {
    setData(data.map(item =>
      item.id === record.id ? { ...item, status: 'pending' } : item
    ))
    message.success('已重新推送OA审批')
  }

  const handleAdd = () => {
    setDrawerVisible(true)
    setCurrentStep(0)
    form.resetFields()
  }

  const handleNext = () => {
    form.validateFields().then(() => {
      setCurrentStep(currentStep + 1)
    })
  }

  const handleBack = () => {
    setCurrentStep(currentStep - 1)
  }

  const handleFinish = () => {
    const values = form.getFieldsValue()
    const newRule = {
      id: `D${String(data.length + 1).padStart(3, '0')}`,
      ...values,
      status: 'draft',
      creator: '当前用户',
      createTime: new Date().toISOString().split('T')[0]
    }
    setData([newRule, ...data])
    setDrawerVisible(false)
    message.success('折扣规则已保存，请提交审批')
  }

  const stepItems = [
    { title: '基本信息', description: '规则名称、产品范围' },
    { title: '条件配置', description: '套数/金额条件' },
    { title: '折扣设置', description: '折扣类型和值' },
  ]

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>折扣规则管理</h2>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增规则</Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        scroll={{ x: 1600, y: 'calc(100vh - 300px)' }}
        pagination={{
          total: data.length,
          pageSize: 20,
          showSizeChanger: true,
          showTotal: total => `共 ${total} 条`
        }}
      />

      <Drawer
        title="新增折扣规则"
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={600}
        footer={
          <div style={{ textAlign: 'right' }}>
            <Space>
              {currentStep > 0 && <Button onClick={handleBack}>上一步</Button>}
              {currentStep < 2 && <Button type="primary" onClick={handleNext}>下一步</Button>}
              {currentStep === 2 && <Button type="primary" onClick={handleFinish}>完成</Button>}
            </Space>
          </div>
        }
      >
        <Steps current={currentStep} items={stepItems} style={{ marginBottom: 24 }} />

        {currentStep === 0 && (
          <Form form={form} layout="vertical">
            <Form.Item name="name" label="规则名称" rules={[{ required: true, message: '请输入规则名称' }]}>
              <Input placeholder="如：季度促销-衣柜系列" />
            </Form.Item>
            <Form.Item name="productName" label="产品名称" rules={[{ required: true, message: '请输入产品名称' }]}>
              <Input placeholder="如：衣柜、橱柜、全屋定制" />
            </Form.Item>
            <Form.Item name="color" label="颜色">
              <Input placeholder="留空表示不限颜色" />
            </Form.Item>
            <Form.Item name="channel" label="适用渠道" initialValue="全部">
              <Select>
                <Select.Option value="全部">全部</Select.Option>
                <Select.Option value="门店">门店</Select.Option>
                <Select.Option value="经销商">经销商</Select.Option>
                <Select.Option value="工程">工程</Select.Option>
              </Select>
            </Form.Item>
          </Form>
        )}

        {currentStep === 1 && (
          <Form form={form} layout="vertical">
            <Form.Item label="套数条件">
              <Space>
                <Form.Item name={['sets', 'min']} noStyle>
                  <InputNumber placeholder="最小套数" style={{ width: 100 }} />
                </Form.Item>
                <span>至</span>
                <Form.Item name={['sets', 'max']} noStyle>
                  <InputNumber placeholder="最大套数" style={{ width: 100 }} />
                </Form.Item>
                <span>套</span>
              </Space>
            </Form.Item>
            <Form.Item label="订单金额条件">
              <Space>
                <Form.Item name={['amount', 'min']} noStyle>
                  <InputNumber placeholder="最小金额" style={{ width: 100 }} addonAfter="万" />
                </Form.Item>
                <span>至</span>
                <Form.Item name={['amount', 'max']} noStyle>
                  <InputNumber placeholder="最大金额" style={{ width: 100 }} addonAfter="万" />
                </Form.Item>
              </Space>
            </Form.Item>
            <Form.Item name="dateRange" label="有效期" rules={[{ required: true, message: '请选择有效期' }]}>
              <DatePicker.RangePicker style={{ width: '100%' }} />
            </Form.Item>
          </Form>
        )}

        {currentStep === 2 && (
          <Form form={form} layout="vertical">
            <Form.Item name="discountType" label="折扣类型" rules={[{ required: true, message: '请选择折扣类型' }]}>
              <Select placeholder="请选择折扣类型">
                <Select.Option value="direct">直接折扣</Select.Option>
                <Select.Option value="满减">满减</Select.Option>
                <Select.Option value="阶梯折扣">阶梯折扣</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="discountValue" label="折扣值" rules={[{ required: true, message: '请输入折扣值' }]}>
              <Input placeholder="如：9折、85折、减5000" />
            </Form.Item>
          </Form>
        )}
      </Drawer>
    </div>
  )
}
