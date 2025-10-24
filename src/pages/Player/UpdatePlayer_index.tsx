import { Button, Col, Form, Input, InputNumber, Modal, Row, message } from 'antd';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import React, { useEffect } from 'react';
import { db } from '../../../config/firebaseConfig';

export type Player = {
  id: string;
  TenDangNhap: string;
  Email: string;
  Tien: number;
  LanCuoiNhanQua?: Date | null;
  ThongSoNguoiChoi?: any;
};

type Props = {
  visible: boolean;
  playerData?: Player;
  onClose: () => void;
  onUpdate: () => void;
};

const UpdatePlayerModal: React.FC<Props> = ({
  visible,
  playerData,
  onClose,
  onUpdate,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (playerData) {
      form.setFieldsValue({
        TenDangNhap: playerData.TenDangNhap,
        Email: playerData.Email,
        Tien: playerData.Tien,
      });
    } else {
      form.resetFields();
    }
  }, [playerData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        TenDangNhap: values.TenDangNhap,
        Email: values.Email,
        Tien: Number(values.Tien),
      };

      // Nếu đang sửa và có thay đổi Tên đăng nhập => xóa doc cũ, tạo doc mới
      if (playerData) {
        if (playerData.TenDangNhap !== values.TenDangNhap) {
          const oldRef = doc(db, 'TaiKhoan', playerData.id);
          const newRef = doc(db, 'TaiKhoan', values.TenDangNhap);
          const existing = await getDoc(newRef);
          if (existing.exists()) {
            message.error('Tên đăng nhập mới đã tồn tại!');
            return;
          }
          await setDoc(newRef, data);
          await deleteDoc(oldRef);
        } else {
          await updateDoc(doc(db, 'TaiKhoan', playerData.id), data);
        }
        message.success('Cập nhật người chơi thành công!');
      } else {
        const docRef = doc(db, 'TaiKhoan', values.TenDangNhap);
        const existing = await getDoc(docRef);
        if (existing.exists()) {
          message.error('Tên đăng nhập đã tồn tại!');
          return;
        }
        await setDoc(docRef, data);
        message.success('Thêm người chơi thành công!');
      }

      onUpdate();
      onClose();
    } catch (error) {
      console.error(error);
      message.error('Lưu người chơi thất bại!');
    }
  };

  return (
    <Modal
      title={playerData ? 'Chỉnh sửa người chơi' : 'Thêm người chơi'}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Tên đăng nhập"
              name="TenDangNhap"
              rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
            >
              <Input placeholder="Nhập tên đăng nhập" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Email"
              name="Email"
              rules={[{ required: true, message: 'Vui lòng nhập Email!' }]}
            >
              <Input placeholder="Nhập email" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Số tiền"
              name="Tien"
              rules={[{ required: true, message: 'Vui lòng nhập số tiền!' }]}
            >
              <InputNumber min={0} style={{ width: '100%' }} />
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

export default UpdatePlayerModal;
