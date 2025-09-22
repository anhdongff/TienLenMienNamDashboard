import type { Request, Response } from 'express';

// API lấy thống kê tổng quan
const getDashboardStats = (_req: Request, res: Response) => {
  res.json({
    code: 200,
    success: true,
    data: {
      totalPlayers: 2850,
      onlinePlayers: 485,
      peakOnlinePlayers: 1240,
      monthlyRevenue: 15200000,
      todayTransactions: 156,
      activeRooms: 89,
      totalRooms: 150,
      avgGameDuration: 18, // phút
      totalGamesPlayed: 4580,
      todayGamesPlayed: 287,
      growthRate: {
        players: 18.5,
        revenue: 32.1,
        transactions: 15.8,
        gamesPlayed: 22.3
      }
    }
  });
};

// API lấy dữ liệu doanh thu theo tháng
const getRevenueData = (_req: Request, res: Response) => {
  res.json({
    code: 200,
    success: true,
    data: [
      { month: '01/2024', revenue: 8200000, transactions: 1245, players: 1890, gamesPlayed: 12500, avgBet: 6580 },
      { month: '02/2024', revenue: 9100000, transactions: 1412, players: 2020, gamesPlayed: 14200, avgBet: 6430 },
      { month: '03/2024', revenue: 8800000, transactions: 1389, players: 1950, gamesPlayed: 13800, avgBet: 6370 },
      { month: '04/2024', revenue: 10500000, transactions: 1556, players: 2100, gamesPlayed: 15600, avgBet: 6730 },
      { month: '05/2024', revenue: 11200000, transactions: 1698, players: 2280, gamesPlayed: 16900, avgBet: 6620 },
      { month: '06/2024', revenue: 10800000, transactions: 1567, players: 2050, gamesPlayed: 15670, avgBet: 6890 },
      { month: '07/2024', revenue: 12500000, transactions: 1821, players: 2420, gamesPlayed: 18200, avgBet: 6870 },
      { month: '08/2024', revenue: 13600000, transactions: 1967, players: 2650, gamesPlayed: 19670, avgBet: 6920 },
      { month: '09/2024', revenue: 12800000, transactions: 1845, players: 2480, gamesPlayed: 18450, avgBet: 6940 },
      { month: '10/2024', revenue: 14500000, transactions: 2098, players: 2720, gamesPlayed: 20980, avgBet: 6920 },
      { month: '11/2024', revenue: 15200000, transactions: 2246, players: 2850, gamesPlayed: 22460, avgBet: 6770 },
      { month: '12/2024', revenue: 16000000, transactions: 2412, players: 3050, gamesPlayed: 24120, avgBet: 6630 }
    ]
  });
};

// API lấy dữ liệu người chơi trong ngày
const getPlayersData = (_req: Request, res: Response) => {
  res.json({
    code: 200,
    success: true,
    data: [
      { time: '00:00', players: 125, newPlayers: 3, activeRooms: 28, gamesStarted: 45 },
      { time: '02:00', players: 98, newPlayers: 1, activeRooms: 22, gamesStarted: 32 },
      { time: '04:00', players: 76, newPlayers: 0, activeRooms: 18, gamesStarted: 28 },
      { time: '06:00', players: 89, newPlayers: 4, activeRooms: 21, gamesStarted: 35 },
      { time: '08:00', players: 145, newPlayers: 12, activeRooms: 32, gamesStarted: 58 },
      { time: '10:00', players: 245, newPlayers: 18, activeRooms: 55, gamesStarted: 89 },
      { time: '12:00', players: 320, newPlayers: 25, activeRooms: 72, gamesStarted: 125 },
      { time: '14:00', players: 385, newPlayers: 22, activeRooms: 86, gamesStarted: 145 },
      { time: '16:00', players: 295, newPlayers: 15, activeRooms: 65, gamesStarted: 98 },
      { time: '18:00', players: 420, newPlayers: 28, activeRooms: 95, gamesStarted: 165 },
      { time: '20:00', players: 485, newPlayers: 35, activeRooms: 110, gamesStarted: 195 },
      { time: '22:00', players: 450, newPlayers: 32, activeRooms: 102, gamesStarted: 178 }
    ]
  });
};

