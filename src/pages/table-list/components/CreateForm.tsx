import { PlusOutlined } from '@ant-design/icons';
import {
  type ActionType,
  ModalForm,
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
          id: 'pages.searchTable.createForm.newRule',
          defaultMessage: 'Quy tắc mới',
        })}
        trigger={
          <Button type="primary" icon={<PlusOutlined />}>
            <FormattedMessage
              id="pages.searchTable.new"
              defaultMessage="Thêm mới"
            />
          </Button>
        }
        width="400px"
        modalProps={{ okButtonProps: { loading } }}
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
                  id="pages.searchTable.ruleName"
                  defaultMessage="Tên quy tắc là bắt buộc"
                />
              ),
            },
          ]}
          width="md"
          name="name"
          label={intl.formatMessage({
            id: 'pages.searchTable.createForm.ruleName',
            defaultMessage: 'Tên quy tắc',
          })}
        />
        <ProFormTextArea
          width="md"
          name="desc"
          label={intl.formatMessage({
            id: 'pages.searchTable.createForm.ruleDesc',
            defaultMessage: 'Mô tả quy tắc',
          })}
        />
      </ModalForm>
    </>
  );
};

export default CreateForm;
