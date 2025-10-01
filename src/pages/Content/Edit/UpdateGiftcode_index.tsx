import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  message,
  Row,
} from 'antd';
import dayjs from 'dayjs';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import React, { useEffect } from 'react';
import { db } from '../../../../config/firebaseConfig';

// Định nghĩa kiểu dữ liệu Giftcode
export type Giftcode = {
  id: string;
  code: string;
  amount: number;
  quantity: number;
  status: 'active' | 'expired';
  createdAt: Date;
  activatedAt?: Date | null;
  expiredAt: Date;
};

type Props = {
  visible: boolean;
  giftcodeData?: Giftcode;
  onClose: () => void;
  onUpdate: () => void;
};

const UpdateGiftcodeModal: React.FC<Props> = ({
  visible,
  giftcodeData,
  onClose,
  onUpdate,
}) => {
  const [form] = Form.useForm();
  // Khi giftcodeData thay đổi (chỉnh sửa hoặc thêm mới) → set giá trị vào form
  useEffect(() => {
    if (giftcodeData) {
      form.setFieldsValue({
        code: giftcodeData.code,
        amount: giftcodeData.amount,
        quantity: giftcodeData.quantity,
        createdAt: dayjs(giftcodeData.createdAt),
        activatedAt: giftcodeData.activatedAt
          ? dayjs(giftcodeData.activatedAt)
          : null,
        expiredAt: dayjs(giftcodeData.expiredAt),
      });
    } else {
      form.resetFields();
    }
  }, [giftcodeData, form]);

  // Xử lý khi nhấn Lưu
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const createdAtDate = values.createdAt.toDate();
      const expiredAtDate = values.expiredAt.toDate();
      const activatedAtDate = values.activatedAt
        ? values.activatedAt.toDate()
        : null;

      if (createdAtDate > expiredAtDate) {
        message.error('Ngày kết thúc phải sau ngày tạo!');
        return;
      }
      if (
        activatedAtDate &&
        (activatedAtDate < createdAtDate || activatedAtDate > expiredAtDate)
      ) {
        message.error(
          'Ngày kích hoạt phải nằm giữa ngày tạo và ngày kết thúc!',
        );
        return;
      }

      const data = {
        Tien: values.amount,
        SoLuongConLai: values.quantity,
        ThoiGianTao: createdAtDate,
        ThoiGianKichHoat: activatedAtDate || null,
        ThoiGianKetThuc: expiredAtDate,
      };

      if (giftcodeData) {
        await updateDoc(doc(db, 'MaQuaTang', giftcodeData.code), data);
        message.success('Cập nhật thành công!');
      } else {
        if (!values.code) {
          message.error('Vui lòng nhập mã giftcode!');
          return;
        }
        const docRef = doc(db, 'MaQuaTang', values.code);
        const existing = await getDoc(docRef);
        if (existing.exists()) {
          message.error('Mã giftcode đã tồn tại, vui lòng chọn mã khác!');
          return;
        }
        await setDoc(docRef, data);
        message.success('Thêm Giftcode thành công!');
      }

      onUpdate();
      onClose();
    } catch (error) {
      console.error(error);
      message.error('Lưu Giftcode thất bại!');
    }
  };
  // Giao diện form trong modal
  return (
    <Modal
      title={giftcodeData ? 'Chỉnh sửa Giftcode' : 'Thêm Giftcode'}
      visible={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          {!giftcodeData && (
            <Col span={12}>
              <Form.Item
                label="Mã Giftcode"
                name="code"
                rules={[
                  { required: true, message: 'Vui lòng nhập mã Giftcode!' },
                ]}
              >
                <Input placeholder="Nhập mã giftcode" />
              </Form.Item>
            </Col>
          )}
          <Col span={12}>
            <Form.Item
              label="Số tiền"
              name="amount"
              rules={[{ required: true, message: 'Vui lòng nhập số tiền!' }]}
            >
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Số lượng"
              name="quantity"
              rules={[{ required: true, message: 'Vui lòng nhập số lượng!' }]}
            >
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Ngày tạo"
              name="createdAt"
              rules={[{ required: true, message: 'Vui lòng chọn ngày tạo!' }]}
            >
              <DatePicker showTime style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Ngày kích hoạt" name="activatedAt">
              <DatePicker
                showTime
                style={{ width: '100%' }}
                placeholder="Chọn ngày kích hoạt "
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Ngày kết thúc"
              name="expiredAt"
              rules={[
                { required: true, message: 'Vui lòng chọn ngày kết thúc!' },
              ]}
            >
              <DatePicker showTime style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Row justify="end" gutter={8}>
          <Col>
            <Button onClick={onClose}>Hủy</Button>
          </Col>
          <Col>
            <Button type="primary" onClick={handleSubmit}>
              Lưu
            </Button>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default UpdateGiftcodeModal;
