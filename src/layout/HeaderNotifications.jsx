import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Popover } from 'antd';
import {
  AlertOutlined,
  BellOutlined,
  CheckOutlined,
  CreditCardOutlined,
  FileDoneOutlined,
  ShoppingOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { NOTIFICATIONS } from '@/data/workspace';
import { relativeTime } from '@/utils/format';

/* Icon and tone per notification type. The tone is a class rather than a hex
 * value so light and dark mode can each pick a readable tint in CSS. */
const TYPE_META = {
  order: { icon: <ShoppingOutlined />, tone: 'blue' },
  alert: { icon: <AlertOutlined />, tone: 'red' },
  report: { icon: <FileDoneOutlined />, tone: 'cyan' },
  member: { icon: <UserAddOutlined />, tone: 'green' },
  billing: { icon: <CreditCardOutlined />, tone: 'violet' },
};

/**
 * The bell in the header. A popover rather than a plain dropdown menu, so each
 * row can carry an icon, a body line, a timestamp, and an unread marker, and
 * the panel can offer "mark all as read" without navigating away.
 */
const HeaderNotifications = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState([]);

  const items = NOTIFICATIONS.slice(0, 5);
  const isUnread = (item) => !item.read && !readIds.includes(item.id);
  const unread = NOTIFICATIONS.filter(isUnread).length;

  const go = () => {
    setOpen(false);
    navigate('/dashboard/notifications');
  };

  const panel = (
    <div className="hdr-notif">
      <div className="hdr-notif__head">
        <div>
          <strong>{t('header.notifications')}</strong>
          {unread > 0 && (
            <span className="hdr-notif__count">{t('header.newBadge', { count: unread })}</span>
          )}
        </div>
        <Button
          type="link"
          size="small"
          icon={<CheckOutlined />}
          disabled={unread === 0}
          onClick={() => setReadIds(NOTIFICATIONS.map((item) => item.id))}
        >
          {t('common.markAllRead')}
        </Button>
      </div>

      <ul className="hdr-notif__list">
        {items.map((item) => {
          const meta = TYPE_META[item.type] || TYPE_META.report;
          return (
            <li key={item.id}>
              <button type="button" className="hdr-notif__row" onClick={go}>
                <span className={`hdr-notif__icon vd-tone--${meta.tone}`} aria-hidden="true">
                  {meta.icon}
                </span>
                <span className="hdr-notif__text">
                  <span className="hdr-notif__title">{item.title}</span>
                  <span className="hdr-notif__body">{item.body}</span>
                  <span className="hdr-notif__time">{relativeTime(item.minutesAgo)}</span>
                </span>
                {isUnread(item) && <span className="hdr-notif__dot" aria-label="Unread" />}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="hdr-notif__foot">
        <Button block type="text" onClick={go}>
          {t('common.seeAll')}
        </Button>
      </div>
    </div>
  );

  return (
    <Popover
      content={panel}
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
      arrow={false}
      classNames={{ root: 'hdr-notif-popover' }}
    >
      <Badge dot={unread > 0} offset={[-7, 7]} color="var(--vd-error)">
        <Button
          type="text"
          className="hdr-icon-btn"
          icon={<BellOutlined />}
          aria-label={t('header.notificationsUnread', { count: unread })}
        />
      </Badge>
    </Popover>
  );
};

export default HeaderNotifications;
