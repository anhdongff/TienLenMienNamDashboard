import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Space, message, Input } from 'antd';
import { UserOutlined, CrownOutlined, WifiOutlined, DisconnectOutlined } from '@ant-design/icons';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../../../config/firebaseConfig';

interface TaiKhoan {
  Email: string;
  IdGame: string;
  TenDangNhap: string;
  Tien: number;
  TrangThai: boolean;
  ThongSoNguoiChoi: {
    SoTienDaKiem: number;
    TongSoTran: number;
    SoTranThang: number;
  };
}

interface TopNguoiChoi {
  key: string;
  TenDangNhap: string;
  Tien: number;
  Email: string;
}

interface UserData {
  key: string;
  tenDangNhap: string;
  tien: number; // Giá trị thực sau khi nhân 10
  tongSoTran: number;
}

const UserReportPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [tongNguoiChoi, setTongNguoiChoi] = useState(0);
  const [soNguoiOnline, setSoNguoiOnline] = useState(0);
  const [soNguoiOffline, setSoNguoiOffline] = useState(0);
  const [topNguoiChoi, setTopNguoiChoi] = useState<TopNguoiChoi[]>([]);
  const [userList, setUserList] = useState<UserData[]>([]);
  const [filteredUserList, setFilteredUserList] = useState<UserData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const filtered = userList.filter(user =>
      user.tenDangNhap.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUserList(filtered);
  }, [searchTerm, userList]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const taiKhoanSnapshot = await getDocs(collection(db, 'TaiKhoan'));
      const taiKhoanList: TaiKhoan[] = [];
      
      taiKhoanSnapshot.forEach((doc) => {
        const data = doc.data() as TaiKhoan;
        taiKhoanList.push(data);
      });

      const tongNguoi = taiKhoanList.length;
      setTongNguoiChoi(tongNguoi);

      const soOnline = taiKhoanList.filter(tk => tk.TrangThai === true).length;
      const soOffline = taiKhoanList.filter(tk => tk.TrangThai === false).length;
      setSoNguoiOnline(soOnline);
      setSoNguoiOffline(soOffline);

      // Top 10 người chơi giàu nhất theo Tien (nhân 10)
      const top10 = taiKhoanList
        .sort((a, b) => (b.Tien * 10) - (a.Tien * 10))
        .slice(0, 10)
        .map((tk, index) => ({
          key: index.toString(),
          TenDangNhap: tk.TenDangNhap,
          Tien: tk.Tien * 10,
          Email: tk.Email,
        }));

      setTopNguoiChoi(top10);

      // Danh sách đầy đủ người dùng
      const data: UserData[] = taiKhoanList.map((tk) => ({
        key: tk.IdGame || tk.Email, // Sử dụng IdGame hoặc Email làm key
        tenDangNhap: tk.TenDangNhap,
        tien: tk.Tien * 10, // Nhân 10 để hiển thị giá trị thực
        tongSoTran: tk.ThongSoNguoiChoi.TongSoTran,
      }));

      setUserList(data);
      setFilteredUserList(data);
      
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu:', error);
      //message.error('Có lỗi xảy ra khi tải dữ liệu. Vui lòng kiểm tra console.');
    } finally {
      setLoading(false);
    }
  };

  const topColumns = [
    {
      title: 'Hạng',
      key: 'rank',
      render: (_: any, record: TopNguoiChoi, index: number) => index + 1,
      width: 60,
    },
    {
      title: 'Tên đăng nhập',
      dataIndex: 'TenDangNhap',
      key: 'TenDangNhap',
    },
    {
      title: 'Số tiền (VND)',
      dataIndex: 'Tien',
      key: 'Tien',
      render: (text: number) => (
        <span style={{ color: '#52c41a' }}>
          {text.toLocaleString('vi-VN')} VND
        </span>
      ),
      sorter: (a: TopNguoiChoi, b: TopNguoiChoi) => a.Tien - b.Tien,
    },
    {
      title: 'Email',
      dataIndex: 'Email',
      key: 'Email',
    },
  ];

  const userColumns = [
    {
      title: 'Tên người chơi',
      dataIndex: 'tenDangNhap',
      key: 'tenDangNhap',
      sorter: (a: UserData, b: UserData) => a.tenDangNhap.localeCompare(b.tenDangNhap),
    },
    {
      title: 'Số tiền (VND)',
      dataIndex: 'tien',
      key: 'tien',
      render: (text: number) => (
        <span style={{ color: '#52c41a' }}>
          {text.toLocaleString('vi-VN')} VND
        </span>
      ),
      sorter: (a: UserData, b: UserData) => a.tien - b.tien,
    },
    {
      title: 'Số trận đã chơi',
      dataIndex: 'tongSoTran',
      key: 'tongSoTran',
      sorter: (a: UserData, b: UserData) => a.tongSoTran - b.tongSoTran,
    },
  ];

  const onSearch = (value: string) => {
    setSearchTerm(value);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Row gutter={16}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Tổng số người chơi"
                value={tongNguoiChoi}
                prefix={<UserOutlined />}
                loading={loading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Người online"
                value={soNguoiOnline}
                prefix={<WifiOutlined />}
                loading={loading}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Người offline từ lâu"
                value={soNguoiOffline}
                prefix={<DisconnectOutlined />}
                loading={loading}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Top người chơi giàu nhất"
                value={topNguoiChoi.length}
                prefix={<CrownOutlined />}
                loading={loading}
              />
            </Card>
          </Col>
        </Row>

        <Card title="Top 10 người chơi giàu nhất" loading={loading}>
          <Table
            columns={topColumns}
            dataSource={topNguoiChoi}
            rowKey="key"
            locale={{
              emptyText: 'Không có dữ liệu'
            }}
            pagination={false}
          />
        </Card>

        {/* <Card>
          <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
            <Col>
              <h3>Danh sách người chơi</h3>
            </Col>
            <Col>
              <Input.Search
                placeholder="Tìm kiếm theo tên người chơi"
                onSearch={onSearch}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: 300 }}
                allowClear
              />
            </Col>
          </Row>
          <Table
            columns={userColumns}
            dataSource={filteredUserList}
            loading={loading}
            rowKey="key"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} của ${total} người chơi`,
            }}
            locale={{
              emptyText: 'Không có dữ liệu người chơi',
            }}
          />
        </Card> */}
      </Space>
    </div>
  );
};

export default UserReportPage;