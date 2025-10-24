import React, { useRef, useState } from 'react';
import {
  type ActionType,
  type ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import {
  Button,
  ConfigProvider,
  Modal,
  Space,
  Descriptions,
  message,
  Table,
} from 'antd';
import viVN from 'antd/es/locale/vi_VN';
import { collection, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../../config/firebaseConfig';
import UpdatePlayerModal, { type Player } from './UpdatePlayer_index';

const PlayerPage: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | undefined>();
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [selectedRows, setSelectedRows] = useState<Player[]>([]);

  // ===== Lấy danh sách người chơi (kèm tìm kiếm) =====
  const fetchPlayers = async (params?: any) => {
    try {
      const snapshot = await getDocs(collection(db, 'TaiKhoan'));
      let data: Player[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data() as any;
        return {
          id: docSnap.id,
          TenDangNhap: d.TenDangNhap || '',
          Email: d.Email || '',
          Tien: d.Tien || 0,
          LanCuoiNhanQua: d.LanCuoiNhanQua
            ? d.LanCuoiNhanQua.toDate
              ? d.LanCuoiNhanQua.toDate()
              : new Date(d.LanCuoiNhanQua)
            : null,
          ThongSoNguoiChoi: d.ThongSoNguoiChoi || {},
        };
      });

      // ===== Bộ lọc tìm kiếm giống Giftcode =====
      if (params?.TenDangNhap)
        data = data.filter((item) =>
          item.TenDangNhap.toLowerCase().includes(params.TenDangNhap.toLowerCase()),
        );

      if (params?.Email)
        data = data.filter((item) =>
          item.Email.toLowerCase().includes(params.Email.toLowerCase()),
        );

      if (params?.Tien)
        data = data.filter((item) => item.Tien === Number(params.Tien));

      const lanCuoiNhanQua = params?.LanCuoiNhanQua
        ? new Date(params.LanCuoiNhanQua)
        : null;

      if (lanCuoiNhanQua)
        data = data.filter(
          (item) =>
            item.LanCuoiNhanQua &&
            item.LanCuoiNhanQua.toDateString() === lanCuoiNhanQua.toDateString(),
        );

      return { data, success: true, total: data.length };
    } catch (error) {
      console.error(error);
      message.error('Lấy danh sách người chơi thất bại!');
      return { data: [], success: false };
    }
  };

  // ===== Xóa người chơi =====
  const handleDelete = async () => {
    if (!selectedRows.length) return;
    try {
      await Promise.all(
        selectedRows.map((r) => deleteDoc(doc(db, 'TaiKhoan', r.id))),
      );
      message.success('Xóa thành công!');
      setSelectedRows([]);
      actionRef.current?.reload();
    } catch (error) {
      console.error(error);
      message.error('Xóa thất bại!');
    }
  };

  // ===== Hiển thị chi tiết Thông số người chơi =====
  const showDetail = (record: Player) => {
    setDetailData(record.ThongSoNguoiChoi);
    setDetailVisible(true);
  };

  // ===== Hiển thị lịch sử giao dịch =====
  const showHistory = async (record: Player) => {
    try {
      const q = query(
        collection(db, 'LichSuGiaoDich'),
        where('MaNguoiChoi', '==', record.id),
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setHistoryData(data);
      setHistoryVisible(true);
    } catch (error) {
      console.error(error);
      message.error('Không thể tải lịch sử giao dịch!');
    }
  };

  // ===== Cột bảng =====
  const columns: ProColumns<Player>[] = [
    {
      title: 'Tên đăng nhập',
      dataIndex: 'TenDangNhap',
      fieldProps: { placeholder: 'Nhập tên đăng nhập' },
    },
    {
      title: 'Email',
      dataIndex: 'Email',
      fieldProps: { placeholder: 'Nhập email' },
    },
    {
      title: 'Số tiền',
      dataIndex: 'Tien',
      sorter: (a, b) => a.Tien - b.Tien,
      fieldProps: { placeholder: 'Nhập số tiền' },
      render: (_, r) => r.Tien.toLocaleString(),
    },
    {
      title: 'Lần cuối nhận quà',
      dataIndex: 'LanCuoiNhanQua',
      valueType: 'dateTime',
      fieldProps: { placeholder: 'Chọn thời gian' },
      render: (_, r) =>
        r.LanCuoiNhanQua
          ? r.LanCuoiNhanQua.toLocaleString()
          : 'Chưa có',
    },
    {
      title: 'Thông số người chơi',
      dataIndex: 'ThongSoNguoiChoi',
      search: false,
      render: (_, record) => (
        <a onClick={() => showDetail(record)}>Xem chi tiết</a>
      ),
    },
    {
      title: 'Lịch sử giao dịch',
      valueType: 'option',
      search: false,
      render: (_, record) => [
        <a key="view-history" onClick={() => showHistory(record)}>
          Xem chi tiết
        </a>,
      ],
    },
    {
      title: 'Tùy chọn',
      valueType: 'option',
      search: false,
      render: (_, record) => [
        <a
          key="edit"
          onClick={() => {
            setEditingPlayer(record);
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
      <ProTable<Player>
        headerTitle="Danh sách người chơi"
        actionRef={actionRef}
        rowKey="id"
        columns={columns}
        rowSelection={{
          onChange: (_, rows) => setSelectedRows(rows),
        }}
        toolBarRender={() => [
          <Space key="toolbar">
            <Button
              type="primary"
              onClick={() => {
                setEditingPlayer(undefined);
                setModalVisible(true);
              }}
            >
              + Thêm người chơi
            </Button>
            {selectedRows.length > 0 && (
              <Button danger onClick={handleDelete}>
                Xóa ({selectedRows.length})
              </Button>
            )}
          </Space>,
        ]}
        search={{
          labelWidth: 'auto',
          resetText: 'Đặt lại',
          searchText: 'Tìm kiếm',
        }}
        request={fetchPlayers}
        pagination={{ pageSize: 5 }}
      />

      {/* Modal Thông số người chơi */}
      <Modal
        title="Thông số người chơi"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
      >
        {detailData ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Chuỗi thắng">{detailData.ChuoiThang}</Descriptions.Item>
            <Descriptions.Item label="Chuỗi thắng cao nhất">{detailData.ChuoiThangCaoNhat}</Descriptions.Item>
            <Descriptions.Item label="Số tiền cao nhất đạt được">{detailData.SoTienCaoNhatDatDuoc}</Descriptions.Item>
            <Descriptions.Item label="Số tiền đã kiếm">{detailData.SoTienDaKiem}</Descriptions.Item>
            <Descriptions.Item label="Số tiền in-game đã nạp">{detailData.SoTienInGameDaNap}</Descriptions.Item>
            <Descriptions.Item label="Số trận thắng">{detailData.SoTranThang}</Descriptions.Item>
            <Descriptions.Item label="Số tiền đã thua">{detailData.SoTienDaThua}</Descriptions.Item>
            <Descriptions.Item label="Tổng số trận">{detailData.TongSoTran}</Descriptions.Item>
            <Descriptions.Item label="Tổng thời gian chơi">{detailData.TongThoiGianChoi}</Descriptions.Item>
          </Descriptions>
        ) : (
          <p>Không có dữ liệu thông số người chơi</p>
        )}
      </Modal>

      {/* Modal lịch sử giao dịch */}
      <Modal
        title="Lịch sử giao dịch"
        open={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={null}
        width={800}
      >
        <Table
          rowKey="id"
          dataSource={historyData}
          columns={[
            { title: 'Mã giao dịch', dataIndex: 'id', width: 200 },
            { title: 'Loại giao dịch', dataIndex: 'Loai', width: 150 },
            { title: 'Số tiền', dataIndex: 'Tien', width: 150, render: (v) => v?.toLocaleString() },
            {
              title: 'Thời gian',
              dataIndex: 'ThoiGian',
              render: (v) =>
                v?.toDate ? v.toDate().toLocaleString() : new Date(v).toLocaleString(),
            },
          ]}
          pagination={{ pageSize: 5 }}
        />
      </Modal>

      {/* Modal chỉnh sửa / thêm người chơi */}
      <UpdatePlayerModal
        visible={modalVisible}
        playerData={editingPlayer}
        onClose={() => setModalVisible(false)}
        onUpdate={() => {
          setEditingPlayer(undefined);
          actionRef.current?.reload();
        }}
      />
    </ConfigProvider>
  );
};

export default PlayerPage;
