import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, DatePicker, Space, Select, Table, Spin } from 'antd';
import { DollarOutlined, RiseOutlined, FallOutlined, LineChartOutlined } from '@ant-design/icons';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../../../config/firebaseConfig';
import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/vi';

dayjs.locale('vi');

interface LichSuGiaoDich {
  MaGiaoDich: string;
  PhuongThuc: string;
  SoTien: number;
  ThoiGianHoanThanh: number;
  ThoiGianTao: number;
  TrangThai: string;
  UserId: string;
}

interface DoanhThuTheoNgay {
  ngay: string;
  doanhThu: number;
  soGiaoDich: number;
}

interface DoanhThuTheoThang {
  thang: string;
  doanhThu: number;
}

const RevenueReportPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<Dayjs>(dayjs());
  const [tongDoanhThu, setTongDoanhThu] = useState(0);
  const [doanhThuThangTruoc, setDoanhThuThangTruoc] = useState(0);
  const [tiLeThayDoi, setTiLeThayDoi] = useState(0);
  const [doanhThuTheoNgay, setDoanhThuTheoNgay] = useState<DoanhThuTheoNgay[]>([]);
  const [doanhThuTheoThang, setDoanhThuTheoThang] = useState<DoanhThuTheoThang[]>([]);
  const [compareMode, setCompareMode] = useState<'day' | 'month'>('day');

  useEffect(() => {
    fetchRevenueData();
  }, [selectedMonth]);

  const fetchRevenueData = async () => {
    setLoading(true);
    try {
      // Lấy dữ liệu từ collection LichSuGiaoDich
      const lichSuGiaoDichSnapshot = await getDocs(collection(db, 'LichSuGiaoDich'));
      const giaoDichList: LichSuGiaoDich[] = [];
      
      lichSuGiaoDichSnapshot.forEach((doc) => {
        const data = doc.data() as LichSuGiaoDich;
        // Chỉ lấy giao dịch hoàn thành
        if (data.TrangThai === 'Hoàn thành') {
          giaoDichList.push(data);
        }
      });

      // Tính doanh thu tháng hiện tại
      const startOfMonth = selectedMonth.startOf('month').valueOf();
      const endOfMonth = selectedMonth.endOf('month').valueOf();
      
      const doanhThuThangNay = giaoDichList
        .filter(gd => {
          const thoiGian = gd.ThoiGianHoanThanh || gd.ThoiGianTao;
          return thoiGian >= startOfMonth && thoiGian <= endOfMonth;
        })
        .reduce((sum, gd) => sum + gd.SoTien, 0);

      setTongDoanhThu(doanhThuThangNay);

      // Tính doanh thu tháng trước
      const startOfPrevMonth = selectedMonth.subtract(1, 'month').startOf('month').valueOf();
      const endOfPrevMonth = selectedMonth.subtract(1, 'month').endOf('month').valueOf();
      
      const doanhThuThangTrc = giaoDichList
        .filter(gd => {
          const thoiGian = gd.ThoiGianHoanThanh || gd.ThoiGianTao;
          return thoiGian >= startOfPrevMonth && thoiGian <= endOfPrevMonth;
        })
        .reduce((sum, gd) => sum + gd.SoTien, 0);

      setDoanhThuThangTruoc(doanhThuThangTrc);

      // Tính tỷ lệ thay đổi
      const tiLe = doanhThuThangTrc > 0 
        ? ((doanhThuThangNay - doanhThuThangTrc) / doanhThuThangTrc) * 100 
        : doanhThuThangNay > 0 ? 100 : 0;
      setTiLeThayDoi(tiLe);

      // Tính doanh thu theo từng ngày trong tháng
      const soNgayTrongThang = selectedMonth.daysInMonth();
      const doanhThuNgay: DoanhThuTheoNgay[] = [];
      
      for (let i = 1; i <= soNgayTrongThang; i++) {
        const ngayHienTai = selectedMonth.date(i);
        const startOfDay = ngayHienTai.startOf('day').valueOf();
        const endOfDay = ngayHienTai.endOf('day').valueOf();
        
        const giaoDichNgay = giaoDichList.filter(gd => {
          const thoiGian = gd.ThoiGianHoanThanh || gd.ThoiGianTao;
          return thoiGian >= startOfDay && thoiGian <= endOfDay;
        });

        const doanhThu = giaoDichNgay.reduce((sum, gd) => sum + gd.SoTien, 0);
        
        doanhThuNgay.push({
          ngay: `${i}/${selectedMonth.month() + 1}`,
          doanhThu: doanhThu,
          soGiaoDich: giaoDichNgay.length
        });
      }

      setDoanhThuTheoNgay(doanhThuNgay);

      // Tính doanh thu 6 tháng gần nhất để so sánh
      const doanhThuThang: DoanhThuTheoThang[] = [];
      for (let i = 5; i >= 0; i--) {
        const thang = selectedMonth.subtract(i, 'month');
        const startOfM = thang.startOf('month').valueOf();
        const endOfM = thang.endOf('month').valueOf();
        
        const doanhThu = giaoDichList
          .filter(gd => {
            const thoiGian = gd.ThoiGianHoanThanh || gd.ThoiGianTao;
            return thoiGian >= startOfM && thoiGian <= endOfM;
          })
          .reduce((sum, gd) => sum + gd.SoTien, 0);

        doanhThuThang.push({
          thang: `Tháng ${thang.month() + 1}/${thang.year()}`,
          doanhThu: doanhThu
        });
      }

      setDoanhThuTheoThang(doanhThuThang);
      
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu doanh thu:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('vi-VN') + ' VND';
  };

  const onMonthChange = (date: Dayjs | null) => {
    if (date) {
      setSelectedMonth(date);
    }
  };

  const columns = [
    {
      title: 'Ngày',
      dataIndex: 'ngay',
      key: 'ngay',
      width: 100,
    },
    {
      title: 'Số giao dịch',
      dataIndex: 'soGiaoDich',
      key: 'soGiaoDich',
      align: 'right' as const,
      width: 150,
      sorter: (a: DoanhThuTheoNgay, b: DoanhThuTheoNgay) => a.soGiaoDich - b.soGiaoDich,
    },
    {
      title: 'Doanh thu',
      dataIndex: 'doanhThu',
      key: 'doanhThu',
      align: 'right' as const,
      render: (value: number) => (
        <span style={{ color: '#52c41a', fontWeight: 500 }}>
          {formatCurrency(value)}
        </span>
      ),
      sorter: (a: DoanhThuTheoNgay, b: DoanhThuTheoNgay) => a.doanhThu - b.doanhThu,
    },
  ];

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Bộ lọc */}
        <Card>
          <Row gutter={16} align="middle">
            <Col>
              <Space>
                <span style={{ fontWeight: 500 }}>Chọn tháng:</span>
                <DatePicker
                  picker="month"
                  value={selectedMonth}
                  onChange={onMonthChange}
                  format="MM/YYYY"
                  placeholder="Chọn tháng"
                  style={{ width: 200 }}
                />
              </Space>
            </Col>
            <Col>
              <Space>
                <span style={{ fontWeight: 500 }}>Chế độ xem:</span>
                <Select
                  value={compareMode}
                  onChange={(value: 'day' | 'month') => setCompareMode(value)}
                  style={{ width: 220 }}
                >
                  <Select.Option value="day">Theo ngày trong tháng</Select.Option>
                  <Select.Option value="month">So sánh 6 tháng</Select.Option>
                </Select>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Thống kê tổng quan */}
        <Row gutter={16}>
          <Col xs={24} sm={12} lg={8}>
            <Card bordered={false}>
              <Statistic
                title={`Tổng doanh thu tháng ${selectedMonth.month() + 1}/${selectedMonth.year()}`}
                value={tongDoanhThu}
                prefix={<DollarOutlined />}
                loading={loading}
                formatter={(value) => formatCurrency(Number(value))}
                valueStyle={{ color: '#3f8600', fontSize: '24px' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card bordered={false}>
              <Statistic
                title="Doanh thu tháng trước"
                value={doanhThuThangTruoc}
                prefix={<LineChartOutlined />}
                loading={loading}
                formatter={(value) => formatCurrency(Number(value))}
                valueStyle={{ fontSize: '24px' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card bordered={false}>
              <Statistic
                title="So với tháng trước"
                value={Math.abs(tiLeThayDoi).toFixed(2)}
                prefix={tiLeThayDoi >= 0 ? <RiseOutlined /> : <FallOutlined />}
                suffix="%"
                loading={loading}
                valueStyle={{ 
                  color: tiLeThayDoi >= 0 ? '#3f8600' : '#cf1322',
                  fontSize: '24px'
                }}
              />
            </Card>
          </Col>
        </Row>

        {/* Biểu đồ doanh thu */}
        {compareMode === 'day' ? (
          <Card 
            title={`Doanh thu theo ngày - Tháng ${selectedMonth.month() + 1}/${selectedMonth.year()}`} 
            bordered={false}
          >
            <Spin spinning={loading}>
              <div style={{ height: 400, overflowX: 'auto', overflowY: 'hidden' }}>
                <div style={{ position: 'relative', height: '100%', minWidth: Math.max(800, doanhThuTheoNgay.length * 30) }}>
                  {doanhThuTheoNgay.length > 0 && (
                    <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                      {/* Grid lines */}
                      {[0, 1, 2, 3, 4].map((i) => (
                        <line
                          key={`grid-${i}`}
                          x1="60"
                          y1={50 + i * 75}
                          x2="95%"
                          y2={50 + i * 75}
                          stroke="#f0f0f0"
                          strokeWidth="1"
                        />
                      ))}
                      
                      {/* Y-axis labels */}
                      {[0, 1, 2, 3, 4].map((i) => {
                        const maxValue = Math.max(...doanhThuTheoNgay.map(d => d.doanhThu), 1);
                        const value = maxValue - (maxValue / 4) * i;
                        return (
                          <text
                            key={`y-label-${i}`}
                            x="50"
                            y={50 + i * 75 + 5}
                            textAnchor="end"
                            fontSize="12"
                            fill="#666"
                          >
                            {value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : `${(value / 1000).toFixed(0)}K`}
                          </text>
                        );
                      })}
                      
                      {/* Line chart */}
                      {doanhThuTheoNgay.length > 1 && (
                        <polyline
                          points={doanhThuTheoNgay.map((item, index) => {
                            const maxValue = Math.max(...doanhThuTheoNgay.map(d => d.doanhThu), 1);
                            const chartWidth = typeof window !== 'undefined' ? Math.max(window.innerWidth * 0.85, 700) : 700;
                            const x = 60 + (index / (doanhThuTheoNgay.length - 1)) * (chartWidth - 100);
                            const y = 350 - (item.doanhThu / maxValue) * 290;
                            return `${x},${y}`;
                          }).join(' ')}
                          fill="none"
                          stroke="#1890ff"
                          strokeWidth="2"
                        />
                      )}
                      
                      {/* Data points */}
                      {doanhThuTheoNgay.map((item, index) => {
                        const maxValue = Math.max(...doanhThuTheoNgay.map(d => d.doanhThu), 1);
                        const chartWidth = typeof window !== 'undefined' ? Math.max(window.innerWidth * 0.85, 700) : 700;
                        const x = 60 + (index / Math.max(doanhThuTheoNgay.length - 1, 1)) * (chartWidth - 100);
                        const y = 350 - (item.doanhThu / maxValue) * 290;
                        return (
                          <g key={`point-${index}`}>
                            <circle cx={x} cy={y} r="4" fill="#1890ff" />
                            <title>{`Ngày ${item.ngay}: ${formatCurrency(item.doanhThu)} (${item.soGiaoDich} giao dịch)`}</title>
                            {(index % Math.ceil(doanhThuTheoNgay.length / 15) === 0 || index === doanhThuTheoNgay.length - 1) && (
                              <text
                                x={x}
                                y="380"
                                textAnchor="middle"
                                fontSize="11"
                                fill="#666"
                              >
                                {item.ngay.split('/')[0]}
                              </text>
                            )}
                          </g>
                        );
                      })}
                      
                      {/* Axis labels */}
                      <text x="15" y="200" textAnchor="middle" fontSize="12" fill="#666" transform="rotate(-90, 15, 200)">
                        Doanh thu (VND)
                      </text>
                      <text x="50%" y="395" textAnchor="middle" fontSize="12" fill="#666">
                        Ngày trong tháng
                      </text>
                    </svg>
                  )}
                </div>
              </div>
            </Spin>
          </Card>
        ) : (
          <Card title="So sánh doanh thu 6 tháng gần nhất" bordered={false}>
            <Spin spinning={loading}>
              <div style={{ height: 400, display: 'flex', alignItems: 'flex-end', padding: '20px 50px', gap: '10px' }}>
                {doanhThuTheoThang.map((item, index) => {
                  const maxValue = Math.max(...doanhThuTheoThang.map(d => d.doanhThu), 1);
                  const height = maxValue > 0 ? (item.doanhThu / maxValue) * 300 : 0;
                  return (
                    <div
                      key={`bar-${index}`}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <div style={{ 
                        fontSize: '12px', 
                        fontWeight: 500, 
                        color: '#52c41a',
                        minHeight: '20px'
                      }}>
                        {item.doanhThu >= 1000000 ? `${(item.doanhThu / 1000000).toFixed(1)}M` : `${(item.doanhThu / 1000).toFixed(0)}K`}
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: `${height}px`,
                          background: 'linear-gradient(180deg, #73d13d 0%, #52c41a 100%)',
                          borderRadius: '8px 8px 0 0',
                          transition: 'all 0.3s',
                          cursor: 'pointer',
                          boxShadow: '0 2px 8px rgba(82, 196, 26, 0.2)'
                        }}
                        title={`${item.thang}: ${formatCurrency(item.doanhThu)}`}
                      />
                      <div style={{ 
                        fontSize: '11px', 
                        color: '#666',
                        textAlign: 'center',
                        lineHeight: '1.2'
                      }}>
                        {item.thang}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Spin>
          </Card>
        )}

        {/* Bảng chi tiết theo ngày */}
        {compareMode === 'day' && (
          <Card title="Chi tiết doanh thu theo ngày" bordered={false}>
            <Table
              columns={columns}
              dataSource={doanhThuTheoNgay}
              loading={loading}
              rowKey="ngay"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} của ${total} ngày`,
              }}
              locale={{
                emptyText: 'Không có dữ liệu',
              }}
              scroll={{ y: 400 }}
            />
          </Card>
        )}
      </Space>
    </div>
  );
};

export default RevenueReportPage;