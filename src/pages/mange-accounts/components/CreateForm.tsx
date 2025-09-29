import { PlusOutlined } from '@ant-design/icons';
import {
  type ActionType,
  ModalForm,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { FormattedMessage, useIntl, useRequest } from '@umijs/max';
import { Button, message } from 'antd';
import type { FC } from 'react';
import { addRule } from '@/services/ant-design-pro/api';

interface CreateFormProps {
  reload?: ActionType['reload'];
}

const CreateForm: FC<CreateFormProps> = (props) => {
  const { reload } = props;

  const [messageApi, contextHolder] = message.useMessage();
  const intl = useIntl();

  const { run, loading } = useRequest(addRule, {
    manual: true,
    onSuccess: () => {
      messageApi.success('Thêm thành công');
      reload?.();
    },
    onError: () => {
      messageApi.error('Thêm thất bại, vui lòng thử lại!');
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        title={intl.formatMessage({
          id: 'pages.manageAccounts.createForm.newaccount',
          defaultMessage: 'Tạo tài khoản mới',
        })}
        trigger={
          <Button type="primary" icon={<PlusOutlined />}>
            <FormattedMessage
              id="pages.manageAccounts.new"
              defaultMessage="Thêm mới"
            />
          </Button>
        }
        width="400px"
        modalProps={{
          okButtonProps: { loading },
          okText: 'Lưu',
          cancelText: 'Hủy',
        }}
        onFinish={async (value) => {
          // bỏ confirmPassword ra khỏi payload
          const { confirmPassword, ...payload } = value;
          await run({ data: payload as API.RuleListItem });
          return true;
        }}
      >
        <ProFormText
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.manageAccounts.accountRequired"
                  defaultMessage="Tên đăng nhập là bắt buộc"
                />
              ),
            },
          ]}
          width="md"
          name="name"
          label={intl.formatMessage({
            id: 'pages.manageAccounts.updateForm.ruleName.nameLabel',
            defaultMessage: 'Tên đăng nhập',
          })}
          fieldProps={{
            placeholder: 'Nhập tên đăng nhập',
          }}
        />

        <ProFormSelect
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.manageAccounts.roleRequired"
                  defaultMessage="Vai trò là bắt buộc"
                />
              ),
            },
          ]}
          width="md"
          name="role"
          label={intl.formatMessage({
            id: 'pages.manageAccounts.role',
            defaultMessage: 'Vai trò',
          })}
          fieldProps={{
            placeholder: 'Chọn vai trò',
          }}
          options={[
            { label: 'Tắt', value: 0 },
            { label: 'Admin', value: 1 },
            { label: 'Nhân viên', value: 2 },
          ]}
        />

        <ProFormText
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.manageAccounts.phoneRequired"
                  defaultMessage="Số điện thoại là bắt buộc"
                />
              ),
            },
            {
              pattern: /^[0-9]{9,11}$/,
              message: 'Số điện thoại không hợp lệ!',
            },
          ]}
          width="md"
          name="phoneNumber"
          label={intl.formatMessage({
            id: 'pages.manageAccounts.sdt',
            defaultMessage: 'Số điện thoại',
          })}
          fieldProps={{
            placeholder: 'Nhập số điện thoại',
          }}
        />

        {/* Thêm mật khẩu */}
        <ProFormText.Password
          rules={[
            {
              required: true,
              message: 'Mật khẩu là bắt buộc',
            },
            {
              min: 6,
              message: 'Mật khẩu phải có ít nhất 6 ký tự',
            },
          ]}
          width="md"
          name="password"
          label="Mật khẩu"
          fieldProps={{
            placeholder: 'Nhập mật khẩu',
            autoComplete: 'new-password',
          }}
        />

        <ProFormText.Password
          rules={[
            {
              required: true,
              message: 'Vui lòng xác nhận mật khẩu',
            },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error('Mật khẩu xác nhận không khớp!'),
                );
              },
            }),
          ]}
          width="md"
          name="confirmPassword"
          label="Xác nhận mật khẩu"
          fieldProps={{
            placeholder: 'Nhập lại mật khẩu',
            autoComplete: 'new-password',
          }}
        />
      </ModalForm>
    </>
  );
};

export default CreateForm;
