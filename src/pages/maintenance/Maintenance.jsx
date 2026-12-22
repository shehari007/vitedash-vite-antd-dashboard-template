import { Button, Progress } from 'antd';
import { MailOutlined, ToolOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import StatusLayout from '@/layout/StatusLayout';
import { APP_LINKS } from '@/config/appInfo';

/**
 * A standalone page for planned downtime. Point your load balancer or your
 * feature flag at /maintenance and every visitor lands here instead of a
 * half working app.
 */
const Maintenance = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <StatusLayout>
      <div className="status__card">
        <div className="status__icon vd-tone--amber" aria-hidden="true">
          <ToolOutlined />
        </div>
        <h1>{t('page.maintenance.title')}</h1>
        <p className="status__text">{t('page.maintenance.subtitle')}</p>
        <div className="status__progress">
          <div className="status__progress-head">
            <strong>Upgrade in progress</strong>
            <span>72%</span>
          </div>
          <Progress percent={72} status="active" showInfo={false} />
          <span style={{ fontSize: 12.5, color: 'var(--vd-text-3)' }}>
            Estimated completion in about 20 minutes
          </span>
        </div>
        <div className="status__actions">
          <Button type="primary" size="large" onClick={() => navigate('/dashboard/home')}>
            {t('page.maintenance.back')}
          </Button>
          <Button size="large" icon={<MailOutlined />} href={APP_LINKS.email}>
            Contact support
          </Button>
        </div>
      </div>
    </StatusLayout>
  );
};

export default Maintenance;
