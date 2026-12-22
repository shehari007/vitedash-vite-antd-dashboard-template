import { useCallback, useMemo } from 'react';
import { Alert, Card, Col, Row, Skeleton, Table, Typography } from 'antd';
import {
  CheckOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  LockOutlined,
  MinusOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import ErrorState from '@/components/ErrorState';
import { useAsync } from '@/hooks/useAsync';
import { getRoles } from '@/services/workspaceService';
import { useAuth } from '@/context/useAuth';
import './roles.css';

const { Text } = Typography;

const ROLE_STYLE = {
  admin: { tone: 'violet', icon: <SafetyCertificateOutlined /> },
  editor: { tone: 'blue', icon: <EditOutlined /> },
  viewer: { tone: 'gray', icon: <EyeOutlined /> },
};

const GROUP_ICONS = {
  Dashboards: <DashboardOutlined />,
  Content: <FileTextOutlined />,
  People: <TeamOutlined />,
  Billing: <CreditCardOutlined />,
  Security: <LockOutlined />,
};

const Allowed = ({ value }) =>
  value ? (
    <span className="roles-check roles-check--yes vd-tone--green" role="img" aria-label="Allowed">
      <CheckOutlined />
    </span>
  ) : (
    <span className="roles-check roles-check--no" role="img" aria-label="Not allowed">
      <MinusOutlined />
    </span>
  );

/**
 * The page behind the admin only route.
 *
 * Reaching it at all means two things already happened: navConfig hid the menu
 * entry for other roles, and RequireRole in App.jsx checked again in case the
 * URL was typed by hand.
 */
const Roles = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data, loading, error, refresh } = useAsync(useCallback(() => getRoles(), []));

  const permissions = useMemo(() => data?.permissions || [], [data]);
  const roles = data?.roles || [];

  const granted = (key) => permissions.filter((permission) => permission[key]).length;

  // The matrix reads better in sections, so a heading row goes in before the
  // first permission of every group.
  const rows = useMemo(
    () =>
      permissions.flatMap((permission, index) =>
        index === 0 || permissions[index - 1].group !== permission.group
          ? [{ id: `group-${permission.group}`, isGroup: true, name: permission.group }, permission]
          : [permission]
      ),
    [permissions]
  );

  const spanGroup = (record) => ({ colSpan: record.isGroup ? 0 : 1 });

  const roleColumn = (key, label) => ({
    title: (
      <span className="roles-col-head">
        {label}
        <span className="roles-col-head__count vd-num">
          {granted(key)}/{permissions.length}
        </span>
      </span>
    ),
    dataIndex: key,
    key,
    align: 'center',
    width: 130,
    onCell: spanGroup,
    render: (value) => <Allowed value={value} />,
  });

  const columns = [
    {
      title: 'Permission',
      dataIndex: 'name',
      key: 'name',
      onCell: (record) => ({ colSpan: record.isGroup ? 4 : 1 }),
      render: (name, record) =>
        record.isGroup ? (
          <span className="roles-group">
            <span aria-hidden="true">{GROUP_ICONS[name]}</span>
            {name}
          </span>
        ) : (
          <span className="roles-permission">{name}</span>
        ),
    },
    roleColumn('admin', 'Administrator'),
    roleColumn('editor', 'Editor'),
    roleColumn('viewer', 'Viewer'),
  ];

  if (error) {
    return (
      <>
        <PageHeader title={t('page.roles.title')} subtitle={t('page.roles.subtitle')} />
        <ErrorState error={error} onRetry={refresh} />
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('page.roles.title')} subtitle={t('page.roles.subtitle')} />

      <Alert
        type="info"
        showIcon
        icon={<SafetyCertificateOutlined />}
        className="roles-alert"
        title={`You are signed in as ${user?.name} with the ${user?.role} role.`}
        description="Sign in as editor@vitedash.dev to watch this page disappear from the sidebar and the route start returning a 403."
      />

      <Row gutter={[16, 16]} className="roles-cards">
        {loading && !data
          ? [0, 1, 2].map((index) => (
              <Col xs={24} sm={index === 2 ? 24 : 12} xl={8} key={index}>
                <Card>
                  <Skeleton active avatar paragraph={{ rows: 2 }} />
                </Card>
              </Col>
            ))
          : roles.map((role, index) => {
              const style = ROLE_STYLE[role.key] || ROLE_STYLE.viewer;
              const count = granted(role.key);
              const isMine = user?.role === role.key;
              return (
                <Col
                  xs={24}
                  // Two per row on tablets, with a lone last card taking the full row.
                  sm={index === roles.length - 1 && roles.length % 2 ? 24 : 12}
                  xl={8}
                  key={role.key}
                >
                  <Card className={isMine ? 'roles-card roles-card--mine' : 'roles-card'}>
                    <div className="roles-card__head">
                      <span
                        className={`roles-card__icon vd-tone--${style.tone}`}
                        aria-hidden="true"
                      >
                        {style.icon}
                      </span>
                      <div className="roles-card__titles">
                        <span className="roles-card__name">{role.name}</span>
                        <Text type="secondary" className="roles-card__members">
                          <TeamOutlined aria-hidden="true" /> {role.members} members
                        </Text>
                      </div>
                      {isMine && <span className="roles-you vd-tone--blue">Your role</span>}
                    </div>
                    <Text type="secondary" className="roles-card__desc">
                      {role.description}
                    </Text>
                    <div className="roles-card__foot">
                      <div className="roles-card__meter-label">
                        <span>Permissions</span>
                        <span className="vd-num">
                          {count} of {permissions.length}
                        </span>
                      </div>
                      <div className="roles-meter" aria-hidden="true">
                        <span
                          className="roles-meter__fill"
                          style={{
                            width: `${permissions.length ? (count / permissions.length) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  </Card>
                </Col>
              );
            })}
      </Row>

      <Card
        title="Permission matrix"
        extra={
          <Text type="secondary" className="roles-extra">
            {permissions.length} permissions
          </Text>
        }
        style={{ marginTop: 16 }}
        styles={{ body: { paddingBlock: 8 } }}
      >
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={rows}
          pagination={false}
          scroll={{ x: 'max-content' }}
          size="middle"
          rowClassName={(record) => (record.isGroup ? 'roles-group-row' : '')}
        />
      </Card>
    </>
  );
};

export default Roles;
