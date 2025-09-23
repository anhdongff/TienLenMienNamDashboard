import React, { useEffect } from 'react';
import { Modal, Form, Input, DatePicker, Row, Col, Button, message, Select } from 'antd';
import dayjs from 'dayjs';

export type SupportItem = {
  id: number;
  maYeuCau: string;
  maNguoiChoi: string;
  maQuanTri: string;
  loaiYeuCau: string;
  ngayTao?: string;
  trangThai?: string;
};

interface UpdateSupportModalProps {
  visible: boolean;
  supportData?: SupportItem;
  onClose: () => void;
  onUpdate: () => void;
}

const UpdateSupportModal: React.FC<UpdateSupportModalProps> = ({ visible, supportData, onClose, onUpdate }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (supportData) {
      form.setFieldsValue({
        ...supportData,
        ngayTao: supportData.ngayTao ? dayjs(supportData.ngayTao) : undefined,
      });
    } else {
      form.resetFields();
    }
  }, [supportData, form]);

  const handleUpdate = async () => {
    try {
      const values = await form.validateFields();
      await fetch('/api/supports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...supportData,
          ...values,
          ngayTao: values.ngayTao ? values.ngayTao.format('YYYY-MM-DD HH:mm:ss') : undefined,
        }),
      });
      message.success('Cập nhật thành công!');
      onUpdate();
      onClose();
    } catch {}
  };

  return (
    <Modal
      title={supportData ? 'Chỉnh sửa Yêu cầu' : 'Thêm Yêu cầu'}
      visible={visible}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="maYeuCau" label="Mã Yêu cầu" rules={[{ required: true }]}>
              <Input disabled={!!supportData} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="maNguoiChoi" label="Mã Người chơi" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="maQuanTri" label="Mã Quản trị" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="loaiYeuCau" label="Loại yêu cầu" rules={[{ required: true }]}>
              <Select>
                <Select.Option value="Nạp tiền">Nạp tiền</Select.Option>
                <Select.Option value="Lỗi game">Lỗi game</Select.Option>
                <Select.Option value="Tài khoản">Tài khoản</Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="ngayTao" label="Ngày Tạo">
              <DatePicker style={{ width: '100%' }} showTime />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="trangThai" label="Trạng Thái" rules={[{ required: true }]}>
              <Select>
                <Select.Option value="Đang xử lý">Đang xử lý</Select.Option>
                <Select.Option value="Chờ xử lý">Chờ xử lý</Select.Option>
                <Select.Option value="Đã xử lý">Đã xử lý</Select.Option>
              </Select>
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

export default UpdateSupportModal;
