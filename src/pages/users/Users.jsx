import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  App,
  Button,
  Card,
  Col,
  Dropdown,
  Form,
  Grid,
  Input,
  Modal,
  Row,
  Select,
  Table,
  Typography,
  theme,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  MailOutlined,
  MoreOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  SendOutlined,
  StopOutlined,
  TeamOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import EmptyState from '@/components/EmptyState';
import UserAvatar from '@/components/UserAvatar';
import './users.css';

const { Text } = Typography;

const ROLES = {
  Admin: { tone: 'violet', icon: <SafetyCertificateOutlined /> },
  Editor: { tone: 'blue', icon: <EditOutlined /> },
  Viewer: { tone: 'gray', icon: <TeamOutlined /> },
};

const STATUSES = {
  active: { tone: 'green', label: 'Active' },
  invited: { tone: 'amber', label: 'Invited' },
  suspended: { tone: 'red', label: 'Suspended' },
};

const initialUsers = [
  {
    key: '1',
    name: 'Emma Wilson',
    email: 'emma@example.com',
    role: 'Admin',
    status: 'active',
    joined: '2025-01-12',
  },
  {
    key: '2',
    name: 'Liam Carter',
    email: 'liam@example.com',
    role: 'Editor',
    status: 'active',
    joined: '2025-03-04',
  },
  {
    key: '3',
    name: 'Olivia Chen',
    email: 'olivia@example.com',
    role: 'Viewer',
    status: 'invited',
    joined: '2025-05-19',
  },
  {
    key: '4',
    name: 'Noah Patel',
    email: 'noah@example.com',
    role: 'Editor',
    status: 'active',
    joined: '2025-06-30',
  },
  {
    key: '5',
    name: 'Ava Martinez',
    email: 'ava@example.com',
    role: 'Viewer',
    status: 'suspended',
    joined: '2025-09-08',
  },
  {
    key: '6',
    name: 'William Turner',
    email: 'william@example.com',
    role: 'Admin',
    status: 'active',
    joined: '2025-11-21',
  },
];

