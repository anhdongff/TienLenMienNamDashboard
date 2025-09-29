import React, { useRef, useState } from 'react';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { ProTable, FooterToolbar } from '@ant-design/pro-components';
import { Button, Space, ConfigProvider, message, Modal } from 'antd';
import viVN from 'antd/es/locale/vi_VN';
import { request } from '@umijs/max';
import UpdateSupportModal, { SupportItem } from './UpdateSupport_index';

const Support: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const [selectedRows, setSelectedRows] = useState<SupportItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSupport, setEditingSupport] = useState<SupportItem | undefined>(undefined);

  // Fetch dữ liệu từ mock API
  const fetchSupports = async () => {
    const res = await request('/api/supports');
    return { data: res.data, success: res.success };
  };

  // Xóa các yêu cầu đã chọn
  const handleDelete = async (rows: SupportItem[]) => {
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc muốn xóa ${rows.length} yêu cầu đã chọn không?`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      onOk: async () => {
        await request('/api/supports', { method: 'DELETE', data: { ids: rows.map(r => r.id) } });
        message.success('Đã xóa thành công!');
        setSelectedRows([]);
        actionRef.current?.reload();
      },
    });
  };

  const columns: ProColumns<SupportItem>[] = [
    { title: 'Mã Yêu cầu', dataIndex: 'maYeuCau', valueType: 'text' },
    { title: 'Mã Người chơi', dataIndex: 'maNguoiChoi', valueType: 'text' },
    { title: 'Mã Quản trị', dataIndex: 'maQuanTri', valueType: 'text' },
    {
      title: 'Loại yêu cầu',
      dataIndex: 'loaiYeuCau',
      valueType: 'select',
      valueEnum: {
        'Nạp tiền': { text: 'Nạp tiền' },
        'Lỗi game': { text: 'Lỗi game' },
        'Tài khoản': { text: 'Tài khoản' },
      },
    },
    { title: 'Ngày Tạo', dataIndex: 'ngayTao', valueType: 'dateTime' },
    {
      title: 'Trạng thái',
      dataIndex: 'trangThai',
      valueType: 'select',
      valueEnum: {
        'Đang xử lý': { text: 'Đang xử lý', status: 'Processing' },
        'Chờ xử lý': { text: 'Chờ xử lý', status: 'Default' },
        'Đã xử lý': { text: 'Đã xử lý', status: 'Success' },
      },
    },
    {
      title: 'Tùy chọn',
      valueType: 'option',
      render: (_, record) => [
        <a
          key="edit"
          onClick={() => {
            setEditingSupport(record);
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
      <ProTable<SupportItem>
        headerTitle="Danh sách Yêu cầu hỗ trợ"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        request={fetchSupports}
        columns={columns}
        pagination={{ pageSize: 5 }}
        rowSelection={{ onChange: (_, rows) => setSelectedRows(rows) }}
        toolBarRender={() => [
          <Space key="toolbar">
            <Button type="primary" onClick={() => actionRef.current?.reload()}>Làm mới</Button>
            <Button type="dashed" onClick={() => { setEditingSupport(undefined); setModalVisible(true); }}>Thêm yêu cầu</Button>
          </Space>,
        ]}
      />

      {selectedRows.length > 0 && (
        <FooterToolbar extra={<div>Đã chọn <a style={{ fontWeight: 600 }}>{selectedRows.length}</a> mục</div>}>
          <Button danger onClick={() => handleDelete(selectedRows)}>Xóa</Button>
        </FooterToolbar>
      )}

      <UpdateSupportModal
        visible={modalVisible}
        supportData={editingSupport}
        onClose={() => setModalVisible(false)}
        onUpdate={() => { actionRef.current?.reload(); setEditingSupport(undefined); }}
      />
    </ConfigProvider>
  );
};

export default Support;
