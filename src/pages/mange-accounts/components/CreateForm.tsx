import { PlusOutlined } from '@ant-design/icons';
import {
  type ActionType,
  ModalForm,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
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
  /**
   * Cấu hình quốc tế hóa
   */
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
          await run({ data: value as API.RuleListItem });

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
            {
              label: 'Tắt',
              value: 0,
            },
            {
              label: 'Admin',
              value: 1,
            },
            {
              label: 'Nhân viên',
              value: 2,
            },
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
      </ModalForm>
    </>
  );
};

export default CreateForm;