const Users = () => {
  const { message, modal } = App.useApp();
  const { token } = theme.useToken();
  // Phones get a two column table: the member (with status underneath) and actions.
  const isPhone = Grid.useBreakpoint().sm === false;
  const [form] = Form.useForm();
  const [users, setUsers] = useState(initialUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [selectedKeys, setSelectedKeys] = useState([]);
  // null when closed, {} to invite someone new, a user record to edit one.
  const [editing, setEditing] = useState(null);

  const filteredUsers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return users.filter(
      (user) =>
        `${user.name} ${user.email}`.toLowerCase().includes(term) &&
        (!roleFilter || user.role === roleFilter) &&
        (!statusFilter || user.status === statusFilter)
    );
  }, [users, searchTerm, roleFilter, statusFilter]);

  const counts = useMemo(
    () => ({
      active: users.filter((user) => user.status === 'active').length,
      invited: users.filter((user) => user.status === 'invited').length,
      admins: users.filter((user) => user.role === 'Admin').length,
    }),
    [users]
  );

  const hasFilters = Boolean(searchTerm || roleFilter || statusFilter);
  const clearFilters = () => {
    setSearchTerm('');
    setRoleFilter(null);
    setStatusFilter(null);
  };

  const setStatus = (keys, status) =>
    setUsers((list) => list.map((user) => (keys.includes(user.key) ? { ...user, status } : user)));

  const removeUsers = (keys) => {
    const names = users.filter((user) => keys.includes(user.key)).map((user) => user.name);
    modal.confirm({
      title: keys.length === 1 ? `Remove ${names[0]}?` : `Remove ${keys.length} members?`,
      content: 'They lose access to the workspace immediately. You can invite them again later.',
      okText: 'Remove',
      okButtonProps: { danger: true },
      onOk: () => {
        setUsers((list) => list.filter((user) => !keys.includes(user.key)));
        setSelectedKeys((selected) => selected.filter((key) => !keys.includes(key)));
        message.success(
          keys.length === 1 ? `${names[0]} removed` : `${keys.length} members removed`
        );
      },
    });
  };

  const openEditor = (user) => {
    setEditing(user || {});
    form.setFieldsValue(user ? { name: user.name, email: user.email, role: user.role } : {});
  };

  const closeEditor = () => {
    setEditing(null);
    form.resetFields();
  };

  const saveUser = (values) => {
    if (editing?.key) {
      setUsers((list) =>
        list.map((user) => (user.key === editing.key ? { ...user, ...values } : user))
      );
      message.success(`${values.name} updated`);
    } else {
      setUsers((list) => [
        {
          key: `u-${Date.now()}`,
          ...values,
          status: 'invited',
          joined: dayjs().format('YYYY-MM-DD'),
        },
        ...list,
      ]);
      message.success(`Invitation sent to ${values.email}`);
    }
    closeEditor();
  };

  const rowActions = (record) =>
    [
      { key: 'edit', icon: <EditOutlined />, label: 'Edit details' },
      record.status === 'invited' && {
        key: 'resend',
        icon: <SendOutlined />,
        label: 'Resend invite',
      },
      record.status === 'suspended'
        ? { key: 'activate', icon: <CheckCircleOutlined />, label: 'Reactivate' }
        : { key: 'suspend', icon: <StopOutlined />, label: 'Suspend' },
      { type: 'divider' },
      { key: 'delete', icon: <DeleteOutlined />, label: 'Remove', danger: true },
    ].filter(Boolean);

  const onRowAction = (record, key) => {
    if (key === 'edit') openEditor(record);
    if (key === 'resend') message.success(`Invitation sent again to ${record.email}`);
    if (key === 'suspend') {
      setStatus([record.key], 'suspended');
      message.info(`${record.name} suspended`);
    }
    if (key === 'activate') {
      setStatus([record.key], 'active');
      message.success(`${record.name} reactivated`);
    }
    if (key === 'delete') removeUsers([record.key]);
  };

  const columns = [
    {
      title: 'Member',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name, record) => (
        <div className="users-person">
          <UserAvatar name={name} size={36} />
          <div className="users-person__text">
            <span className="users-person__name">{name}</span>
            <Text type="secondary" className="users-person__email" ellipsis>
              {record.email}
            </Text>
            {isPhone && (
              <span
                className={`users-pill vd-tone--${STATUSES[record.status].tone}`}
                style={{ marginTop: 6, alignSelf: 'flex-start' }}
              >
                {STATUSES[record.status].label}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      responsive: ['sm'],
      render: (role) => (
        <span className="users-role">
          <span className={`users-role__icon vd-tone--${ROLES[role].tone}`} aria-hidden="true">
            {ROLES[role].icon}
          </span>
          {role}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      responsive: ['sm'],
      render: (status) => (
        <span className={`users-pill vd-tone--${STATUSES[status].tone}`}>
          {STATUSES[status].label}
        </span>
      ),
    },
    {
      title: 'Joined',
      dataIndex: 'joined',
      key: 'joined',
      responsive: ['lg'],
      sorter: (a, b) => new Date(a.joined) - new Date(b.joined),
      render: (joined) => <Text type="secondary">{dayjs(joined).format('MMM D, YYYY')}</Text>,
    },
    {
      title: <span className="vd-visually-hidden">Actions</span>,
      key: 'actions',
      align: 'end',
      width: 56,
      render: (_, record) => (
        <Dropdown
          menu={{
            items: rowActions(record),
            onClick: ({ key }) => onRowAction(record, key),
          }}
          trigger={['click']}
          placement="bottomRight"
        >
          <Button type="text" icon={<MoreOutlined />} aria-label={`Actions for ${record.name}`} />
        </Dropdown>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage team members, roles, and access."
        extra={
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => openEditor()}>
            Invite user
          </Button>
        }
      />

      <Row gutter={[16, 16]} className="users-kpis">
        <Col xs={12} xl={6}>
          <StatCard title="Total members" value={users.length} icon={<TeamOutlined />} />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Active"
            value={counts.active}
            icon={<CheckCircleOutlined />}
            accent={token.colorSuccess}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Pending invites"
            value={counts.invited}
            icon={<MailOutlined />}
            accent={token.colorWarning}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Admins"
            value={counts.admins}
            icon={<SafetyCertificateOutlined />}
            accent="#8e4ec6"
          />
        </Col>
      </Row>

      <Card className="users-card" style={{ marginTop: 16 }}>
        <div className="users-toolbar">
          <Input
            prefix={<SearchOutlined className="users-muted" />}
            placeholder="Search by name or email"
            allowClear
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Search users"
            className="users-toolbar__search"
          />
          <Select
            allowClear
            placeholder="All roles"
            value={roleFilter}
            onChange={setRoleFilter}
            options={Object.keys(ROLES).map((role) => ({ value: role, label: role }))}
            aria-label="Filter by role"
            className="users-toolbar__select"
          />
          <Select
            allowClear
            placeholder="All statuses"
            value={statusFilter}
            onChange={setStatusFilter}
            options={Object.entries(STATUSES).map(([value, config]) => ({
              value,
              label: config.label,
            }))}
            aria-label="Filter by status"
            className="users-toolbar__select"
          />
          <span className="users-toolbar__count" aria-live="polite">
            {filteredUsers.length === users.length
              ? `${users.length} members`
              : `${filteredUsers.length} of ${users.length} members`}
          </span>
        </div>

        {selectedKeys.length > 0 && (
          <div className="users-bulk" role="region" aria-label="Bulk actions">
            <span className="users-bulk__count">{selectedKeys.length} selected</span>
            <Button
              size="small"
              icon={<StopOutlined />}
              onClick={() => {
                setStatus(selectedKeys, 'suspended');
                message.info(`${selectedKeys.length} members suspended`);
                setSelectedKeys([]);
              }}
            >
              Suspend
            </Button>
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => removeUsers(selectedKeys)}
            >
              Remove
            </Button>
            <Button
              size="small"
              type="text"
              icon={<CloseOutlined />}
              onClick={() => setSelectedKeys([])}
              className="users-bulk__clear"
            >
              Clear
            </Button>
          </div>
        )}

        <Table
          columns={columns}
          dataSource={filteredUsers}
          rowSelection={
            isPhone ? undefined : { selectedRowKeys: selectedKeys, onChange: setSelectedKeys }
          }
          pagination={{ pageSize: 8, hideOnSinglePage: true, showSizeChanger: false }}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: hasFilters ? (
              <EmptyState
                title="No members match"
                description="Try another name or clear the role and status filters."
                actionLabel="Clear filters"
                onAction={clearFilters}
              />
            ) : (
              <EmptyState
                title="No members yet"
                description="Invite your team to start collaborating."
                actionLabel="Invite user"
                onAction={() => openEditor()}
              />
            ),
          }}
        />
      </Card>

      <Modal
        title={editing?.key ? 'Edit member' : 'Invite a team member'}
        open={Boolean(editing)}
        onCancel={closeEditor}
        onOk={() => form.submit()}
        okText={editing?.key ? 'Save changes' : 'Send invite'}
        okButtonProps={{ icon: editing?.key ? undefined : <SendOutlined /> }}
        forceRender
      >
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={saveUser}
          initialValues={{ role: 'Viewer' }}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="name"
            label="Full name"
            rules={[{ required: true, message: 'Enter their name' }]}
          >
            <Input placeholder="Jane Cooper" autoComplete="off" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Enter an email address' },
              { type: 'email', message: 'That does not look like an email address' },
            ]}
          >
            <Input
              prefix={<MailOutlined className="users-muted" />}
              placeholder="jane@company.com"
            />
          </Form.Item>
          <Form.Item name="role" label="Role" style={{ marginBottom: 0 }}>
            <Select
              options={Object.keys(ROLES).map((role) => ({
                value: role,
                label: (
                  <span className="users-role">
                    <span
                      className={`users-role__icon vd-tone--${ROLES[role].tone}`}
                      aria-hidden="true"
                    >
                      {ROLES[role].icon}
                    </span>
                    {role}
                  </span>
                ),
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Users;
