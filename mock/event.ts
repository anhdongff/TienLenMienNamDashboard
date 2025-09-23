import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

let events = [
  {
    id: 1,
    maNoiDung: 'ND1',
    tenNoiDung: 'Sự kiện Trung Thu',
    tinhTrang: 'Đang diễn ra',
    ngayTao: '2025-09-01 09:00:00',
    ngayKetThuc: '2025-09-30 23:59:59',
    moTa: 'Chi tiết sự kiện Trung Thu...',
    filePath: 'SuKienTrungThu.txt',
  },
  {
    id: 2,
    maNoiDung: 'ND2',
    tenNoiDung: 'Sự kiện Tết Nguyên Đán',
    tinhTrang: 'Sắp diễn ra',
    ngayTao: '2025-12-01 09:00:00',
    ngayKetThuc: '2026-01-31 23:59:59',
    moTa: 'Chi tiết sự kiện Tết Nguyên Đán...',
    filePath: 'SuKienTet.txt',
  },
  {
    id: 3,
    maNoiDung: 'ND3',
    tenNoiDung: 'Sự kiện Giáng Sinh',
    tinhTrang: 'Đã kết thúc',
    ngayTao: '2024-12-01 09:00:00',
    ngayKetThuc: '2024-12-31 23:59:59',
    moTa: 'Chi tiết sự kiện Giáng Sinh...',
    filePath: 'SuKienGiangSinh.txt',
  },
];

export default {
  // Lấy danh sách event
  'GET /api/events': (req: Request, res: Response) => {
    res.json({ data: events, success: true });
  },

  // Xóa event theo id
  'DELETE /api/events': (req: Request, res: Response) => {
    const { ids } = req.body;
    events = events.filter((e) => !ids.includes(e.id));
    res.json({ success: true });
  },

  // Lấy nội dung chi tiết từ file
  'GET /api/events/detail': (req: Request, res: Response) => {
    const { id } = req.query;
    const event = events.find((e) => e.id === Number(id));
    if (!event) {
      res.status(404).json({ success: false, message: 'Không tìm thấy event' });
      return;
    }
    const fileFullPath = path.join(__dirname, event.filePath);
    let content = event.moTa;
    try {
      if (fs.existsSync(fileFullPath)) {
        content = fs.readFileSync(fileFullPath, 'utf-8');
      }
    } catch (err) {
      console.error(err);
    }
    res.json({ success: true, data: content });
  },
};
