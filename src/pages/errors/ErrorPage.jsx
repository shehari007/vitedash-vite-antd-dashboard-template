import { Card, Result, Button, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import PageHeader from '@/components/PageHeader';

const ErrorPage = ({ status, title, subTitle }) => {
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="Error Pages"
        subtitle={`Example ${title} page built with Ant Design's Result component.`}
      />

      <Card>
        <Result
          status={status}
          title={title}
          subTitle={subTitle}
          extra={
            <Space>
              <Button type="primary" onClick={() => navigate('/dashboard/home')}>
                Back to Dashboard
              </Button>
              <Button onClick={() => navigate(-1)}>Go Back</Button>
            </Space>
          }
        />
      </Card>
    </div>
  );
};

export default ErrorPage;
