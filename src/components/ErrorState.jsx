import { Button, Flex, Typography } from 'antd';
import { ReloadOutlined, WarningOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

const { Text } = Typography;

/**
 * The inline counterpart to the full page error screens: shown inside a card
 * when one request failed but the rest of the page is fine.
 */
const ErrorState = ({ error, onRetry, title }) => {
  const { t } = useTranslation();

  return (
    <Flex vertical align="center" justify="center" className="vd-empty" role="alert">
      <span className="vd-empty__icon vd-tone--amber" aria-hidden="true">
        <WarningOutlined />
      </span>
      <Text strong style={{ fontSize: 15, marginTop: 14 }}>
        {title || t('common.loadFailed')}
      </Text>
      {error?.message && (
        <Text type="secondary" style={{ fontSize: 13.5, maxWidth: 420, textAlign: 'center' }}>
          {error.message}
        </Text>
      )}
      {onRetry && (
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          onClick={onRetry}
          style={{ marginTop: 18 }}
        >
          {t('common.retry')}
        </Button>
      )}
    </Flex>
  );
};

export default ErrorState;
