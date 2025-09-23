import React, { useRef, useState } from 'react';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { ProTable, FooterToolbar } from '@ant-design/pro-components';
import { Button, Space, ConfigProvider, message, Modal } from 'antd';
import viVN from 'antd/es/locale/vi_VN';
import { request } from '@umijs/max';
import UpdateEventModal, { EventItem } from '../Edit/UpdateEvent_index';

const Event: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const [selectedRows, setSelectedRows] = useState<EventItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | undefined>(undefined);
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailContent, setDetailContent] = useState<string>('');

  // Fetch dữ liệu từ mock API
  const fetchEvents = async () => {
    const res = await request('/api/events');
    return { data: res.data, success: res.success };
  };

  // Xóa các event đã chọn
  const handleDelete = async (rows: EventItem[]) => {
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc muốn xóa ${rows.length} sự kiện đã chọn không?`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      onOk: async () => {
        await request('/api/events', { method: 'DELETE', data: { ids: rows.map(r => r.id) } });
        message.success('Đã xóa thành công!');
        setSelectedRows([]);
        actionRef.current?.reload();
      },
    });
  };

  // Xem chi tiết sự kiện
  const handleDetail = async (record: EventItem) => {
    try {
      // Map mã sự kiện -> file trong public/Event/
      const fileMap: Record<string, string> = {
        ND1: '/Event/SuKienTrungThu.txt',
        ND2: '/Event/SuKienTetNguyenDan.txt',
        ND3: '/Event/SuKienGiangSinh.txt',
      };

      const filePath = fileMap[record.maNoiDung];
      if (!filePath) throw new Error('Không có file');

      const res = await fetch(filePath);
      const text = await res.text();

      // Kiểm tra HTML fallback do React SPA trả về khi file không tồn tại
      if (text.startsWith('<!DOCTYPE html>') || text.includes('<div id="root">')) {
        throw new Error('File không tồn tại');
      }

      setDetailContent(text);
    } catch {
      setDetailContent('Sự kiện đang phát triển');
    } finally {
      setDetailVisible(true);
    }
  };

  const columns: ProColumns<EventItem>[] = [
    { title: 'Mã nội dung', dataIndex: 'maNoiDung', valueType: 'text' },
    { title: 'Tên nội dung', dataIndex: 'tenNoiDung', valueType: 'text' },
    {
      title: 'Tình trạng',
      dataIndex: 'tinhTrang',
      valueType: 'select',
      valueEnum: {
        'Đang diễn ra': { text: 'Đang diễn ra', status: 'Success' },
        'Sắp diễn ra': { text: 'Sắp diễn ra', status: 'Processing' },
        'Đã kết thúc': { text: 'Đã kết thúc', status: 'Default' },
      },
    },
    { title: 'Ngày Tạo', dataIndex: 'ngayTao', valueType: 'dateTime' },
    { title: 'Ngày Kết Thúc', dataIndex: 'ngayKetThuc', valueType: 'dateTime' },
    {
      title: 'Mô tả',
      dataIndex: 'moTa',
      render: (_, record) => <a onClick={() => handleDetail(record)}>Xem chi tiết</a>,
    },
    {
      title: 'Tùy chọn',
      valueType: 'option',
      render: (_, record) => [
        <a
          key="edit"
          onClick={() => {
            setEditingEvent(record);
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
      <ProTable<EventItem>
        headerTitle="Danh sách Sự kiện"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        request={fetchEvents}
        columns={columns}
        pagination={{ pageSize: 5 }}
        rowSelection={{ onChange: (_, rows) => setSelectedRows(rows) }}
        toolBarRender={() => [
          <Space key="toolbar">
            <Button type="primary" onClick={() => actionRef.current?.reload()}>Làm mới</Button>
            <Button type="dashed" onClick={() => { setEditingEvent(undefined); setModalVisible(true); }}>Thêm Sự kiện mới</Button>
          </Space>,
        ]}
      />

      {selectedRows.length > 0 && (
        <FooterToolbar extra={<div>Đã chọn <a style={{ fontWeight: 600 }}>{selectedRows.length}</a> mục</div>}>
          <Button danger onClick={() => handleDelete(selectedRows)}>Xóa</Button>
        </FooterToolbar>
      )}

      <UpdateEventModal
        visible={modalVisible}
        eventData={editingEvent}
        onClose={() => setModalVisible(false)}
        onUpdate={() => { actionRef.current?.reload(); setEditingEvent(undefined); }}
      />

      <Modal
        visible={detailVisible}
        title="Chi tiết sự kiện"
        footer={null}
        onCancel={() => setDetailVisible(false)}
        width={500}
      >
        <pre style={{ whiteSpace: 'pre-wrap' }}>{detailContent}</pre>
      </Modal>
    </ConfigProvider>
  );
};

export default Event;
