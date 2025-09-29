import { Request, Response } from 'express';

let supports = [
  {
    id: 1,
    maYeuCau: 'YC1',
    maNguoiChoi: 'Player01',
    maQuanTri: 'QT1',
    loaiYeuCau: 'Nạp tiền',
    ngayTao: '2025-09-01 09:00:00',
    trangThai: 'Đang xử lý',
  },
  {
    id: 2,
    maYeuCau: 'YC2',
    maNguoiChoi: 'Player02',
    maQuanTri: 'QT1',
    loaiYeuCau: 'Lỗi game',
    ngayTao: '2025-09-05 14:30:00',
    trangThai: 'Chờ xử lý',
  },
  {
    id: 3,
    maYeuCau: 'YC3',
    maNguoiChoi: 'Player01',
    maQuanTri: 'QT1',
    loaiYeuCau: 'Tài khoản',
    ngayTao: '2025-09-10 10:15:00',
    trangThai: 'Đã xử lý',
  },
];

export default {
  // Lấy danh sách yêu cầu hỗ trợ
  'GET /api/supports': (req: Request, res: Response) => {
    res.json({ data: supports, success: true });
  },

  // Xóa yêu cầu hỗ trợ theo id
  'DELETE /api/supports': (req: Request, res: Response) => {
    const { ids } = req.body;
    supports = supports.filter((s) => !ids.includes(s.id));
    res.json({ success: true });
  },

  // Thêm hoặc cập nhật yêu cầu hỗ trợ
  'POST /api/supports': (req: Request, res: Response) => {
    const data = req.body;
    if (data.id) {
      // update
      supports = supports.map((s) => (s.id === data.id ? { ...s, ...data } : s));
    } else {
      // add
      const newId = supports.length ? Math.max(...supports.map((s) => s.id)) + 1 : 1;
      supports.push({ ...data, id: newId });
    }
    res.json({ success: true });
  },
};
