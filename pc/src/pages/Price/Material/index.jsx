import { useState } from 'react'
import { Table, Button, Space, Tag, Modal, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

const mockData = [
  { id: 'M001', code: 'MT-001', name: '实木颗粒板', spec: '1220*2440*18mm', unit: '张', price: 188.00, status: 'enabled', source: 'PDM' },
  { id: 'M002', code: 'MT-002', name: '中密度纤维板', spec: '1220*2440*15mm', unit: '张', price: 158.00, status: 'enabled', source: 'PDM' },
  { id: 'M003', code: 'MT-003', name: '多层实木板', spec: '1220*2440*18mm', unit: '张', price: 268.00, status: 'enabled', source: 'PDM' },
  { id: 'M004', code: 'MT-004', name: '禾香板', spec: '1220*2440*18mm', unit: '张', price: 228.00, status: 'enabled', source: 'PDM' },
  { id: 'M005', code: 'MT-005', name: '欧松板', spec: '1220*2440*18mm', unit: '张', price: 298.00, status: 'disabled', source: 'PDM' },
  { id: 'M006', code: 'MT-006', name: 'PVC覆膜板', spec: '1220*2440*18mm', unit: '张', price: 198.00, status: 'enabled', source: '本地' },
  { id: 'M007', code: 'MT-007', name: '烤漆板-白色', spec: '1220*2440*18mm', unit: '张', price: 328.00, status: 'enabled', source: '本地' },
  { id: 'M008', code: 'MT-008', name: '烤漆板-灰色', spec: '1220*2440*18mm', unit: '张', price: 348.00, status: 'enabled', source: '本地' },
]

export default function Material() {
  const [data, setData] = useState(mockData)

  const columns = [
    { title: '材质编码', dataIndex: 'code', width: 120 },
    { title: '材质名称', dataIndex: 'name', width: 150 },
    { title: '规格', dataIndex: 'spec', width: 180 },
    { title: '单位', dataIndex: 'unit', width: 80 },
    { title: '单价（元）', dataIndex: 'price', width: 120, render: val => `¥${val.toFixed(2)}` },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: val => <Tag color={val === 'enabled' ? 'success' : 'default'}>{val === 'enabled' ? '启用' : '停用'}</Tag>
    },
    {
      title: '数据来源',
      dataIndex: 'source',
      width: 100,
      render: val => <Tag color="blue">{val}</Tag>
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
      title: `确认${newStatus === 'enabled' ? '启用' : '停用'}该材质？`,
      onOk: () => {
        setData(data.map(item =>
          item.id === record.id ? { ...item, status: newStatus } : item
        ))
        message.success(`已${newStatus === 'enabled' ? '启用' : '停用'}`)
      }
    })
  }

  const handleSyncPDM = () => {
    message.loading({ content: '正在从PDM同步数据...', key: 'sync' })
    setTimeout(() => {
      message.success({ content: '同步成功！新增3条，更新5条', key: 'sync' })
    }, 1500)
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>材质库管理</h2>
        <Space>
          <Button type="primary" icon={<PlusOutlined />}>新增材质</Button>
          <Button onClick={handleSyncPDM}>从PDM同步</Button>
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
