import type { TabsProps } from 'antd';
import { Button, Col, Form, Input, Row, Tabs } from 'antd';
import React from 'react';

const SettingsPage = () => {
  const [personalForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [deleteForm] = Form.useForm();

  const onPersonalFinish = (values: any) => {
    console.log('Personal Info Updated:', values);
  };

  const onPasswordFinish = (values: any) => {
    console.log('Password Updated:', values);
  };

  const onDeleteFinish = (values: any) => {
    console.log('Account Deletion Confirmed:', values);
    // Add deletion logic here
  };

  const items: TabsProps['items'] = [
    {
      key: 'personal',
      label: 'Cá Nhân',
      children: (
        <Form
          form={personalForm}
          layout="vertical"
          initialValues={{
            lastName: 'Nguyen',
            firstName: 'Thanh',
            phoneNumber: '0912345678',
            email: 'thptdaian.nguyenngocthanhk1922@gmail.com',
          }}
          onFinish={onPersonalFinish}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Họ"
                name="lastName"
                rules={[{ required: true, message: 'Vui lòng nhập họ!' }]}
              >
                <Input style={{ height: '40px', width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Tên"
                name="firstName"
                rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}
              >
                <Input style={{ height: '40px', width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          {/* --- Đã thay Tên Hiển Thị thành Số Điện Thoại --- */}
          <Form.Item
            label="Số Điện Thoại"
            name="phoneNumber"
            rules={[
              { required: true, message: 'Vui lòng nhập số điện thoại!' },
              {
                pattern: /^[0-9]{9,11}$/,
                message: 'Số điện thoại không hợp lệ!',
              },
            ]}
          >
            <Input
              style={{ height: '40px', width: '100%' }}
              maxLength={11}
              placeholder="Nhập số điện thoại"
            />
          </Form.Item>

          <Form.Item
            label="Địa Chỉ Email"
            name="email"
            rules={[
              {
                required: true,
                type: 'email',
                message: 'Vui lòng nhập email hợp lệ!',
              },
            ]}
          >
            <Input style={{ height: '40px', width: '100%' }} />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            style={{
              borderRadius: '20px',
              backgroundColor: '#6f42c1',
              marginTop: '16px',
              width: '200px',
              height: '36px',
              fontSize: '14px',
            }}
          >
            Cập Nhật Thông Tin
          </Button>
        </Form>
      ),
    },
    {
      key: 'password',
      label: 'Mật Khẩu',
      children: (
        <Form form={passwordForm} layout="vertical" onFinish={onPasswordFinish}>
          <Form.Item
            label="Mật Khẩu Hiện Tại"
            name="currentPassword"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu hiện tại!' },
            ]}
          >
            <Input.Password style={{ height: '40px', width: '100%' }} />
          </Form.Item>
          <Form.Item
            label="Mật Khẩu Mới"
            name="newPassword"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu mới!' }]}
          >
            <Input.Password style={{ height: '40px', width: '100%' }} />
          </Form.Item>
          <Form.Item
            label="Nhập Lại Mật Khẩu"
            name="confirmPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Vui lòng nhập lại mật khẩu!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu không khớp!'));
                },
              }),
            ]}
          >
            <Input.Password style={{ height: '40px', width: '100%' }} />
          </Form.Item>
          <div style={{ height: '40px' }} />
          <Button
            type="primary"
            htmlType="submit"
            style={{
              borderRadius: '20px',
              backgroundColor: '#6f42c1',
              marginTop: '16px',
              width: '200px',
              height: '36px',
              fontSize: '14px',
            }}
          >
            Cập Nhật Mật Khẩu
          </Button>
        </Form>
      ),
    },
  ];

  return (
    <div style={{ width: '100%', padding: '24px' }}>
      <h2>Cài Đặt</h2>
      <Tabs defaultActiveKey="personal" items={items} />
    </div>
  );
};

export default SettingsPage;
