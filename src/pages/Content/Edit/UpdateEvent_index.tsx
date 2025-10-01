import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  Modal,
  message,
  Row,
  Select,
} from 'antd';
import dayjs from 'dayjs';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import React, { useEffect } from 'react';
import { db } from '../../../../config/firebaseConfig';

export type EventItem = {
  id: string;
  maNoiDung: string;
  tinhTrang: 'Đang diễn ra' | 'Sắp diễn ra' | 'Đã kết thúc';
  ngayTao: Date;
  ngayKetThuc: Date;
  moTa: string;
};

type Props = {
  visible: boolean;
  eventData?: EventItem;
  onClose: () => void;
  onUpdate: () => void;
};

const UpdateEventModal: React.FC<Props> = ({
  visible,
  eventData,
  onClose,
  onUpdate,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (eventData) {
      form.setFieldsValue({
        maNoiDung: eventData.maNoiDung,
        tinhTrang: eventData.tinhTrang,
        ngayTao: dayjs(eventData.ngayTao),
        ngayKetThuc: dayjs(eventData.ngayKetThuc),
        moTa: eventData.moTa,
      });
    } else {
      form.resetFields();
    }
  }, [eventData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const ngayTaoDate = values.ngayTao.toDate();
      const ngayKetThucDate = values.ngayKetThuc.toDate();

      if (ngayTaoDate > ngayKetThucDate) {
        message.error('Thời gian kết thúc phải sau thời gian bắt đầu!');
        return;
      }

      const data = {
        ThoiGianBatDauSuKien: ngayTaoDate,
        ThoiGianKetThucSuKien: ngayKetThucDate,
        TinhTrang: values.tinhTrang,
        MoTa: values.moTa,
      };

      if (eventData) {
        await updateDoc(doc(db, 'SuKien', eventData.maNoiDung), data);
        message.success('Cập nhật sự kiện thành công!');
      } else {
        if (!values.maNoiDung) {
          message.error('Vui lòng nhập mã sự kiện!');
          return;
        }
        const docRef = doc(db, 'SuKien', values.maNoiDung);
        const existing = await getDoc(docRef);
        if (existing.exists()) {
          message.error('Mã sự kiện đã tồn tại!');
          return;
        }
        await setDoc(docRef, data);
        message.success('Thêm sự kiện thành công!');
      }

      onUpdate();
      onClose();
    } catch (error) {
      console.error(error);
      message.error('Lưu sự kiện thất bại!');
    }
  };

  return (
    <Modal
      title={eventData ? 'Chỉnh sửa sự kiện' : 'Thêm sự kiện mới'}
      visible={visible}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form form={form} layout="vertical">
        {!eventData && (
          <Form.Item
            label="Sự kiện"
            name="maNoiDung"
            rules={[{ required: true, message: 'Vui lòng nhập mã sự kiện!' }]}
          >
            <Input placeholder="Nhập tên sự kiện " />
          </Form.Item>
        )}

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Tình trạng"
              name="tinhTrang"
              rules={[{ required: true, message: 'Vui lòng chọn tình trạng!' }]}
            >
              <Select>
                <Select.Option value="Đang diễn ra">Đang diễn ra</Select.Option>
                <Select.Option value="Sắp diễn ra">Sắp diễn ra</Select.Option>
                <Select.Option value="Đã kết thúc">Đã kết thúc</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Mô tả"
              name="moTa"
              rules={[
                { required: true, message: 'Vui lòng nhập tên file mô tả!' },
              ]}
            >
              <Input placeholder="Nhập Tên File .txt" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Thời gian bắt đầu"
              name="ngayTao"
              rules={[
                { required: true, message: 'Vui lòng chọn thời gian bắt đầu!' },
              ]}
            >
              <DatePicker showTime style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Thời gian kết thúc"
              name="ngayKetThuc"
              rules={[
                {
                  required: true,
                  message: 'Vui lòng chọn thời gian kết thúc!',
                },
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

export default UpdateEventModal;
