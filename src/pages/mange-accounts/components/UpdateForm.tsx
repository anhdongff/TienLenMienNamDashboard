import {
  ProFormSelect,
  ProFormText,
  StepsForm,
} from '@ant-design/pro-components';
import { FormattedMessage, useIntl, useRequest } from '@umijs/max';
import { Button, Modal, message } from 'antd';
import React, { cloneElement, useCallback, useState } from 'react';
import { updateRule } from '@/services/ant-design-pro/api';

export type FormValueType = {
  name?: string;
  role?: number;
  status?: number;
  phoneNumber?: string;
  newPassword?: string;
  confirmPassword?: string;
} & Partial<API.RuleListItem>;

export type UpdateFormProps = {
  trigger?: React.ReactElement<any>;
  onOk?: () => void;
  values: Partial<API.RuleListItem>;
};

const UpdateForm: React.FC<UpdateFormProps> = (props) => {
  const { onOk, values, trigger } = props;
  const intl = useIntl();

  const [open, setOpen] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const { run } = useRequest(updateRule, {
    manual: true,
    onSuccess: () => {
      messageApi.success('Cập nhật thành công');
      onOk?.();
    },
    onError: () => {
      messageApi.error('Cập nhật thất bại, vui lòng thử lại!');
    },
  });

  const onCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const onOpen = useCallback(() => {
    setOpen(true);
  }, []);

  const onFinish = useCallback(
    async (formValues: any) => {
      await run({ data: { ...values, ...formValues } });
      onCancel();
    },
    [onCancel, run, values],
  );

  return (
    <>
      {contextHolder}
      {trigger
        ? cloneElement(trigger, {
            onClick: onOpen,
          })
        : null}
      <StepsForm
        stepsProps={{
          size: 'small',
        }}
        submitter={{
          render: (props, dom) => {
            const { step, onSubmit, onPre } = props;
            return [
              // Nút "Quay lại" hiển thị từ step 1 trở đi
              step > 0 && (
                <Button key="previous" onClick={() => onPre?.()}>
                  <FormattedMessage
                    id="pages.manageAccounts.updateForm.previous"
                    defaultMessage="Quay lại"
                  />
                </Button>
              ),
              // Nút "Tiếp theo" hiển thị nếu chưa ở step cuối
              step < 2 && (
                <Button
                  key="next"
                  type="primary"
                  onClick={() => props.form?.submit()}
                >
                  <FormattedMessage
                    id="pages.manageAccounts.updateForm.next"
                    defaultMessage="Tiếp theo"
                  />
                </Button>
              ),
              // Nút "Cập nhật" chỉ hiển thị ở bước cuối
              step === 2 && (
                <Button
                  key="submit"
                  type="primary"
                  onClick={() => onSubmit?.()}
                >
                  <FormattedMessage
                    id="pages.manageAccounts.updateForm.submit"
                    defaultMessage="Cập nhật"
                  />
                </Button>
              ),
              // Nút "Hủy" hiển thị ở tất cả step
              <Button key="cancel" onClick={onCancel}>
                <FormattedMessage
                  id="pages.manageAccounts.updateForm.cancel"
                  defaultMessage="Hủy"
                />
              </Button>,
            ];
          },
        }}
        stepsFormRender={(dom, submitter) => {
          return (
            <Modal
              width={640}
              styles={{
                body: {
                  padding: '32px 40px 48px',
                },
              }}
              destroyOnClose
              title={intl.formatMessage({
                id: 'pages.manageAccounts.updateForm.title',
                defaultMessage: 'Cập nhật tài khoản',
              })}
              open={open}
              footer={submitter}
              onCancel={onCancel}
            >
              {dom}
            </Modal>
          );
        }}
        onFinish={onFinish}
      >
        {/* Step 1: Thông tin cơ bản */}
        <StepsForm.StepForm
          initialValues={values}
          title={intl.formatMessage({
            id: 'pages.manageAccounts.updateForm.basicConfig',
            defaultMessage: 'Thông tin cơ bản',
          })}
        >
          <ProFormText
            name="name"
            label={intl.formatMessage({
              id: 'pages.manageAccounts.updateForm.ruleName.nameLabel',
              defaultMessage: 'Tên đăng nhập',
            })}
            placeholder="Nhập tên đăng nhập"
            width="md"
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.manageAccounts.updateForm.ruleName.nameRules"
                    defaultMessage="Vui lòng nhập tên đăng nhập!"
                  />
                ),
              },
            ]}
          />
          <ProFormText
            name="phoneNumber"
            label={intl.formatMessage({
              id: 'pages.manageAccounts.sdt',
              defaultMessage: 'Số điện thoại',
            })}
            width="md"
            placeholder="Nhập số điện thoại"
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.manageAccounts.enterPhone"
                    defaultMessage="Vui lòng nhập số điện thoại!"
                  />
                ),
              },
              {
                pattern: /^[0-9]{9,11}$/,
                message: 'Số điện thoại không hợp lệ!',
              },
            ]}
          />
        </StepsForm.StepForm>

        {/* Step 2: Vai trò & trạng thái */}
        <StepsForm.StepForm
          initialValues={values}
          title={intl.formatMessage({
            id: 'pages.manageAccounts.updateForm.roleConfig',
            defaultMessage: 'Cấu hình vai trò và trạng thái',
          })}
        >
          <ProFormSelect
            name="role"
            width="md"
            placeholder="Chọn vai trò"
            label={intl.formatMessage({
              id: 'pages.manageAccounts.role',
              defaultMessage: 'Vai trò',
            })}
            options={[
              { label: 'Tắt', value: 0 },
              { label: 'Admin', value: 1 },
              { label: 'Nhân viên', value: 2 },
            ]}
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.manageAccounts.role.rules"
                    defaultMessage="Vui lòng chọn vai trò!"
                  />
                ),
              },
            ]}
          />
          <ProFormSelect
            name="status"
            width="md"
            placeholder="Chọn trạng thái"
            label={intl.formatMessage({
              id: 'pages.manageAccounts.titleStatus',
              defaultMessage: 'Trạng thái',
            })}
            valueEnum={{
              0: 'Đang hoạt động',
              1: 'Tắt hoạt động',
            }}
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.manageAccounts.status.rules"
                    defaultMessage="Vui lòng chọn trạng thái!"
                  />
                ),
              },
            ]}
          />
        </StepsForm.StepForm>

        {/* Step 3: Mật khẩu */}
        {/* Step 3: Mật khẩu */}
