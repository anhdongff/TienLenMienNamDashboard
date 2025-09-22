import React, { useRef, useState } from 'react';
import { ProTable, ProColumns, ActionType } from '@ant-design/pro-components';
import { Select, message, Tag, Space, Button, Tooltip } from 'antd';
import { EyeOutlined, BankOutlined, MobileOutlined } from '@ant-design/icons';
import { request } from '@umijs/max';

interface Transaction {
  id: string;
  userId: string;
  username: string;
  amount: number;
  type: 'deposit' | 'withdraw';
  status: 'pending' | 'completed' | 'failed';
  roomType: string;
  method: string;
  datetime: string;
  bankInfo?: string;
  note?: string;
}

const Finance: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const actionRef = useRef<ActionType | null>(null);

  // Hàm gọi API lấy danh sách giao dịch
  const fetchTransactions = async (params: any) => {
    try {
      setLoading(true);
      
      // Gọi API mock
      const response = await request('/api/dashboard/transactions', {
        params: {
          page: params.current || 1,
          pageSize: params.pageSize || 10,
          type: params.type,
          status: params.status,
          method: params.method,
          startDate: params.startDate,
          endDate: params.endDate,
        },
      });

      setLoading(false);

      if (response.success) {
        return {
          data: response.data,
          success: true,
          total: response.data.length, // Mock API trả về tất cả, thực tế sẽ có total từ API
        };
      } else {
        message.error('Không thể tải dữ liệu giao dịch');
        return { success: false, data: [], total: 0 };
      }
    } catch (error) {
      setLoading(false);
      message.error('Lỗi kết nối API');
      console.error('API Error:', error);
      return { success: false, data: [], total: 0 };
    }
  };

  // Hàm cập nhật trạng thái giao dịch
  const updateTransactionStatus = async (
    id: string, 
    newStatus: 'pending' | 'completed' | 'failed'
  ) => {
    try {
      // Gọi API cập nhật trạng thái
      const response = await request(`/api/dashboard/transactions/${id}/status`, {
        method: 'PUT',
        data: { status: newStatus },
      });

      if (response.success) {
        message.success('Cập nhật trạng thái thành công');
        return true;
      } else {
        message.error('Không thể cập nhật trạng thái');
        return false;
      }
    } catch (error) {
      message.error('Lỗi khi cập nhật trạng thái');
      console.error('Update Error:', error);
      return false;
    }
  };

  // Hàm xem chi tiết giao dịch
  const viewTransactionDetail = (record: Transaction) => {
    // Hiển thị modal chi tiết (có thể implement sau)
    message.info(`Xem chi tiết giao dịch ${record.id}`);
  };

  // Render phương thức thanh toán
  const renderPaymentMethod = (method: string) => {
    const methodConfig = {
      bank_transfer: { color: 'blue', icon: <BankOutlined />, text: 'Chuyển khoản' },
      momo: { color: 'pink', icon: <MobileOutlined />, text: 'MoMo' },
      zalopay: { color: 'orange', icon: <MobileOutlined />, text: 'ZaloPay' },
      cash: { color: 'green', icon: <BankOutlined />, text: 'Tiền mặt' },
    };

    const config = methodConfig[method as keyof typeof methodConfig] || {
      color: 'default',
      icon: null,
      text: method
    };

    return (
      <Tag color={config.color} icon={config.icon}>
        {config.text}
      </Tag>
    );
  };

  // Cấu hình cột cho ProTable
  const columns: ProColumns<Transaction>[] = [
    {
      title: 'Mã GD',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      copyable: true,
      ellipsis: true,
    },
    {
      title: 'Người chơi',
      dataIndex: 'username',
      key: 'username',
      width: 130,
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{record.username}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            ID: {record.userId}
          </div>
        </div>
      ),
    },
    {
      title: 'Loại GD',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (_, record) => (
        <Tag color={record.type === 'deposit' ? 'green' : 'orange'}>
          {record.type === 'deposit' ? 'Nạp tiền' : 'Rút tiền'}
        </Tag>
      ),
      valueEnum: {
        deposit: { text: 'Nạp tiền', status: 'Success' },
        withdraw: { text: 'Rút tiền', status: 'Warning' },
      },
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (_, record) => (
        <span 
          style={{ 
            fontWeight: 'bold',
            color: record.type === 'deposit' ? '#52c41a' : '#fa8c16'
          }}
        >
          {record.type === 'deposit' ? '+' : '-'}
          {new Intl.NumberFormat('vi-VN').format(record.amount)} VNĐ
        </span>
      ),
      sorter: true,
    },
    {
      title: 'Phòng chơi',
      dataIndex: 'roomType',
      key: 'roomType',
      width: 110,
      render: (_, record) => {
        const colors = {
          'Beginner': 'cyan',
          'Normal': 'blue', 
          'VIP': 'purple',
          'Premium': 'gold'
        };
        return (
          <Tag color={colors[record.roomType as keyof typeof colors] || 'default'}>
            {record.roomType}
          </Tag>
        );
      },
      valueEnum: {
        'Beginner': { text: 'Tập chơi', status: 'Default' },
        'Normal': { text: 'Thường', status: 'Processing' },
        'VIP': { text: 'VIP', status: 'Success' },
        'Premium': { text: 'Cao cấp', status: 'Warning' },
      },
    },
    {
      title: 'Phương thức',
      dataIndex: 'method',
      key: 'method',
      width: 120,
      render: (_, record) => renderPaymentMethod(record.method),
      valueEnum: {
        bank_transfer: { text: 'Chuyển khoản', status: 'Default' },
        momo: { text: 'MoMo', status: 'Processing' },
        zalopay: { text: 'ZaloPay', status: 'Warning' },
        cash: { text: 'Tiền mặt', status: 'Success' },
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (_, record) => {
        const statusConfig = {
          pending: { color: 'processing', text: 'Đang xử lý' },
          completed: { color: 'success', text: 'Hoàn thành' },
          failed: { color: 'error', text: 'Thất bại' },
        };
        
        const config = statusConfig[record.status as keyof typeof statusConfig];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
      valueEnum: {
        pending: { text: 'Đang xử lý', status: 'Processing' },
        completed: { text: 'Hoàn thành', status: 'Success' },
        failed: { text: 'Thất bại', status: 'Error' },
      },
    },
    {
      title: 'Thời gian',
      dataIndex: 'datetime',
      key: 'datetime',
      width: 150,
      render: (_, record) => {
        const date = new Date(record.datetime);
        return (
          <div>
            <div>{date.toLocaleDateString('vi-VN')}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              {date.toLocaleTimeString('vi-VN')}
            </div>
          </div>
        );
      },
      sorter: true,
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Tooltip title="Xem chi tiết">
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => viewTransactionDetail(record)}
            />
          </Tooltip>
          
          <Select
            value={record.status}
            size="small"
            style={{ width: 110 }}
            onChange={(value) => {
              updateTransactionStatus(record.id, value).then((success) => {
                if (success) {
                  actionRef.current?.reload();
                }
              });
            }}
            disabled={record.status === 'completed'}
          >
            <Select.Option value="pending">Đang xử lý</Select.Option>
            <Select.Option value="completed">Hoàn thành</Select.Option>
            <Select.Option value="failed">Thất bại</Select.Option>
          </Select>
        </Space>
      ),
    },
  ];

  return (
    <ProTable<Transaction>
      actionRef={actionRef}
      columns={columns}
      request={fetchTransactions}
      rowKey="id"
      loading={loading}
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} của ${total} giao dịch`,
      }}
      search={{
        labelWidth: 'auto',
        collapsed: false,
        collapseRender: (collapsed) => (collapsed ? 'Mở rộng' : 'Thu gọn'),
      }}
      dateFormatter="string"
      headerTitle="Quản lý Giao dịch Tiến lên miền nam"
      toolBarRender={() => [
        <Button
          key="refresh"
          onClick={() => {
            actionRef.current?.reload();
          }}
        >
          Làm mới
        </Button>,
      ]}
      options={{
        setting: {
          listsHeight: 400,
        },
      }}
      scroll={{ x: 1200 }}
    />
  );
};

export default Finance;