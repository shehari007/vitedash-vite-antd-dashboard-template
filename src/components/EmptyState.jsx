import { Button, Empty, Flex, Typography } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

const { Text } = Typography;

/**
 * What a list shows when it has nothing to show. Worth having as a component
 * rather than an inline <Empty />, because "nothing here yet" and "nothing
 * matched your filter" want different words and different buttons.
 *
 * Pass `icon` for a glyph in a soft tile (the default is an inbox), or `image`
 * for a full illustration of your own. `tone` picks the tile colour from the
 * vd-tone palette.
 */
const EmptyState = ({
  title,
  description,
  action,
  actionLabel,
  onAction,
  image,
  icon,
  tone = 'gray',
}) => {
  const { t } = useTranslation();

  const art = image || (
    <span className={`vd-empty__icon vd-tone--${tone}`} aria-hidden="true">
      {icon || <InboxOutlined />}
    </span>
  );

  return (
    <Flex vertical align="center" justify="center" className="vd-empty">
      <Empty
        image={art}
        styles={{ image: { height: 'auto', marginBottom: 14 } }}
        description={
          <span>
            <Text strong style={{ display: 'block', fontSize: 15 }}>
              {title || t('common.noData')}
            </Text>
            <Text type="secondary" style={{ fontSize: 13.5 }}>
              {description || t('common.noDataHint')}
            </Text>
          </span>
        }
      >
        {action ||
          (onAction && (
            <Button type="primary" onClick={onAction}>
              {actionLabel}
            </Button>
          ))}
      </Empty>
    </Flex>
  );
};

export default EmptyState;
