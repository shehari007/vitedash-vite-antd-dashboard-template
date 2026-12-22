import { Button } from 'antd';
import { AppstoreOutlined, HomeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import StatusLayout from '@/layout/StatusLayout';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <StatusLayout>
      <div className="status__card">
        <p className="status__code" aria-hidden="true">
          404
        </p>
        <h1>Page not found</h1>
        <p className="status__text">
          The page you are looking for does not exist or has moved. Check the address, or head back
          to somewhere familiar.
        </p>
        <div className="status__actions">
          <Button
            type="primary"
            size="large"
            icon={<AppstoreOutlined />}
            onClick={() => navigate('/dashboard/home')}
          >
            Back to dashboard
          </Button>
          <Button size="large" icon={<HomeOutlined />} onClick={() => navigate('/')}>
            Home page
          </Button>
        </div>
      </div>
    </StatusLayout>
  );
};

export default NotFound;