// API lấy thống kê phòng chơi
const getRoomStats = (_req: Request, res: Response) => {
  res.json({
    code: 200,
    success: true,
    data: {
      roomTypes: [
        {
          id: 'beginner',
          name: 'Phòng Tập Chơi',
          minBet: 1000,
          maxBet: 50000,
          activeRooms: 25,
          players: 180,
          gamesPlayed: 1250,
          revenue: 2800000
        },
        {
          id: 'normal', 
          name: 'Phòng Thường',
          minBet: 10000,
          maxBet: 200000,
          activeRooms: 35,
          players: 220,
          gamesPlayed: 1680,
          revenue: 5600000
        },
        {
          id: 'vip',
          name: 'Phòng VIP',
          minBet: 50000,
          maxBet: 1000000,
          activeRooms: 20,
          players: 65,
          gamesPlayed: 890,
          revenue: 4200000
        },
        {
          id: 'premium',
          name: 'Phòng Cao Cấp',
          minBet: 200000,
          maxBet: 5000000,
          activeRooms: 9,
          players: 20,
          gamesPlayed: 245,
          revenue: 2600000
        }
      ]
    }
  });
};

// API lấy danh sách giao dịch gần đây
const getRecentTransactions = (_req: Request, res: Response) => {
  res.json({
    code: 200,
    success: true,
    data: [
      {
        id: 'tx_001',
        userId: 'user_12345',
        username: 'TienLenPro2024',
        amount: 500000,
        type: 'deposit',
        status: 'completed',
        roomType: 'VIP',
        method: 'bank_transfer',
        datetime: '2024-09-22 14:30:25'
      },
      {
        id: 'tx_002',
        userId: 'user_67890', 
        username: 'MinhNamCards',
        amount: 350000,
        type: 'withdraw',
        status: 'pending',
        roomType: 'Normal',
        method: 'momo',
        datetime: '2024-09-22 14:25:10'
      },
      {
        id: 'tx_003',
        userId: 'user_11111',
        username: 'KingOfCards88',
        amount: 2000000,
        type: 'deposit',
        status: 'completed',
        roomType: 'Premium',
        method: 'bank_transfer',
        datetime: '2024-09-22 14:20:45'
      },
      {
        id: 'tx_004',
        userId: 'user_22222',
        username: 'LuckyPlayer99',
        amount: 150000,
        type: 'withdraw',
        status: 'completed',
        roomType: 'Beginner',
        method: 'zalopay',
        datetime: '2024-09-22 14:15:30'
      },
      {
        id: 'tx_005',
        userId: 'user_33333',
        username: 'CardMaster2024',
        amount: 800000,
        type: 'deposit',
        status: 'failed',
        roomType: 'VIP',
        method: 'bank_transfer',
        datetime: '2024-09-22 14:10:15'
      },
      {
        id: 'tx_006',
        userId: 'user_44444',
        username: 'TienLenExpert',
        amount: 1200000,
        type: 'withdraw',
        status: 'completed',
        roomType: 'VIP',
        method: 'bank_transfer',
        datetime: '2024-09-22 14:05:20'
      },
      {
        id: 'tx_007',
        userId: 'user_55555',
        username: 'SouthernCards',
        amount: 75000,
        type: 'deposit',
        status: 'completed',
        roomType: 'Normal',
        method: 'momo',
        datetime: '2024-09-22 14:00:45'
      }
    ]
  });
};

// API lấy top players
const getTopPlayers = (_req: Request, res: Response) => {
  res.json({
    code: 200,
    success: true,
    data: [
      {
        rank: 1,
        userId: 'user_top01',
        username: 'TienLenLegend',
        totalWin: 25600000,
        gamesWon: 1245,
        gamesPlayed: 1580,
        winRate: 78.8,
        level: 'Diamond',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TienLenLegend'
      },
      {
        rank: 2,
        userId: 'user_top02', 
        username: 'CardKingVN',
        totalWin: 22800000,
        gamesWon: 1156,
        gamesPlayed: 1456,
        winRate: 79.4,
        level: 'Diamond',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CardKingVN'
      },
      {
        rank: 3,
        userId: 'user_top03',
        username: 'SouthernMaster',
        totalWin: 19500000,
        gamesWon: 982,
        gamesPlayed: 1298,
        winRate: 75.7,
        level: 'Platinum',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=SouthernMaster'
      },
      {
        rank: 4,
        userId: 'user_top04',
        username: 'VictoryCards',
        totalWin: 18200000,
        gamesWon: 894,
        gamesPlayed: 1189,
        winRate: 75.2,
        level: 'Platinum',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=VictoryCards'
      },
      {
        rank: 5,
        userId: 'user_top05',
        username: 'TienLenPro888',
        totalWin: 16800000,
        gamesWon: 845,
        gamesPlayed: 1156,
        winRate: 73.1,
        level: 'Gold',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TienLenPro888'
      }
    ]
  });
};

