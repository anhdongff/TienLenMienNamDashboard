import { PageContainer } from '@ant-design/pro-components';
import { useModel } from '@umijs/max';
import { Card, theme } from 'antd';
import React from 'react';

/**
 * Mỗi thẻ riêng lẻ, được tách thành thành phần để tái sử dụng kiểu
 * @param title Tiêu đề của thẻ
 * @param index Số thứ tự của thẻ
 * @param desc Mô tả của thẻ
 * @param href Liên kết đến tài liệu
 * @returns
 */
const InfoCard: React.FC<{
  title: string;
  index: number;
  desc: string;
  href: string;
}> = ({ title, href, index, desc }) => {
  const { useToken } = theme;

  const { token } = useToken();

  return (
    <div
      style={{
        backgroundColor: token.colorBgContainer,
        boxShadow: token.boxShadow,
        borderRadius: '8px',
        fontSize: '14px',
        color: token.colorTextSecondary,
        lineHeight: '22px',
        padding: '16px 19px',
        minWidth: '220px',
        flex: 1,
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: '4px',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            lineHeight: '22px',
            backgroundSize: '100%',
            textAlign: 'center',
            padding: '8px 16px 16px 12px',
            color: '#FFF',
            fontWeight: 'bold',
            backgroundImage:
              "url('https://gw.alipayobjects.com/zos/bmw-prod/daaf8d50-8e6d-4251-905d-676a24ddfa12.svg')",
          }}
        >
          {index}
        </div>
        <div
          style={{
            fontSize: '16px',
            color: token.colorText,
            paddingBottom: 8,
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          fontSize: '14px',
          color: token.colorTextSecondary,
          textAlign: 'justify',
          lineHeight: '22px',
          marginBottom: 8,
        }}
      >
        {desc}
      </div>
      <a href={href} target="_blank" rel="noopener noreferrer">
        Tìm hiểu thêm →
      </a>
    </div>
  );
};

/**
 * Thành phần trang chào mừng
 */
const Welcome: React.FC = () => {
  const { token } = theme.useToken();
  const { initialState } = useModel('@@initialState');
  return (
    <PageContainer>
      <Card
        style={{
          borderRadius: 8,
        }}
        bodyStyle={{
          backgroundImage:
            initialState?.settings?.navTheme === 'realDark'
              ? 'background-image: linear-gradient(75deg, #1A1B1F 0%, #191C1F 100%)'
              : 'background-image: linear-gradient(75deg, #FAFAFA 0%, #F5F5F5 100%)',
        }}
      >
        <div
          style={{
            backgroundPosition: '100% -30%',
            backgroundRepeat: 'no-repeat',
            backgroundSize: '274px auto',
            backgroundImage:
              "url('https://gw.alipayobjects.com/mdn/rms_a9745b/afts/img/A*BuFmQqsB2iAAAAAAAAAAAAAAARQnAQ')",
          }}
        >
          <div
            style={{
              fontSize: '20px',
              color: token.colorTextHeading,
            }}
          >
            Chào mừng sử dụng Ant Design Pro
          </div>
          <p
            style={{
              fontSize: '14px',
              color: token.colorTextSecondary,
              lineHeight: '22px',
              marginTop: 16,
              marginBottom: 32,
              width: '65%',
            }}
          >
            Ant Design Pro là một giải pháp khung tích hợp umi, Ant Design và
            ProComponents. Dựa trên các quy tắc thiết kế và thành phần cơ bản,
            nó tiếp tục xây dựng, tinh chỉnh các mẫu điển hình/thành phần kinh
            doanh/tài nguyên thiết kế bổ sung, nâng cao hơn nữa trải nghiệm của
            'người dùng' và 'nhà thiết kế' trong quá trình phát triển sản phẩm
            trung và hậu kỳ cấp doanh nghiệp.
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <InfoCard
              index={1}
              href="https://umijs.org/docs/introduce/introduce"
              title="Tìm hiểu về umi"
              desc="umi là một khung ứng dụng frontend cấp doanh nghiệp có thể mở rộng, dựa trên tuyến đường, hỗ trợ cả tuyến đường cấu hình và tuyến đường quy ước, đảm bảo chức năng tuyến đường đầy đủ và mở rộng chức năng dựa trên điều này."
            />
            <InfoCard
              index={2}
              title="Tìm hiểu về Ant Design"
              href="https://ant.design"
              desc="Ant Design là thư viện thành phần giao diện React dựa trên hệ thống thiết kế Ant Design, chủ yếu được sử dụng để phát triển các sản phẩm trung và hậu kỳ cấp doanh nghiệp."
            />
            <InfoCard
              index={3}
              title="Tìm hiểu về Pro Components"
              href="https://procomponents.ant.design"
              desc="ProComponents là các thành phần mẫu được trừu tượng hóa cao dựa trên Ant Design, với ý tưởng phát triển một thành phần là một trang, mang lại trải nghiệm tốt hơn cho phát triển trung và hậu kỳ."
            />
          </div>
        </div>
      </Card>
    </PageContainer>
  );
};

export default Welcome;
