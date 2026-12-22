import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Col, Row, Segmented, Select, Skeleton, Tooltip } from 'antd';
import {
  AlertOutlined,
  BellOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  CreditCardOutlined,
  FileDoneOutlined,
  MailOutlined,
  SettingOutlined,
  ShoppingOutlined,
  UndoOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import { useAsync } from '@/hooks/useAsync';
import { getNotifications } from '@/services/workspaceService';
import { relativeTime } from '@/utils/format';
import './notifications.css';

/* Icon, tone, and label per notification type. The tone is a class rather
 * than a hex value so light and dark mode can each pick a readable tint. */
const TYPE_META = {
  order: { icon: <ShoppingOutlined />, tone: 'blue', label: 'Orders' },
  alert: { icon: <AlertOutlined />, tone: 'red', label: 'Alerts' },
  report: { icon: <FileDoneOutlined />, tone: 'cyan', label: 'Reports' },
  member: { icon: <UserAddOutlined />, tone: 'green', label: 'Team' },
  billing: { icon: <CreditCardOutlined />, tone: 'violet', label: 'Billing' },
};

const DAY = 60 * 24;

const groupOf = (minutes) => {
  if (minutes < DAY) return 'Today';
  if (minutes < DAY * 2) return 'Yesterday';
  return 'Earlier';
};

const NotificationRow = ({ item, unread, onToggleRead, onDismiss }) => {
  const meta = TYPE_META[item.type] || TYPE_META.report;

  return (
    <li className={`notif-row${unread ? ' is-unread' : ''}`}>
      <span className={`notif-row__icon vd-tone--${meta.tone}`} aria-hidden="true">
        {meta.icon}
      </span>

      <div className="notif-row__text">
        <h3 className="notif-row__title">
          {item.title}
          {unread && <span className="vd-visually-hidden">, unread</span>}
        </h3>
        <p className="notif-row__body">{item.body}</p>
        <div className="notif-row__meta">
          <span>
            <ClockCircleOutlined />
            {relativeTime(item.minutesAgo)}
          </span>
          <span className={`notif-pill vd-tone--${meta.tone}`}>{meta.label}</span>
        </div>
      </div>

      <div className="notif-row__side">
        {unread && <span className="notif-row__dot" aria-hidden="true" />}
        <div className="notif-row__actions">
          <Tooltip title={unread ? 'Mark as read' : 'Mark as unread'}>
            <Button
              type="text"
              size="small"
              icon={unread ? <CheckOutlined /> : <UndoOutlined />}
              onClick={() => onToggleRead(item.id, unread)}
              aria-label={`${unread ? 'Mark as read' : 'Mark as unread'}: ${item.title}`}
            />
          </Tooltip>
          <Tooltip title="Dismiss">
            <Button
              type="text"
              size="small"
              icon={<CloseOutlined />}
              onClick={() => onDismiss(item.id)}
              aria-label={`Dismiss: ${item.title}`}
            />
          </Tooltip>
        </div>
      </div>
    </li>
  );
};

/**
 * The full notification inbox. The list is fetched once and filtered here, so
 * switching between All, Unread, and Read is instant and the counts on the
 * filter stay correct after you mark things read. Read state and dismissals
 * are local, which is the right default until there is an API to save to.
 */
const Notifications = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [type, setType] = useState(null);
  const [readOverrides, setReadOverrides] = useState({});
  const [dismissed, setDismissed] = useState([]);

  const load = useCallback(() => getNotifications(), []);
  const { data, loading, error, refresh } = useAsync(load);

  const isUnread = useCallback(
    (item) => (item.id in readOverrides ? !readOverrides[item.id] : !item.read),
    [readOverrides]
  );

  const all = useMemo(
    () => (data || []).filter((item) => !dismissed.includes(item.id)),
    [data, dismissed]
  );
  const ofType = all.filter((item) => !type || item.type === type);
  const unreadCount = all.filter(isUnread).length;

  const counts = {
    all: ofType.length,
    unread: ofType.filter(isUnread).length,
    read: ofType.filter((item) => !isUnread(item)).length,
  };

  const visible = ofType.filter((item) => {
    if (filter === 'unread') return isUnread(item);
    if (filter === 'read') return !isUnread(item);
    return true;
  });

  const groups = ['Today', 'Yesterday', 'Earlier']
    .map((label) => ({
      label,
      items: visible.filter((item) => groupOf(item.minutesAgo) === label),
    }))
    .filter((group) => group.items.length > 0);

  const toggleRead = (id, unread) => setReadOverrides((current) => ({ ...current, [id]: unread }));
  const markAllRead = () =>
    setReadOverrides((current) => ({
      ...current,
      ...Object.fromEntries(all.map((item) => [item.id, true])),
    }));
  const openPreferences = () => navigate('/dashboard/settings?tab=notifications');
  const dismiss = (id) => setDismissed((current) => [...current, id]);

  const header = (
    <PageHeader
      title={t('page.notifications.title')}
      subtitle={t('page.notifications.subtitle')}
      extra={
        !error && (
          <>
            <Button icon={<SettingOutlined />} onClick={openPreferences}>
              Preferences
            </Button>
            <Button
              type="primary"
              icon={<CheckOutlined />}
              disabled={unreadCount === 0}
              onClick={markAllRead}
            >
              {t('common.markAllRead')}
            </Button>
          </>
        )
      }
    />
  );

  if (error) {
    return (
      <>
        {header}
        <Card>
          <ErrorState error={error} onRetry={refresh} />
        </Card>
      </>
    );
  }

  const emptyCopy =
    filter === 'unread'
      ? { title: 'You are all caught up', description: 'No unread notifications right now.' }
      : { title: 'Nothing here', description: 'No notifications match these filters.' };

  return (
    <>
      {header}

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={17}>
          <Card styles={{ body: { padding: 0 } }}>
            <div className="notif-toolbar">
              <Segmented
                value={filter}
                onChange={setFilter}
                aria-label="Filter by read state"
                options={[
                  { value: 'all', label: `${t('common.all')} ${counts.all}` },
                  { value: 'unread', label: `Unread ${counts.unread}` },
                  { value: 'read', label: `Read ${counts.read}` },
                ]}
              />
              <Select
                allowClear
                value={type}
                onChange={(value) => setType(value ?? null)}
                placeholder="All types"
                aria-label="Filter by type"
                options={Object.entries(TYPE_META).map(([value, meta]) => ({
                  value,
                  label: meta.label,
                }))}
              />
            </div>

            {loading && !data ? (
              <div className="notif-skeleton">
                {[0, 1, 2, 3].map((key) => (
                  <Skeleton
                    key={key}
                    active
                    avatar={{ shape: 'square', size: 38 }}
                    paragraph={{ rows: 1 }}
                    style={{ marginBottom: 16 }}
                  />
                ))}
              </div>
            ) : groups.length === 0 ? (
              <EmptyState
                title={emptyCopy.title}
                description={emptyCopy.description}
                image={
                  <span
                    className="notif-row__icon vd-tone--gray"
                    style={{ width: 52, height: 52, fontSize: 22, borderRadius: 14 }}
                    aria-hidden="true"
                  >
                    <BellOutlined />
                  </span>
                }
                action={
                  (filter !== 'all' || type) && (
                    <Button
                      onClick={() => {
                        setFilter('all');
                        setType(null);
                      }}
                    >
                      Show all notifications
                    </Button>
                  )
                }
              />
            ) : (
              groups.map((group) => (
                <section
                  key={group.label}
                  className="notif-group"
                  aria-labelledby={`notif-${group.label}`}
                >
                  <h2 id={`notif-${group.label}`} className="notif-group__title">
                    {group.label}
                  </h2>
                  <ul className="vd-plain-list notif-list">
                    {group.items.map((item) => (
                      <NotificationRow
                        key={item.id}
                        item={item}
                        unread={isUnread(item)}
                        onToggleRead={toggleRead}
                        onDismiss={dismiss}
                      />
                    ))}
                  </ul>
                </section>
              ))
            )}
          </Card>
        </Col>

        <Col xs={24} xl={7}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12} xl={24}>
              <Card title="By type" loading={loading && !data}>
                <ul className="vd-plain-list notif-types">
                  {Object.entries(TYPE_META).map(([key, meta]) => {
                    const items = all.filter((item) => item.type === key);
                    const unread = items.filter(isUnread).length;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          className="vd-row-button notif-type"
                          aria-pressed={type === key}
                          onClick={() => setType((current) => (current === key ? null : key))}
                        >
                          <span
                            className={`notif-type__tile vd-tone--${meta.tone}`}
                            aria-hidden="true"
                          >
                            {meta.icon}
                          </span>
                          <span className="notif-type__label">{meta.label}</span>
                          {unread > 0 && <span className="notif-type__unread">{unread} new</span>}
                          <span className="notif-type__count">{items.length}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </Col>
            <Col xs={24} md={12} xl={24}>
              <Card>
                <div className="notif-prefs">
                  <span className="notif-type__tile vd-tone--blue" aria-hidden="true">
                    <MailOutlined />
                  </span>
                  <div>
                    <span className="notif-prefs__title">Choose what reaches you</span>
                    <span className="notif-prefs__text">
                      Turn email and in app alerts on or off per category, and pick a day for the
                      weekly digest.
                    </span>
                    <Button icon={<SettingOutlined />} onClick={openPreferences}>
                      Notification settings
                    </Button>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </>
  );
};

export default Notifications;
