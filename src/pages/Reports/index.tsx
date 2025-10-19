import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, DatePicker, Space, message } from 'antd';
import { UserOutlined, DollarOutlined, TransactionOutlined } from '@ant-design/icons';
import { Column } from '@ant-design/plots';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../../../config/firebaseConfig';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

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

interface GiaoDich {
  MaGiaoDichZaloPay?: number;
  PhuongThuc?: string;
  SoTien?: number;
  ThoiGianHoanThanh?: number | Timestamp;
  ThoiGianTao?: number | Timestamp;
  TrangThai?: string;
  UserId?: string;
}

interface DoanhThuTheoNgay {
  ngay: string;
  soTien: number;
  soGiaoDich: number;
}

const StatisticsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [tongNguoiChoi, setTongNguoiChoi] = useState(0);
  const [tongDoanhThu, setTongDoanhThu] = useState(0);
  const [tongGiaoDich, setTongGiaoDich] = useState(0);
  const [doanhThuTheoNgay, setDoanhThuTheoNgay] = useState<DoanhThuTheoNgay[]>([]);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().subtract(30, 'days'),
    dayjs()
  ]);

  useEffect(() => {
    fetchData();
  }, [dateRange]);

  const getTimestamp = (gd: GiaoDich): number | null => {
    const timeField = gd.ThoiGianHoanThanh || gd.ThoiGianTao;
    if (!timeField) return null;

    if (typeof timeField === 'number') return timeField;

    if ('seconds' in timeField && typeof timeField.seconds === 'number') {
      return timeField.seconds * 1000;
    }

    if (typeof timeField === 'object' && 'toMillis' in timeField && typeof timeField.toMillis === 'function') {
      return timeField.toMillis();
    }

    return null;
  };

  const isCompleted = (status?: string): boolean => {
    return status === 'Hoàn thành';
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Lấy tổng số người chơi
      const taiKhoanSnapshot = await getDocs(collection(db, 'TaiKhoan'));
      setTongNguoiChoi(taiKhoanSnapshot.size);

      // Lấy tất cả giao dịch
      const giaoDichSnapshot = await getDocs(collection(db, 'LichSuGiaoDich'));
      const allGiaoDich: GiaoDich[] = [];
      
      giaoDichSnapshot.forEach((doc) => {
        const data = doc.data();
        allGiaoDich.push(data as GiaoDich);
      });

      // Filter giao dịch theo điều kiện
      const startTimestamp = dateRange[0].valueOf();
      const endTimestamp = dateRange[1].endOf('day').valueOf();

      const filteredGiaoDich = allGiaoDich.filter((gd) => {
        const timestamp = getTimestamp(gd);
        if (!timestamp || !isCompleted(gd.TrangThai)) return false;
        return timestamp >= startTimestamp && timestamp <= endTimestamp;
      });

      // Tính tổng doanh thu và số giao dịch
      const tongTien = filteredGiaoDich.reduce((sum, gd) => sum + (Number(gd.SoTien) || 0), 0);
      
      setTongDoanhThu(tongTien);
      setTongGiaoDich(filteredGiaoDich.length);

      // Nhóm doanh thu theo ngày
      const doanhThuMap = new Map<string, { soTien: number; soGiaoDich: number }>();

      filteredGiaoDich.forEach((gd) => {
        const timestamp = getTimestamp(gd);
        if (!timestamp) return;

        const ngay = dayjs(timestamp).format('YYYY-MM-DD');
        const current = doanhThuMap.get(ngay) || { soTien: 0, soGiaoDich: 0 };
        const soTien = Number(gd.SoTien) || 0;
        
        doanhThuMap.set(ngay, {
          soTien: current.soTien + soTien,
          soGiaoDich: current.soGiaoDich + 1
        });
      });

      // Chuyển đổi sang array và sắp xếp
      const doanhThuArray: DoanhThuTheoNgay[] = Array.from(doanhThuMap.entries())
        .map(([ngay, data]) => ({
          ngay,
          soTien: data.soTien,
          soGiaoDich: data.soGiaoDich
        }))
        .sort((a, b) => a.ngay.localeCompare(b.ngay));

      setDoanhThuTheoNgay(doanhThuArray);
      
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu:', error);
      message.error('Có lỗi xảy ra khi tải dữ liệu. Vui lòng kiểm tra console.');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Ngày',
      dataIndex: 'ngay',
      key: 'ngay',
      render: (text: string) => dayjs(text).format('DD/MM/YYYY'),
      sorter: (a: DoanhThuTheoNgay, b: DoanhThuTheoNgay) => 
        a.ngay.localeCompare(b.ngay),
    },
    {
      title: 'Số giao dịch',
      dataIndex: 'soGiaoDich',
      key: 'soGiaoDich',
      sorter: (a: DoanhThuTheoNgay, b: DoanhThuTheoNgay) => 
        a.soGiaoDich - b.soGiaoDich,
    },
    {
      title: 'Doanh thu (VNĐ)',
      dataIndex: 'soTien',
      key: 'soTien',
      render: (text: number) => text.toLocaleString('vi-VN'),
      sorter: (a: DoanhThuTheoNgay, b: DoanhThuTheoNgay) => 
        a.soTien - b.soTien,
    },
  ];

  const chartConfig = {
    data: doanhThuTheoNgay,
    xField: 'ngay',
    yField: 'soTien',
    label: {
      position: 'top' as const,
      style: {
        fill: '#000000',
        opacity: 0.6,
      },
      formatter: (datum: DoanhThuTheoNgay) => 
        `${(datum.soTien / 1000).toFixed(0)}K`,
    },
    xAxis: {
      label: {
        formatter: (text: string) => dayjs(text).format('DD/MM'),
      },
    },
    yAxis: {
      label: {
        formatter: (text: string) => `${(Number(text) / 1000).toFixed(0)}K`,
      },
    },
    meta: {
      ngay: { alias: 'Ngày' },
      soTien: { alias: 'Doanh thu (VNĐ)' },
    },
  };

  return (
    <div style={{ padding: '24px' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Row gutter={16}>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Tổng số người chơi"
                value={tongNguoiChoi}
                prefix={<UserOutlined />}
                loading={loading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Tổng doanh thu"
                value={tongDoanhThu}
                prefix={<DollarOutlined />}
                suffix="VNĐ"
                loading={loading}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Tổng giao dịch"
                value={tongGiaoDich}
                prefix={<TransactionOutlined />}
                loading={loading}
              />
            </Card>
          </Col>
        </Row>

        <Card 
          title="Bộ lọc thời gian"
          extra={
            <RangePicker
              value={dateRange}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  setDateRange([dates[0], dates[1]]);
                }
              }}
              format="DD/MM/YYYY"
            />
          }
        >
          <p>Chọn khoảng thời gian để xem báo cáo doanh thu</p>
        </Card>

        <Card title="Biểu đồ doanh thu theo ngày" loading={loading}>
          {doanhThuTheoNgay.length > 0 ? (
            <Column {...chartConfig} />
          ) : (
            <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
              Không có dữ liệu trong khoảng thời gian đã chọn
            </div>
          )}
        </Card>

        <Card title="Bảng chi tiết doanh thu theo ngày" loading={loading}>
          <Table
            columns={columns}
            dataSource={doanhThuTheoNgay}
            rowKey="ngay"
            locale={{
              emptyText: 'Không có dữ liệu'
            }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Tổng ${total} ngày`,
            }}
            summary={(pageData) => {
              let tongTien = 0;
              let tongGD = 0;
              
              pageData.forEach(({ soTien, soGiaoDich }) => {
                tongTien += soTien;
                tongGD += soGiaoDich;
              });

              return pageData.length > 0 ? (
                <Table.Summary fixed>
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0}>
                      <strong>Tổng cộng</strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={1}>
                      <strong>{tongGD}</strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2}>
                      <strong>{tongTien.toLocaleString('vi-VN')} VNĐ</strong>
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                </Table.Summary>
              ) : null;
            }}
          />
        </Card>
      </Space>
    </div>
  );
};

export default StatisticsPage;