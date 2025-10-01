import {
  type ActionType,
  type ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { Button, ConfigProvider, Modal, message, Space } from 'antd';
import viVN from 'antd/es/locale/vi_VN';
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import React, { useRef, useState } from 'react';
import { db } from '../../../config/firebaseConfig';
import UpdateSupportModal, { type SupportItem } from './UpdateSupport_index';

const SupportPage: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSupport, setEditingSupport] = useState<SupportItem | undefined>(
    undefined,
  );
  const [selectedRows, setSelectedRows] = useState<SupportItem[]>([]);

  // Lấy dữ liệu từ Firebase
  const fetchSupports = async (params?: any) => {
    try {
      const snapshot = await getDocs(collection(db, 'ChamSocKhachHang'));
      let data: SupportItem[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data() as any;
        return {
          id: docSnap.id,
          nguoiChoi: d.NguoiChoi,
          loaiYeuCau: d.LoaiYeuCau,
          trangThai: d.TrangThai,
          thoiGianYeuCau: d.ThoiGianYeuCau?.toDate
            ? d.ThoiGianYeuCau.toDate()
            : new Date(d.ThoiGianYeuCau),
        };
      });

      // Tìm kiếm Mã yêu cầu
      if (params?.id) {
        const search = params.id.toLowerCase();
        data = data.filter((item) => item.id.toLowerCase().includes(search));
      }

      // Tìm kiếm Người chơi
      if (params?.nguoiChoi) {
        const search = params.nguoiChoi.toLowerCase();
        data = data.filter((item) =>
          item.nguoiChoi.toLowerCase().includes(search),
        );
      }

      // Tìm kiếm Loại yêu cầu
      if (params?.loaiYeuCau) {
        data = data.filter((item) => item.loaiYeuCau === params.loaiYeuCau);
      }

      // Tìm kiếm Trạng thái
      if (params?.trangThai) {
        data = data.filter((item) => item.trangThai === params.trangThai);
      }

      // Tìm kiếm Thời gian yêu cầu (chỉ đúng ngày)
      if (params?.thoiGianYeuCau) {
        const searchDate = new Date(params.thoiGianYeuCau);
        data = data.filter(
          (item) =>
            item.thoiGianYeuCau.toDateString() === searchDate.toDateString(),
        );
      }

      return { data, success: true, total: data.length };
    } catch (error) {
      console.error(error);
      message.error('Lấy dữ liệu thất bại!');
      return { data: [], success: false };
    }
  };

  // Xóa nhiều yêu cầu
  const handleDelete = async () => {
    if (!selectedRows.length) return;
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc muốn xóa ${selectedRows.length} yêu cầu đã chọn không?`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await Promise.all(
            selectedRows.map((r) =>
              deleteDoc(doc(db, 'ChamSocKhachHang', r.id)),
            ),
          );
          message.success('Xóa thành công!');
          setSelectedRows([]);
          actionRef.current?.reload();
        } catch (error) {
          console.error(error);
          message.error('Xóa thất bại!');
        }
      },
    });
  };

  const columns: ProColumns<SupportItem>[] = [
    {
      title: 'Mã Yêu cầu',
      dataIndex: 'id',
      valueType: 'text',
      fieldProps: { placeholder: 'Tìm mã' },
    },
    {
      title: 'Người chơi',
      dataIndex: 'nguoiChoi',
      valueType: 'text',
      fieldProps: { placeholder: 'Tìm người chơi' },
    },
    {
      title: 'Loại yêu cầu',
      dataIndex: 'loaiYeuCau',
      valueType: 'select',
      valueEnum: {
        'Lỗi Game': { text: 'Lỗi Game' },
        'Nạp thẻ': { text: 'Nạp thẻ' },
        'Tài Khoản': { text: 'Tài Khoản' },
      },
      fieldProps: { placeholder: 'Chọn loại yêu cầu' },
    },
    {
      title: 'Thời gian yêu cầu',
      dataIndex: 'thoiGianYeuCau',
      valueType: 'dateTime',
      fieldProps: { placeholder: 'Chọn ngày' },
      sorter: (a, b) => a.thoiGianYeuCau.getTime() - b.thoiGianYeuCau.getTime(),
      render: (_, r) => r.thoiGianYeuCau.toLocaleString(),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'trangThai',
      valueType: 'select',
      valueEnum: {
        'Chờ xử lý': { text: 'Chờ xử lý', status: 'Default' },
        'Đang xử lý': { text: 'Đang xử lý', status: 'Processing' },
        'Đã xử lý': { text: 'Đã xử lý', status: 'Success' },
      },
      fieldProps: { placeholder: 'Chọn trạng thái' },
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
        columns={columns}
        rowSelection={{ onChange: (_, rows) => setSelectedRows(rows) }}
        search={{
          labelWidth: 'auto',
          resetText: 'Đặt lại',
          searchText: 'Tìm kiếm',
        }}
        request={fetchSupports}
        pagination={{ pageSize: 5 }}
        toolBarRender={() => [
          <Space key="toolbar">
            <Button type="primary" onClick={() => actionRef.current?.reload()}>
              Làm mới
            </Button>
            {selectedRows.length > 0 && (
              <Button danger onClick={handleDelete}>
                Xóa ({selectedRows.length})
              </Button>
            )}
          </Space>,
        ]}
      />

      <UpdateSupportModal
        visible={modalVisible}
        supportData={editingSupport}
        onClose={() => setModalVisible(false)}
        onUpdate={() => {
          setEditingSupport(undefined);
          actionRef.current?.reload();
        }}
      />
    </ConfigProvider>
  );
};

export default SupportPage;
