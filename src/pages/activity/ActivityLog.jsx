import { useCallback, useState } from 'react';
import { App, Button, Card, Col, Input, Row, Select, Skeleton } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  DesktopOutlined,
  DownloadOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  ExportOutlined,
  GlobalOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  PlusOutlined,
  ScheduleOutlined,
  SearchOutlined,
  StopOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import UserAvatar from '@/components/UserAvatar';
import { useAsync } from '@/hooks/useAsync';
import { getActivityLog } from '@/services/workspaceService';
import { ACTIVITY_LOG } from '@/data/workspace';
import { downloadCsv, relativeTime } from '@/utils/format';
import './activity.css';

const SEVERITY = {
  info: { tone: 'blue', label: 'Info', icon: <InfoCircleOutlined /> },
  success: { tone: 'green', label: 'Success', icon: <CheckCircleOutlined /> },
  warning: { tone: 'amber', label: 'Warning', icon: <ExclamationCircleOutlined /> },
  error: { tone: 'red', label: 'Error', icon: <CloseCircleOutlined /> },
};

const ACTION_ICONS = {
  updated: <EditOutlined />,
  created: <PlusOutlined />,
  blocked: <StopOutlined />,
  exported: <ExportOutlined />,
  deleted: <DeleteOutlined />,
  invited: <UserAddOutlined />,
  completed: <CheckCircleOutlined />,
};

const ACTORS = [...new Set(ACTIVITY_LOG.map((entry) => entry.actor))];

const DAY = 60 * 24;
const groupOf = (minutes) => {
  if (minutes < DAY) return 'Today';
  if (minutes < DAY * 2) return 'Yesterday';
  return 'Earlier';
};

const CSV_COLUMNS = [
  { key: 'when', title: 'When' },
  { key: 'actor', title: 'Who' },
  { key: 'action', title: 'Action' },
  { key: 'target', title: 'Target' },
  { key: 'detail', title: 'Detail' },
  { key: 'ip', title: 'IP address' },
  { key: 'device', title: 'Device' },
  { key: 'severity', title: 'Severity' },
];

const ActivityRow = ({ entry }) => {
  const severity = SEVERITY[entry.severity];
  const pill = (
    <span className={`activity-pill vd-tone--${severity.tone}`}>
      {severity.icon}
      {severity.label}
    </span>
  );

  return (
    <li className="activity-row">
      <span className={`activity-row__icon vd-tone--${severity.tone}`} aria-hidden="true">
        {ACTION_ICONS[entry.action] || <HistoryOutlined />}
      </span>

      <div className="activity-row__text">
        <p className="activity-row__summary">
          <strong>{entry.actor}</strong> {entry.action} <strong>{entry.target}</strong>
        </p>
        <p className="activity-row__detail">{entry.detail}</p>
        <div className="activity-row__meta">
          <span>
            {entry.device === 'Scheduler' ? <ScheduleOutlined /> : <DesktopOutlined />}
            {entry.device}
          </span>
          <span>
            <GlobalOutlined />
            <span className="activity-ip">{entry.ip}</span>
          </span>
          <span className="activity-row__time--inline">
            {relativeTime(entry.minutesAgo)}
            {pill}
          </span>
        </div>
      </div>

      <div className="activity-row__side">
        {pill}
        <span className="activity-row__time">{relativeTime(entry.minutesAgo)}</span>
      </div>
    </li>
  );
};

/**
 * The audit trail. People and severity filter on the service, as a real API
 * would; the search box narrows what came back without another request.
 */