<StepsForm.StepForm
  title={intl.formatMessage({
    id: 'pages.manageAccounts.updateForm.passwordConfig',
    defaultMessage: 'Cập nhật mật khẩu',
  })}
>
  <ProFormText.Password
    name="newPassword"
    label={intl.formatMessage({
      id: 'pages.manageAccounts.newPassword',
      defaultMessage: 'Mật khẩu mới',
    })}
    placeholder="Nhập mật khẩu mới"
    width="md"
    rules={[
      {
        min: 6,
        message: 'Mật khẩu phải có ít nhất 6 ký tự!',
      },
    ]}
    fieldProps={{
      autoComplete: 'new-password',
    }}
  />
  <ProFormText.Password
    name="confirmPassword"
    label={intl.formatMessage({
      id: 'pages.manageAccounts.confirmPassword',
      defaultMessage: 'Xác nhận mật khẩu',
    })}
    placeholder="Nhập lại mật khẩu mới"
    width="md"
    rules={[
      ({ getFieldValue }) => ({
        validator(_, value) {
          const newPassword = getFieldValue('newPassword');
          if (!newPassword && !value) {
            return Promise.resolve(); // Nếu không nhập gì thì cho qua
          }
          if (newPassword === value) {
            return Promise.resolve();
          }
          return Promise.reject(
            new Error('Mật khẩu xác nhận không khớp!'),
          );
        },
      }),
    ]}
    fieldProps={{
      autoComplete: 'new-password',
    }}
  />
  <div style={{ fontSize: 12, color: '#888', marginTop: 8 }}>
    Nếu để trống, mật khẩu sẽ không thay đổi.
  </div>
</StepsForm.StepForm>

      </StepsForm>
    </>
  );
};

export default UpdateForm;
