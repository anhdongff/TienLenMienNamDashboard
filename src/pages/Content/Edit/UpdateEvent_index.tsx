import React, { useEffect } from 'react';
import { Modal, Form, Input, DatePicker, Row, Col, Button, message, Select } from 'antd';
import dayjs from 'dayjs';

export type EventItem = {
  id: number;
  maNoiDung: string;
  tenNoiDung: string;
  tinhTrang?: string;
  ngayTao?: string;
  ngayKetThuc?: string;
  moTa?: string;
};

interface UpdateEventModalProps {
  visible: boolean;
  eventData?: EventItem;
  onClose: () => void;
  onUpdate: () => void;
}

const UpdateEventModal: React.FC<UpdateEventModalProps> = ({ visible, eventData, onClose, onUpdate }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (eventData) {
      form.setFieldsValue({
        ...eventData,
        ngayTao: eventData.ngayTao ? dayjs(eventData.ngayTao) : undefined,
        ngayKetThuc: eventData.ngayKetThuc ? dayjs(eventData.ngayKetThuc) : undefined,
      });
    } else {
      form.resetFields();
    }
  }, [eventData, form]);

  const handleUpdate = async () => {
    try {
      const values = await form.validateFields();
      // TODO: gọi API thêm/cập nhật event
      message.success('Cập nhật thành công!');
      onUpdate();
      onClose();
    } catch {}
  };

  return (
    <Modal
      title={eventData ? 'Chỉnh sửa Event' : 'Thêm Event'}
      visible={visible}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="maNoiDung" label="Mã nội dung" rules={[{ required: true }]}>
              <Input disabled={!!eventData} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="tenNoiDung" label="Tên sự kiện" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="tinhTrang" label="Tình trạng" rules={[{ required: true }]}>
              <Select>
                <Select.Option value="Đang diễn ra">Đang diễn ra</Select.Option>
                <Select.Option value="Sắp diễn ra">Sắp diễn ra</Select.Option>
                <Select.Option value="Đã kết thúc">Đã kết thúc</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="moTa" label="Mô tả">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="ngayTao" label="Ngày Tạo">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="ngayKetThuc" label="Ngày Kết Thúc">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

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

export default UpdateEventModal;
