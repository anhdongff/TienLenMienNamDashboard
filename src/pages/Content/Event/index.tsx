import {
  type ActionType,
  type ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { Button, ConfigProvider, Modal, message, Space } from 'antd';
import viVN from 'antd/es/locale/vi_VN';
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import React, { useRef, useState } from 'react';
import { db } from '../../../../config/firebaseConfig';
import UpdateEventModal, { type EventItem } from '../Edit/UpdateEvent_index';

const EventPage: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const [selectedRows, setSelectedRows] = useState<EventItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | undefined>(
    undefined,
  );
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailContent, setDetailContent] = useState<string>('');

  // Lấy dữ liệu từ Firebase với filter
  const fetchEvents = async (params?: any) => {
    try {
      const snapshot = await getDocs(collection(db, 'SuKien'));
      let data: EventItem[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data() as any;
        return {
          id: docSnap.id,
          maNoiDung: docSnap.id,
          tinhTrang: d.TinhTrang || 'Sắp diễn ra',
          ngayTao: d.ThoiGianBatDauSuKien?.toDate
            ? d.ThoiGianBatDauSuKien.toDate()
            : new Date(d.ThoiGianBatDauSuKien),
          ngayKetThuc: d.ThoiGianKetThucSuKien?.toDate
            ? d.ThoiGianKetThucSuKien.toDate()
            : new Date(d.ThoiGianKetThucSuKien),
          moTa: d.MoTa || '',
        };
      });

      // Lọc theo tên sự kiện
      if (params?.maNoiDung) {
        data = data.filter((item) =>
          item.maNoiDung.toLowerCase().includes(params.maNoiDung.toLowerCase()),
        );
      }

      // Lọc theo tình trạng
      if (params?.tinhTrang) {
        data = data.filter((item) => item.tinhTrang === params.tinhTrang);
      }

      // Lọc theo thời gian
      const createdAt: Date | undefined = params?.ngayTao;
      const expiredAt: Date | undefined = params?.ngayKetThuc;

      if (createdAt && expiredAt) {
        // Lọc theo khoảng thời gian
        data = data.filter(
          (item) => item.ngayTao >= createdAt && item.ngayKetThuc <= expiredAt,
        );
      } else if (createdAt) {
        // Chỉ lọc ngày bắt đầu
        data = data.filter(
          (item) => item.ngayTao.toDateString() === createdAt.toDateString(),
        );
      } else if (expiredAt) {
        // Chỉ lọc ngày kết thúc
        data = data.filter(
          (item) =>
            item.ngayKetThuc.toDateString() === expiredAt.toDateString(),
        );
      }

      // Sắp xếp theo Thời gian bắt đầu tăng dần
      data.sort((a, b) => a.ngayTao.getTime() - b.ngayTao.getTime());

      return { data, success: true, total: data.length };
    } catch (error) {
      console.error(error);
      message.error('Lấy dữ liệu sự kiện thất bại!');
      return { data: [], success: false };
    }
  };

  // Xóa các event đã chọn
  const handleDelete = async (rows: EventItem[]) => {
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc muốn xóa ${rows.length} sự kiện đã chọn không?`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await Promise.all(
            rows.map((r) => deleteDoc(doc(db, 'SuKien', r.maNoiDung))),
          );
          message.success('Đã xóa thành công!');
          setSelectedRows([]);
          actionRef.current?.reload();
        } catch (error) {
          console.error(error);
          message.error('Xóa thất bại!');
        }
      },
    });
  };

  // Xem chi tiết mô tả từ file .txt
  const handleDetail = async (record: EventItem) => {
    if (!record.moTa) {
      setDetailContent('Sự kiện đang được phát triển');
      setDetailVisible(true);
      return;
    }
    try {
      const response = await fetch(`/Event/${record.moTa}`);
      if (!response.ok) throw new Error('File không tồn tại');
      const text = await response.text();

      // Nếu fetch trả về HTML SPA → coi như file không tồn tại
      if (text.trim().startsWith('<!DOCTYPE html>')) {
        setDetailContent('Sự kiện đang được phát triển');
      } else {
        setDetailContent(text);
      }
    } catch (error) {
      console.error(error);
      setDetailContent('Sự kiện đang được phát triển');
    } finally {
      setDetailVisible(true);
    }
  };

  const columns: ProColumns<EventItem>[] = [
    {
      title: 'Sự kiện',
      dataIndex: 'maNoiDung',
      valueType: 'text',
      fieldProps: { placeholder: 'Tìm sự kiện' },
    },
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
    {
      title: 'Thời gian bắt đầu',
      dataIndex: 'ngayTao',
      valueType: 'dateTime',
      sorter: (a, b) => a.ngayTao.getTime() - b.ngayTao.getTime(),
      render: (_, r) => r.ngayTao.toLocaleString(),
    },
    {
      title: 'Thời gian kết thúc',
      dataIndex: 'ngayKetThuc',
      valueType: 'dateTime',
      sorter: (a, b) => a.ngayKetThuc.getTime() - b.ngayKetThuc.getTime(),
      render: (_, r) => r.ngayKetThuc.toLocaleString(),
    },
    {
      title: 'Mô tả',
      dataIndex: 'moTa',
      search: false,
      render: (_, r) => <a onClick={() => handleDetail(r)}>Xem chi tiết</a>,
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
        columns={columns}
        request={fetchEvents}
        pagination={{ pageSize: 5 }}
        rowSelection={{ onChange: (_, rows) => setSelectedRows(rows) }}
        search={{
          labelWidth: 'auto',
          resetText: 'Đặt lại',
          searchText: 'Tìm kiếm',
        }} // chỉ tìm kiếm tên sự kiện
        toolBarRender={() => [
          <Space key="toolbar">
            <Button
              type="primary"
              onClick={() => {
                setEditingEvent(undefined);
                setModalVisible(true);
              }}
            >
              + Thêm Sự kiện mới
            </Button>
            {selectedRows.length > 0 && (
              <Button danger onClick={() => handleDelete(selectedRows)}>
                Xóa ({selectedRows.length})
              </Button>
            )}
          </Space>,
        ]}
      />
      <UpdateEventModal
        visible={modalVisible}
        eventData={editingEvent}
        onClose={() => setModalVisible(false)}
        onUpdate={() => {
          actionRef.current?.reload();
          setEditingEvent(undefined);
        }}
      />
      <Modal
        visible={detailVisible}
        title="Chi tiết mô tả"
        footer={null}
        onCancel={() => setDetailVisible(false)}
        width={500}
      >
        <pre style={{ whiteSpace: 'pre-wrap' }}>{detailContent}</pre>
      </Modal>
    </ConfigProvider>
  );
};

export default EventPage;
