import { Request, Response } from 'express';

let giftcodes = [
  {
    id: 1,
    code: 'GIFTCODE123',
    amount: 100000,
    quantity: 50,
    status: 'Còn hạn',
    createdAt: '2025-09-22 10:00:00',
    expiredAt: '2025-12-31 23:59:59',
  },
  {
    id: 2,
    code: 'GIFTCODE456',
    amount: 200000,
    quantity: 0,
    status: 'Hết hạn',
    createdAt: '2025-08-01 14:00:00',
    expiredAt: '2025-09-01 00:00:00',
  },
  {
    id: 3,
    code: 'GIFTCODE789',
    amount: 50000,
    quantity: 20,
    status: 'Còn hạn',
    createdAt: '2025-09-10 09:30:00',
    expiredAt: '2025-10-30 23:59:59',
  },
];

export default {
  // Lấy danh sách giftcode
  'GET /api/giftcodes': (req: Request, res: Response) => {
    res.json({
      data: giftcodes,
      success: true,
    });
  },

  // Xóa giftcode theo id
  'DELETE /api/giftcodes': (req: Request, res: Response) => {
    const { ids } = req.body;
    giftcodes = giftcodes.filter((g) => !ids.includes(g.id));
    res.json({ success: true });
  },
};
