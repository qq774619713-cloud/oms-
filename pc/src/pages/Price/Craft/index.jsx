import { useState } from 'react'
import { Table, Button, Space, Tag, Modal, message, Select } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

const calcTypes = [
  { value: 'length', label: '按长度' },
  { value: 'count', label: '按个数' },
  { value: 'area', label: '按面积' },
  { value: 'fixed', label: '固定价' },
]

const mockData = [
  { id: 'C001', code: 'GY-001', name: '门板镂铣', calcType: 'count', price: 58.00, status: 'enabled' },
  { id: 'C002', code: 'GY-002', name: '线条加工', calcType: 'length', price: 12.00, status: 'enabled' },
  { id: 'C003', code: 'GY-003', name: '打孔-普通', calcType: 'count', price: 3.50, status: 'enabled' },
  { id: 'C004', code: 'GY-004', name: '打孔-深孔', calcType: 'count', price: 8.00, status: 'enabled' },
  { id: 'C005', code: 'GY-005', name: '封边-普通', calcType: 'length', price: 5.00, status: 'enabled' },
  { id: 'C006', code: 'GY-006', name: '封边-品牌', calcType: 'length', price: 15.00, status: 'enabled' },
  { id: 'C007', code: 'GY-007', name: '喷漆-普通', calcType: 'area', price: 45.00, status: 'enabled' },
  { id: 'C008', code: 'GY-008', name: '喷漆-钢琴烤漆', calcType: 'area', price: 128.00, status: 'enabled' },
  { id: 'C009', code: 'GY-009', name: '百叶板加工', calcType: 'count', price: 25.00, status: 'disabled' },
  { id: 'C010', code: 'GY-010', name: '玻璃门加工', calcType: 'fixed', price: 188.00, status: 'enabled' },
]

export default function Craft() {
  const [data, setData] = useState(mockData)

  const columns = [
    { title: '工艺编码', dataIndex: 'code', width: 120 },
    { title: '工艺名称', dataIndex: 'name', width: 150 },
    {
      title: '算价方式',
      dataIndex: 'calcType',
      width: 120,
      render: val => {
        const type = calcTypes.find(t => t.value === val)
        return <Tag>{type?.label || val}</Tag>
      }
    },
    {
      title: '工艺单价',
      dataIndex: 'price',
      width: 120,
      render: (val, record) => {
        const type = calcTypes.find(t => t.value === record.calcType)
        const unit = type?.value === 'length' ? '元/米' : type?.value === 'area' ? '元/㎡' : type?.value === 'count' ? '元/个' : '元/项'
        return `¥${val.toFixed(2)} ${unit}`
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: val => <Tag color={val === 'enabled' ? 'success' : 'default'}>{val === 'enabled' ? '启用' : '停用'}</Tag>
    },
    {
      title: '操作',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button type="link" size="small">编辑</Button>
          <Button
            type="link"
            size="small"
            onClick={() => handleToggleStatus(record)}
          >
            {record.status === 'enabled' ? '停用' : '启用'}
          </Button>
        </Space>
      )
    }
  ]

  const handleToggleStatus = (record) => {
    const newStatus = record.status === 'enabled' ? 'disabled' : 'enabled'
    Modal.confirm({
      title: `确认${newStatus === 'enabled' ? '启用' : '停用'}该工艺？`,
      onOk: () => {
        setData(data.map(item =>
          item.id === record.id ? { ...item, status: newStatus } : item
        ))
        message.success(`已${newStatus === 'enabled' ? '启用' : '停用'}`)
      }
    })
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>工艺库管理</h2>
        <Space>
          <Button type="primary" icon={<PlusOutlined />}>新增工艺</Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        scroll={{ x: 1000, y: 'calc(100vh - 300px)' }}
        pagination={{
          total: data.length,
          pageSize: 20,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: total => `共 ${total} 条`
        }}
      />
    </div>
  )
}
