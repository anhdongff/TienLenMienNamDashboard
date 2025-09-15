import {
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  StepsForm,
} from '@ant-design/pro-components';
import { FormattedMessage, useIntl, useRequest } from '@umijs/max';
import { Button, Drawer, Input, Modal, message } from 'antd';
import React, { cloneElement, useCallback, useState } from 'react';
import { updateRule } from '@/services/ant-design-pro/api';

export type FormValueType = {
  name?: string;
  desc?: string;
  role?: number;
  status?: number;
  phoneNumber?: string;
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
              // Nút "Quay lại" chỉ hiển thị ở bước 2
              step === 1 && (
                <Button key="previous" onClick={() => onPre?.()}>
                  <FormattedMessage
                    id="pages.manageAccounts.updateForm.previous"
                    defaultMessage="Quay lại"
                  />
                </Button>
              ),
              // Nút "Tiếp theo" chỉ hiển thị ở bước 1
              step === 0 && (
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
              // Nút "Cập nhật" chỉ hiển thị ở bước 2
              step === 1 && (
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
              // Nút "Hủy" hiển thị ở cả hai bước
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
            ]}
          />
        </StepsForm.StepForm>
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
      </StepsForm>
    </>
  );
};

export default UpdateForm;
