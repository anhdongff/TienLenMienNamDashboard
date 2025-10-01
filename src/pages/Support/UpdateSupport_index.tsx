import { Button, Form, Modal, message, Select } from 'antd';
import { doc, updateDoc } from 'firebase/firestore';
import React, { useEffect } from 'react';
import { db } from '../../../config/firebaseConfig';

// Kiểu dữ liệu
export type SupportItem = {
  id: string;
  nguoiChoi: string;
  loaiYeuCau: string;
  trangThai: string;
  thoiGianYeuCau: Date;
};

type Props = {
  visible: boolean;
  supportData?: SupportItem;
  onClose: () => void;
  onUpdate: () => void;
};

const UpdateSupportModal: React.FC<Props> = ({
  visible,
  supportData,
  onClose,
  onUpdate,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (supportData) {
      form.setFieldsValue({
        trangThai: supportData.trangThai,
      });
    } else {
      form.resetFields();
    }
  }, [supportData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!supportData) return;

      await updateDoc(doc(db, 'ChamSocKhachHang', supportData.id), {
        TrangThai: values.trangThai,
      });
      message.success('Cập nhật trạng thái thành công!');
      onUpdate();
      onClose();
    } catch (error) {
      console.error(error);
      message.error('Cập nhật thất bại!');
    }
  };

  return (
    <Modal
      title="Cập nhật trạng thái yêu cầu"
      visible={visible}
      onCancel={onClose}
      footer={null}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="Trạng thái"
          name="trangThai"
          rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}
        >
          <Select>
            <Select.Option value="Chờ xử lý">Chờ xử lý</Select.Option>
            <Select.Option value="Đang xử lý">Đang xử lý</Select.Option>
            <Select.Option value="Đã xử lý">Đã xử lý</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item>
          <Button onClick={onClose} style={{ marginRight: 8 }}>
            Hủy
          </Button>
          <Button type="primary" onClick={handleSubmit}>
            Lưu
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UpdateSupportModal;
