import type {
  ActionType,
  ProColumns,
  ProDescriptionsItemProps,
} from '@ant-design/pro-components';
import {
  FooterToolbar,
  PageContainer,
  ProDescriptions,
  ProTable,
} from '@ant-design/pro-components';
import { FormattedMessage, useIntl, useRequest } from '@umijs/max';
import { Button, Drawer, Input, message } from 'antd';
import ConfigProvider from 'antd/es/config-provider'; // Import ConfigProvider
import viVN from 'antd/es/locale/vi_VN'; // Import locale tiếng Việt
import React, { useCallback, useRef, useState } from 'react';
import { removeRule, rule } from '@/services/ant-design-pro/api';
import CreateForm from './components/CreateForm';
import UpdateForm from './components/UpdateForm';

const TableList: React.FC = () => {
  const actionRef = useRef<ActionType | null>(null);

  const [showDetail, setShowDetail] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<API.RuleListItem>();
  const [selectedRowsState, setSelectedRows] = useState<API.RuleListItem[]>([]);

  /**
   * Cấu hình quốc tế hóa
   */
  const intl = useIntl();

  const [messageApi, contextHolder] = message.useMessage();

  const { run: delRun, loading } = useRequest(removeRule, {
    manual: true,
    onSuccess: () => {
      setSelectedRows([]);
      actionRef.current?.reloadAndRest?.();

      messageApi.success('Xóa thành công và sẽ làm mới ngay');
    },
    onError: () => {
      messageApi.error('Xóa thất bại, vui lòng thử lại');
    },
  });

  const columns: ProColumns<API.RuleListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.manageAccounts.updateForm.ruleName.nameLabel"
          defaultMessage="Tên đăng nhập"
        />
      ),
      dataIndex: 'name',
      fieldProps: {
        placeholder: 'Nhập tên đăng nhập',
      },
      render: (dom, entity) => {
        return (
          <a
            onClick={() => {
              setCurrentRow(entity);
              setShowDetail(true);
            }}
          >
            {dom}
          </a>
        );
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.manageAccounts.ID"
          defaultMessage="ID người dùng"
        />
      ),
      fieldProps: {
        placeholder: 'Nhập ID để tìm kiếm',
      },
      dataIndex: 'desc',
      valueType: 'textarea',
    },
    {
      title: (
        <FormattedMessage
          id="pages.manageAccounts.role"
          defaultMessage="Vai trò"
        />
      ),
      dataIndex: 'role',
      hideInForm: false, // để có thể chọn role khi tạo/sửa
      valueType: 'select', // hiển thị dưới dạng dropdown
      fieldProps: {
        placeholder: 'Chọn vai trò',
        options: [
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
        ],
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.manageAccounts.titleStatus"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'status',
      fieldProps: {
        placeholder: 'Chọn trạng thái',
      },
      hideInForm: true,
      valueEnum: {
        0: {
          text: (
            <FormattedMessage
              id="pages.manageAccounts.nameStatus.running"
              defaultMessage="Đang hoạt động"
            />
          ),
          status: 'Processing',
        },
        1: {
          text: (
            <FormattedMessage
              id="pages.manageAccounts.nameStatus.abnormal"
              defaultMessage="Tắt hoạt động"
            />
          ),
          status: 'Error',
        },
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.manageAccounts.sdt"
          defaultMessage="Số điện thoại"
        />
      ),
      fieldProps: {
        placeholder: 'Nhập số điện thoại',
      },
      dataIndex: 'phoneNumber', // đổi sang field số điện thoại trong DB/API
      sorter: true,
      valueType: 'text', // kiểu text thay vì dateTime
      renderFormItem: (item, { defaultRender, ...rest }, form) => {
        const status = form.getFieldValue('status');
        if (`${status}` === '0') {
          return false;
        }
        if (`${status}` === '3') {
          return (
            <Input
              {...rest}
              placeholder={intl.formatMessage({
                id: 'pages.manageAccounts.enterPhone',
                defaultMessage: 'Vui lòng nhập số điện thoại!',
              })}
            />
          );
        }
        return defaultRender(item);
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.manageAccounts.titleOption"
          defaultMessage="Thao tác"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record) => [
        <UpdateForm
          trigger={
            <a>
              <FormattedMessage
                id="pages.manageAccounts.config"
                defaultMessage="Chỉnh sửa"
              />
            </a>
          }
          key="config"
          onOk={actionRef.current?.reload}
          values={record}
        />,
        // <a key="subscribeAlert" href="https://procomponents.ant.design/">
        //   <FormattedMessage
        //     id="pages.manageAccounts.subscribeAlert"
        //     defaultMessage="Đăng ký cảnh báo"
        //   />
        // </a>,
      ],
    },
  ];

  /**
   * Xóa node
   *
   * @param selectedRows
   */
  const handleRemove = useCallback(
    async (selectedRows: API.RuleListItem[]) => {
      if (!selectedRows?.length) {
        messageApi.warning('Vui lòng chọn mục để xóa');

        return;
      }

      await delRun({
        data: {
          key: selectedRows.map((row) => row.key),
        },
      });
    },
    [delRun, messageApi.warning],
  );

  return (
    <ConfigProvider locale={viVN}>
      {' '}
      {/* Wrap toàn bộ với ConfigProvider và locale vi_VN */}
      <PageContainer>
        {contextHolder}
        <ProTable<API.RuleListItem, API.PageParams>
          headerTitle={intl.formatMessage({
            id: 'pages.manageAccounts.title',
            defaultMessage: 'Danh sách tài khoản',
          })}
          actionRef={actionRef}
          rowKey="key"
          search={{
            labelWidth: 'auto',
            resetText: 'Đặt lại',
            searchText: 'Tìm kiếm',
            collapseRender: (collapsed) => (collapsed ? 'Mở rộng' : 'Thu gọn'),
          }}
          //  form={{
          //   // layout: 'vertical', // hoặc 'horizontal'
          // }}
          toolBarRender={() => [
            <CreateForm key="create" reload={actionRef.current?.reload} />,
          ]}
          request={rule}
          columns={columns}
          rowSelection={{
            onChange: (_, selectedRows) => {
              setSelectedRows(selectedRows);
            },
          }}
        />
        {selectedRowsState?.length > 0 && (
          <FooterToolbar
            extra={
              <div>
                <FormattedMessage
                  id="pages.manageAccounts.chosen"
                  defaultMessage="Đã chọn"
                />{' '}
                <a style={{ fontWeight: 600 }}>{selectedRowsState.length}</a>{' '}
                <FormattedMessage
                  id="pages.manageAccounts.item"
                  defaultMessage="mục"
                />
                &nbsp;
              </div>
            }
          >
            <Button
              loading={loading}
              type="primary"
              danger
              onClick={() => {
                handleRemove(selectedRowsState);
              }}
            >
              <FormattedMessage
                id="pages.manageAccounts.batchDeletion"
                defaultMessage="Xóa"
              />
            </Button>
          </FooterToolbar>
        )}

        <Drawer
          width={600}
          open={showDetail}
          onClose={() => {
            setCurrentRow(undefined);
            setShowDetail(false);
          }}
          closable={false}
        >
          {currentRow?.name && (
            <ProDescriptions<API.RuleListItem>
              column={2}
              title={currentRow?.name}
              request={async () => ({
                data: currentRow || {},
              })}
              params={{
                id: currentRow?.name,
              }}
              columns={columns as ProDescriptionsItemProps<API.RuleListItem>[]}
            />
          )}
        </Drawer>
      </PageContainer>
    </ConfigProvider>
  );
};
export default TableList;