// API lấy thống kê theo khoảng thời gian
const getAnalytics = (req: Request, res: Response) => {
  const { startDate, endDate, type } = req.query;
  
  let data = {};
  
  if (type === 'revenue') {
    data = {
      total: 15200000,
      average: 490322,
      growth: 32.1,
      breakdown: [
        { category: 'Phòng Tập Chơi', value: 2800000, percentage: 18.4 },
        { category: 'Phòng Thường', value: 5600000, percentage: 36.8 },
        { category: 'Phòng VIP', value: 4200000, percentage: 27.6 },
        { category: 'Phòng Cao Cấp', value: 2600000, percentage: 17.1 }
      ]
    };
  } else if (type === 'players') {
    data = {
      total: 2850,
      active: 1980,
      new: 285,
      returning: 1695,
      retentionRate: 73.2,
      avgSessionTime: 45, // phút
      avgGamesPerSession: 5.8
    };
  } else if (type === 'games') {
    data = {
      totalGames: 22460,
      completedGames: 21890,
      abandonedGames: 570,
      completionRate: 97.5,
      avgGameDuration: 18.5, // phút
      peakHour: '20:00-21:00'
    };
  }

  res.json({
    code: 200,
    success: true,
    data,
    query: { startDate, endDate, type }
  });
};

// API lấy cảnh báo hệ thống
const getSystemAlerts = (_req: Request, res: Response) => {
  res.json({
    code: 200,
    success: true,
    data: [
      {
        id: 'alert_001',
        type: 'warning',
        title: 'Tải server cao',
        message: 'Server game Tiến lên miền nam đang chịu tải 82%, có 485 người chơi online',
        datetime: '2024-09-22 14:45:00',
        status: 'active'
      },
      {
        id: 'alert_002',
        type: 'info', 
        title: 'Sự kiện đặc biệt',
        message: 'Event "Đại hội Tiến lên" sẽ bắt đầu vào 19h tối nay',
        datetime: '2024-09-22 10:00:00',
        status: 'scheduled'
      },
      {
        id: 'alert_003',
        type: 'error',
        title: 'Lỗi thanh toán',
        message: 'Phát hiện 2 giao dịch nạp tiền qua MoMo bị lỗi',
        datetime: '2024-09-22 09:30:00',
        status: 'resolved'
      },
      {
        id: 'alert_004',
        type: 'success',
        title: 'Milestone đạt được',
        message: 'Đã có 3000 người chơi đăng ký trong tháng này!',
        datetime: '2024-09-22 08:15:00',
        status: 'completed'
      }
    ]
  });
};

// API lấy thống kê game sessions
const getGameSessions = (_req: Request, res: Response) => {
  res.json({
    code: 200,
    success: true,
    data: [
      {
        sessionId: 'session_001',
        roomId: 'room_vip_01',
        roomName: 'VIP - Bàn 1',
        players: ['TienLenPro2024', 'CardMaster88', 'LuckyWin99', 'KingOfCards'],
        startTime: '2024-09-22 14:25:00',
        endTime: '2024-09-22 14:48:30',
        duration: 23.5, // phút
        totalBet: 2400000,
        winner: 'TienLenPro2024',
        status: 'completed'
      },
      {
        sessionId: 'session_002',
        roomId: 'room_normal_05',
        roomName: 'Thường - Bàn 5',
        players: ['NewPlayer01', 'CardFan2024', 'TienLenBeginner'],
        startTime: '2024-09-22 14:30:00',
        endTime: null,
        duration: null,
        totalBet: 180000,
        winner: null,
        status: 'playing'
      },
      {
        sessionId: 'session_003',
        roomId: 'room_premium_01',
        roomName: 'Cao Cấp - Bàn 1',
        players: ['TienLenLegend', 'VIP_Player_01'],
        startTime: '2024-09-22 14:20:00',
        endTime: '2024-09-22 14:52:15',
        duration: 32.25,
        totalBet: 8500000,
        winner: 'TienLenLegend',
        status: 'completed'
      }
    ]
  });
};

export default {
  'GET /api/dashboard/stats': getDashboardStats,
  'GET /api/dashboard/revenue': getRevenueData,
  'GET /api/dashboard/players': getPlayersData,
  'GET /api/dashboard/room-stats': getRoomStats,
  'GET /api/dashboard/transactions': getRecentTransactions,
  'GET /api/dashboard/top-players': getTopPlayers,
  'GET /api/dashboard/analytics': getAnalytics,
  'GET /api/dashboard/alerts': getSystemAlerts,
  'GET /api/dashboard/game-sessions': getGameSessions,
};