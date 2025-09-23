import React, { useEffect } from 'react';
import { Modal, Form, Input, InputNumber, DatePicker, Row, Col, Button, message } from 'antd';
import dayjs from 'dayjs';

export type Giftcode = {
  id: number;
  code: string;
  amount: number;
  quantity: number;
  status?: string;
  createdAt?: string;
  expiredAt?: string;
};

interface UpdateGiftcodeModalProps {
  visible: boolean;
  giftcodeData?: Giftcode;
  onClose: () => void;
  onUpdate: () => void;
}

const UpdateGiftcodeModal: React.FC<UpdateGiftcodeModalProps> = ({
  visible,
  giftcodeData,
  onClose,
  onUpdate,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (giftcodeData) {
      form.setFieldsValue({
        id: giftcodeData.id,
        code: giftcodeData.code,
        amount: giftcodeData.amount,
        quantity: giftcodeData.quantity,
        startDate: giftcodeData.createdAt ? dayjs(giftcodeData.createdAt) : undefined,
        endDate: giftcodeData.expiredAt ? dayjs(giftcodeData.expiredAt) : undefined,
      });
    } else {
      form.resetFields();
    }
  }, [giftcodeData, form]);

  const handleUpdate = async () => {
    try {
      const values = await form.validateFields();
      // TODO: gọi API thêm / cập nhật ở đây
      message.success('Cập nhật thành công!');
      onUpdate();
      onClose();
    } catch {}
  };

  return (
    <Modal
      title={giftcodeData ? 'Chỉnh sửa Giftcode' : 'Thêm Giftcode'}
      visible={visible}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form form={form} layout="vertical">
        {/* Row 1 */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="id" label="ID Code" rules={[{ required: true }]}>
              <Input disabled={!!giftcodeData} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="code" label="Mã quà tặng" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>

        {/* Row 2 */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="amount" label="Số tiền" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="quantity" label="Số lượng" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
        </Row>

        {/* Row 3 */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="startDate" label="Ngày bắt đầu">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="endDate" label="Ngày kết thúc">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        {/* Footer buttons */}
        <Row justify="end" gutter={8}>
          <Col>
            <Button onClick={onClose}>Hủy</Button>
          </Col>
          <Col>
            <Button type="primary" onClick={handleUpdate}>
              Lưu
            </Button>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default UpdateGiftcodeModal;
