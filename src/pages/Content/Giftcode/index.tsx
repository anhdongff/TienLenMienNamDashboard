import React, { useRef, useState } from 'react';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import { Button, Space, ConfigProvider, Modal, message } from 'antd';
import { request } from '@umijs/max';
import viVN from 'antd/es/locale/vi_VN';
import UpdateGiftcodeModal, { Giftcode } from '../Edit/UpdateGiftcode_index';

type GiftcodeItem = {
  id: number;
  code: string;
  amount: number;
  quantity: number;
  status: string;
  createdAt: string;
  expiredAt: string;
};

const Giftcode: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const [selectedRows, setSelectedRows] = useState<GiftcodeItem[]>([]);

  // Quản lý modal Thêm / Chỉnh sửa
  const [modalVisible, setModalVisible] = useState(false);
  const [editingGiftcode, setEditingGiftcode] = useState<Giftcode | undefined>(undefined);

  // Gọi API mock
  const fetchGiftcodes = async () => {
    const res = await request('/api/giftcodes');
    return {
      data: res.data,
      success: res.success,
    };
  };

  // Hàm xóa
  const handleDelete = async () => {
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc muốn xóa ${selectedRows.length} giftcode đã chọn không?`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      onOk: async () => {
        await request('/api/giftcodes', {
          method: 'DELETE',
          data: { ids: selectedRows.map((r) => r.id) },
        });
        message.success('Đã xóa thành công!');
        setSelectedRows([]);
        actionRef.current?.reload();
      },
    });
  };

  // Cột bảng
  const columns: ProColumns<GiftcodeItem>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      valueType: 'digit',
    },
    {
      title: 'Mã quà tặng',
      dataIndex: 'code',
      valueType: 'text',
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      sorter: true,
      render: (_, record) => `${record.amount.toLocaleString()} VNĐ`,
    },
    {
      title: 'Số lượng còn lại',
      dataIndex: 'quantity',
      valueType: 'digit',
      sorter: true,
    },
    {
      title: 'Tình trạng',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: {
        active: { text: 'Đang hoạt động', status: 'Success' },
        expired: { text: 'Hết hạn', status: 'Default' },
      },
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      valueType: 'dateTime',
    },
    {
      title: 'Ngày kết thúc',
      dataIndex: 'expiredAt',
      valueType: 'dateTime',
    },
    {
      title: 'Tùy chọn',
      valueType: 'option',
      render: (_, record) => [
        <a
          key="edit"
          onClick={() => {
            setEditingGiftcode({
              id: record.id,
              code: record.code,
              amount: record.amount,
              quantity: record.quantity,
              status: record.status,
              createdAt: record.createdAt,
              expiredAt: record.expiredAt,
            });
            setModalVisible(true);
          }}
        >
          Chỉnh sửa
        </a>,
      ],
    },
  ];

  return (
    <ConfigProvider locale={viVN}>
      <ProTable<GiftcodeItem>
        headerTitle="Danh sách Giftcode"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        request={fetchGiftcodes}
        columns={columns}
        pagination={{ pageSize: 5 }}
        rowSelection={{
          onChange: (_, rows) => setSelectedRows(rows),
        }}
        toolBarRender={() => [
          <Space key="toolbar">
            <Button type="primary" onClick={() => actionRef.current?.reload()}>
              Làm mới
            </Button>
            <Button
              type="dashed"
              onClick={() => {
                setEditingGiftcode(undefined); // Thêm mới
                setModalVisible(true);
              }}
            >
              Thêm Giftcode
            </Button>
            {selectedRows.length > 0 && (
              <Button danger onClick={handleDelete}>
                Xóa ({selectedRows.length})
              </Button>
            )}
          </Space>,
        ]}
      />

      {/* Modal Thêm / Chỉnh sửa Giftcode */}
      <UpdateGiftcodeModal
        visible={modalVisible}
        giftcodeData={editingGiftcode}
        onClose={() => setModalVisible(false)}
        onUpdate={() => {
          actionRef.current?.reload();
          setEditingGiftcode(undefined);
        }}
      />
    </ConfigProvider>
  );
};

export default Giftcode;
