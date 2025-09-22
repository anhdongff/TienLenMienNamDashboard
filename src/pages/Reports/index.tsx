import { StatisticCard, ProCard } from '@ant-design/pro-components';
import { Row, Col, Table, Tag, Avatar, Progress } from 'antd';
import { Line, Column } from '@ant-design/plots';
import { useState, useEffect } from 'react';
import { request } from '@umijs/max';

const { Statistic } = StatisticCard;

// Định nghĩa types
interface DashboardStats {
  totalPlayers: number;
  onlinePlayers: number;
  peakOnlinePlayers: number;
  monthlyRevenue: number;
  todayTransactions: number;
  activeRooms: number;
  totalRooms: number;
  avgGameDuration: number;
  totalGamesPlayed: number;
  todayGamesPlayed: number;
  growthRate: {
    players: number;
    revenue: number;
    transactions: number;
    gamesPlayed: number;
  };
}

interface RevenueDataItem {
  month: string;
  revenue: number;
  transactions: number;
  players: number;
  gamesPlayed: number;
  avgBet: number;
}

interface PlayersDataItem {
  time: string;
  players: number;
  newPlayers: number;
  activeRooms: number;
  gamesStarted: number;
}

interface TopPlayer {
  rank: number;
  userId: string;
  username: string;
  totalWin: number;
  gamesWon: number;
  gamesPlayed: number;
  winRate: number;
  level: string;
  avatar: string;
}

interface Transaction {
  id: string;
  userId: string;
  username: string;
  amount: number;
  type: string;
  status: string;
  roomType: string;
  method: string;
  datetime: string;
}