const ActivityLog = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [actor, setActor] = useState(null);
  const [severity, setSeverity] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(() => getActivityLog({ actor, severity }), [actor, severity]);
  const { data, loading, error, refresh } = useAsync(load);

  const query = search.trim().toLowerCase();
  const entries = (data || []).filter(
    (entry) =>
      !query ||
      [entry.actor, entry.action, entry.target, entry.detail, entry.ip]
        .join(' ')
        .toLowerCase()
        .includes(query)
  );

  const groups = ['Today', 'Yesterday', 'Earlier']
    .map((label) => ({
      label,
      items: entries.filter((entry) => groupOf(entry.minutesAgo) === label),
    }))
    .filter((group) => group.items.length > 0);

  const filtered = Boolean(actor || severity || query);
  const clearFilters = () => {
    setActor(null);
    setSeverity(null);
    setSearch('');
  };

  const exportCsv = () => {
    downloadCsv(
      'activity-log.csv',
      entries.map((entry) => ({ ...entry, when: relativeTime(entry.minutesAgo) })),
      CSV_COLUMNS
    );
    message.success(`Exported ${entries.length} ${entries.length === 1 ? 'event' : 'events'}`);
  };

  const severityTotals = Object.keys(SEVERITY).map((key) => ({
    key,
    count: ACTIVITY_LOG.filter((entry) => entry.severity === key).length,
  }));
  const actorTotals = ACTORS.map((name) => ({
    name,
    count: ACTIVITY_LOG.filter((entry) => entry.actor === name).length,
  })).sort((a, b) => b.count - a.count);

  if (error) {
    return (
      <>
        <PageHeader title={t('page.activity.title')} subtitle={t('page.activity.subtitle')} />
        <Card>
          <ErrorState error={error} onRetry={refresh} />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={t('page.activity.title')}
        subtitle={t('page.activity.subtitle')}
        extra={
          <Button icon={<DownloadOutlined />} onClick={exportCsv} disabled={entries.length === 0}>
            Export CSV
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={17}>
          <Card styles={{ body: { padding: 0 } }}>
            <div className="activity-toolbar">
              <Input
                className="activity-toolbar__search"
                prefix={<SearchOutlined />}
                placeholder="Search events"
                allowClear
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search events"
              />
              <Select
                allowClear
                placeholder="All people"
                value={actor}
                onChange={(value) => setActor(value ?? null)}
                options={ACTORS.map((name) => ({ value: name, label: name }))}
                aria-label="Filter by person"
              />
              <Select
                allowClear
                placeholder="All severities"
                value={severity}
                onChange={(value) => setSeverity(value ?? null)}
                options={Object.entries(SEVERITY).map(([value, config]) => ({
                  value,
                  label: config.label,
                }))}
                aria-label="Filter by severity"
              />
              {!loading && (
                <span className="activity-toolbar__count" aria-live="polite">
                  {entries.length} {entries.length === 1 ? 'event' : 'events'}
                </span>
              )}
            </div>

            {loading && !data ? (
              <div className="activity-skeleton">
                {[0, 1, 2, 3].map((key) => (
                  <Skeleton
                    key={key}
                    active
                    avatar={{ shape: 'square', size: 36 }}
                    paragraph={{ rows: 1 }}
                    style={{ marginBottom: 16 }}
                  />
                ))}
              </div>
            ) : groups.length === 0 ? (
              <EmptyState
                title="Nothing recorded"
                description="No activity matched those filters."
                image={
                  <span
                    className="activity-row__icon vd-tone--gray"
                    style={{ width: 52, height: 52, fontSize: 22, borderRadius: 14 }}
                    aria-hidden="true"
                  >
                    <HistoryOutlined />
                  </span>
                }
                action={filtered && <Button onClick={clearFilters}>Clear filters</Button>}
              />
            ) : (
              groups.map((group) => (
                <section
                  key={group.label}
                  className="activity-group"
                  aria-labelledby={`activity-${group.label}`}
                >
                  <h2 id={`activity-${group.label}`} className="activity-group__title">
                    {group.label}
                  </h2>
                  <ul className="vd-plain-list activity-list">
                    {group.items.map((entry) => (
                      <ActivityRow key={entry.id} entry={entry} />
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
              <Card title="By severity">
                <div className="activity-bar" aria-hidden="true">
                  {severityTotals.map(({ key, count }) => (
                    <span
                      key={key}
                      className={`vd-tone--${SEVERITY[key].tone}`}
                      style={{
                        width: `${(count / ACTIVITY_LOG.length) * 100}%`,
                        background: 'currentColor',
                      }}
                    />
                  ))}
                </div>
                <ul className="vd-plain-list activity-filter-list">
                  {severityTotals.map(({ key, count }) => (
                    <li key={key}>
                      <button
                        type="button"
                        className="vd-row-button activity-filter"
                        aria-pressed={severity === key}
                        onClick={() => setSeverity((current) => (current === key ? null : key))}
                      >
                        <span
                          className={`activity-filter__tile vd-tone--${SEVERITY[key].tone}`}
                          aria-hidden="true"
                        >
                          {SEVERITY[key].icon}
                        </span>
                        <span className="activity-filter__label">{SEVERITY[key].label}</span>
                        <span className="activity-filter__count">{count}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            </Col>
            <Col xs={24} md={12} xl={24}>
              <Card title="Most active">
                <ul className="vd-plain-list activity-filter-list">
                  {actorTotals.map(({ name, count }) => (
                    <li key={name}>
                      <button
                        type="button"
                        className="vd-row-button activity-filter"
                        aria-pressed={actor === name}
                        onClick={() => setActor((current) => (current === name ? null : name))}
                      >
                        <UserAvatar name={name} size={30} />
                        <span className="activity-filter__label">{name}</span>
                        <span className="activity-filter__count">{count}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </>
  );
};

export default ActivityLog;