const ReportsDashboard = () => {
  // States
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueDataItem[]>([]);
  const [playersData, setPlayersData] = useState<PlayersDataItem[]>([]);
  const [topPlayers, setTopPlayers] = useState<TopPlayer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch data functions
  const fetchDashboardStats = async () => {
    try {
      const response = await request('/api/dashboard/stats');
      if (response.success) {
        setDashboardStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  const fetchRevenueData = async () => {
    try {
      const response = await request('/api/dashboard/revenue');
      if (response.success) {
        setRevenueData(response.data);
      }
    } catch (error) {
      console.error('Error fetching revenue data:', error);
    }
  };

  const fetchPlayersData = async () => {
    try {
      const response = await request('/api/dashboard/players');
      if (response.success) {
        setPlayersData(response.data);
      }
    } catch (error) {
      console.error('Error fetching players data:', error);
    }
  };

  const fetchTopPlayers = async () => {
    try {
      const response = await request('/api/dashboard/top-players');
      if (response.success) {
        setTopPlayers(response.data);
      }
    } catch (error) {
      console.error('Error fetching top players:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await request('/api/dashboard/transactions');
      if (response.success) {
        setTransactions(response.data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  // Load all data
  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchDashboardStats(),
      fetchRevenueData(),
      fetchPlayersData(),
      fetchTopPlayers(),
      fetchTransactions()
    ]);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Chart configs
  const revenueConfig = {
    data: revenueData,
    xField: 'month',
    yField: 'revenue',
    point: { size: 5, shape: 'diamond' },
    line: { style: { stroke: '#1890ff', lineWidth: 2 } },
    tooltip: {
      formatter: (datum: RevenueDataItem) => ({
        name: 'Doanh thu',
        value: new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND'
        }).format(datum.revenue)
      }),
    },
    yAxis: {
      label: {
        formatter: (v: number) => `${(v / 1000000).toFixed(1)}M`,
      },
    },
    smooth: true,
  };

  const playersConfig = {
    data: playersData,
    xField: 'time',
    yField: 'players',
    point: { size: 4, shape: 'circle' },
    line: { style: { stroke: '#52c41a', lineWidth: 2 } },
    area: {
      style: {
        fill: 'l(270) 0:#ffffff 0.5:#7ec2f3 1:#1890ff',
        fillOpacity: 0.3,
      },
    },
    tooltip: {
      formatter: (datum: PlayersDataItem) => ({
        name: 'Số người chơi',
        value: `${datum.players} người`
      }),
    },
    smooth: true,
  };

  // Table columns
  const playerColumns = [
    {
      title: 'Hạng',
      dataIndex: 'rank',
      key: 'rank',
      width: 60,
      render: (rank: number) => <Tag color={rank <= 3 ? 'gold' : 'blue'}>{rank}</Tag>
    },
    {
      title: 'Người chơi',
      key: 'player',
      render: (record: TopPlayer) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar src={record.avatar} size="small" />
          <span>{record.username}</span>
        </div>
      )
    },
    {
      title: 'Level',
      dataIndex: 'level',
      key: 'level',
      render: (level: string) => (
        <Tag color={level === 'Diamond' ? 'purple' : level === 'Platinum' ? 'blue' : 'orange'}>
          {level}
        </Tag>
      )
    },
    {
      title: 'Tỷ lệ thắng',
      dataIndex: 'winRate',
      key: 'winRate',
      render: (rate: number) => (
        <Progress 
          percent={rate} 
          size="small" 
          format={(percent) => `${percent}%`}
        />
      )
    },
    {
      title: 'Tổng thắng',
      dataIndex: 'totalWin',
      key: 'totalWin',
      render: (amount: number) => (
        <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
          {new Intl.NumberFormat('vi-VN').format(amount)} VNĐ
        </span>
      )
    }
  ];

  const transactionColumns = [
    {
      title: 'Người chơi',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'deposit' ? 'green' : 'orange'}>
          {type === 'deposit' ? 'Nạp tiền' : 'Rút tiền'}
        </Tag>
      )
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => (
        <span style={{ fontWeight: 'bold' }}>
          {new Intl.NumberFormat('vi-VN').format(amount)} VNĐ
        </span>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          completed: 'success',
          pending: 'processing',
          failed: 'error'
        };
        const texts = {
          completed: 'Hoàn thành',
          pending: 'Đang xử lý',
          failed: 'Thất bại'
        };
        return <Tag color={colors[status as keyof typeof colors]}>{texts[status as keyof typeof texts]}</Tag>;
      }
    },
    {
      title: 'Thời gian',
      dataIndex: 'datetime',
      key: 'datetime',
      render: (datetime: string) => new Date(datetime).toLocaleString('vi-VN')
    }
  ];

  if (loading) {
    return <div style={{ padding: 24, textAlign: 'center' }}>Đang tải dữ liệu...</div>;
  }

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Báo cáo Tiến lên miền nam</h1>
      
      {/* Thống kê tổng quan */}
      <Row gutter={16}>
        <Col span={6}>
          <StatisticCard 
            statistic={{ 
              title: 'Tổng người chơi', 
              value: dashboardStats?.totalPlayers || 0,
              suffix: 'người'
            }} 
          />
        </Col>
        <Col span={6}>
          <StatisticCard 
            statistic={{ 
              title: 'Đang online', 
              value: dashboardStats?.onlinePlayers || 0,
              suffix: 'người'
            }} 
          />
        </Col>
        <Col span={6}>
          <StatisticCard 
            statistic={{ 
              title: 'Doanh thu tháng', 
              value: dashboardStats?.monthlyRevenue || 0,
              suffix: 'VNĐ'
            }} 
          />
        </Col>
        <Col span={6}>
          <StatisticCard 
            statistic={{ 
              title: 'Phòng hoạt động', 
              value: dashboardStats?.activeRooms || 0,
              suffix: `/${dashboardStats?.totalRooms || 0}`
            }} 
          />
        </Col>
      </Row>

      {/* Biểu đồ doanh thu */}
      <ProCard title="Biểu đồ doanh thu theo tháng" headerBordered style={{ marginTop: 24 }}>
        <div style={{ height: 300 }}>
          <Line {...revenueConfig} />
        </div>
      </ProCard>

      {/* Biểu đồ người chơi */}
      <ProCard title="Người chơi trong ngày" headerBordered style={{ marginTop: 24 }}>
        <div style={{ height: 300 }}>
          <Line {...playersConfig} />
        </div>
      </ProCard>

      {/* Top Players và Giao dịch */}
      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={12}>
          <ProCard title="Top người chơi" headerBordered>
            <Table
              dataSource={topPlayers}
              columns={playerColumns}
              pagination={false}
              size="small"
              rowKey="userId"
            />
          </ProCard>
        </Col>
        <Col span={12}>
          <ProCard title="Giao dịch gần đây" headerBordered>
            <Table
              dataSource={transactions.slice(0, 5)}
              columns={transactionColumns}
              pagination={false}
              size="small"
              rowKey="id"
            />
          </ProCard>
        </Col>
      </Row>
    </div>
  );
};

export default ReportsDashboard;