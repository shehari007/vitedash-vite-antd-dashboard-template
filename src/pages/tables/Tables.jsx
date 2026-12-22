import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  App,
  Button,
  Card,
  Col,
  Dropdown,
  Grid,
  Input,
  Rate,
  Row,
  Select,
  Table,
  Tooltip,
  Typography,
  theme,
} from 'antd';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  FundProjectionScreenOutlined,
  InboxOutlined,
  LineChartOutlined,
  MoreOutlined,
  ProjectOutlined,
  RightOutlined,
  SearchOutlined,
  TeamOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import EmptyState from '@/components/EmptyState';
import UserAvatar from '@/components/UserAvatar';
import { compactNumber, downloadCsv, formatCurrency } from '@/utils/format';
import './tables.css';

const { Text } = Typography;

const PRIORITIES = {
  High: { level: 3, tone: 'red' },
  Medium: { level: 2, tone: 'amber' },
  Low: { level: 1, tone: 'gray' },
};

const STATUSES = {
  'on-track': { tone: 'green', label: 'On track' },
  'at-risk': { tone: 'amber', label: 'At risk' },
  delayed: { tone: 'red', label: 'Delayed' },
};

const initialProjects = [
  {
    key: '1',
    name: 'Website Redesign',
    description: 'Marketing site revamp',
    owner: { name: 'Emma Wilson', color: '#3e63dd' },
    team: [
      { name: 'Emma Wilson', color: '#3e63dd' },
      { name: 'Liam Carter', color: '#30a46c' },
      { name: 'Olivia Chen', color: '#f5a524' },
    ],
    priority: 'High',
    status: 'on-track',
    progress: 78,
    trend: 12,
    rating: 5,
    budgetSpent: 8200,
    budgetTotal: 12400,
  },
  {
    key: '2',
    name: 'Mobile App Launch',
    description: 'iOS and Android release',
    owner: { name: 'Liam Carter', color: '#30a46c' },
    team: [
      { name: 'Liam Carter', color: '#30a46c' },
      { name: 'Noah Patel', color: '#d6409f' },
    ],
    priority: 'High',
    status: 'at-risk',
    progress: 45,
    trend: -6,
    rating: 3,
    budgetSpent: 21400,
    budgetTotal: 28900,
  },
  {
    key: '3',
    name: 'Internal Tooling',
    description: 'Admin dashboard for support team',
    owner: { name: 'Olivia Chen', color: '#f5a524' },
    team: [{ name: 'Olivia Chen', color: '#f5a524' }],
    priority: 'Medium',
    status: 'on-track',
    progress: 62,
    trend: 4,
    rating: 4,
    budgetSpent: 3400,
    budgetTotal: 6200,
  },
  {
    key: '4',
    name: 'Marketing Campaign',
    description: 'Q3 multi channel campaign',
    owner: { name: 'Noah Patel', color: '#d6409f' },
    team: [
      { name: 'Noah Patel', color: '#d6409f' },
      { name: 'Ava Martinez', color: '#8e4ec6' },
      { name: 'Emma Wilson', color: '#3e63dd' },
    ],
    priority: 'Low',
    status: 'on-track',
    progress: 90,
    trend: 8,
    rating: 5,
    budgetSpent: 4300,
    budgetTotal: 4800,
  },
  {
    key: '5',
    name: 'API Migration',
    description: 'Move legacy endpoints to v2',
    owner: { name: 'Ava Martinez', color: '#8e4ec6' },
    team: [
      { name: 'Ava Martinez', color: '#8e4ec6' },
      { name: 'William Turner', color: '#12a594' },
    ],
    priority: 'Medium',
    status: 'delayed',
    progress: 33,
    trend: -11,
    rating: 2,
    budgetSpent: 9800,
    budgetTotal: 15000,
  },
  {
    key: '6',
    name: 'Customer Portal',
    description: 'Self service billing and support',
    owner: { name: 'William Turner', color: '#12a594' },
    team: [
      { name: 'William Turner', color: '#12a594' },
      { name: 'Olivia Chen', color: '#f5a524' },
    ],
    priority: 'High',
    status: 'at-risk',
    progress: 21,
    trend: -3,
    rating: 3,
    budgetSpent: 6100,
    budgetTotal: 19500,
  },
  {
    key: '7',
    name: 'Design System',
    description: 'Shared component library v2',
    owner: { name: 'Emma Wilson', color: '#3e63dd' },
    team: [
      { name: 'Emma Wilson', color: '#3e63dd' },
      { name: 'Liam Carter', color: '#30a46c' },
    ],
    priority: 'Low',
    status: 'on-track',
    progress: 100,
    trend: 2,
    rating: 5,
    budgetSpent: 9300,
    budgetTotal: 9300,
  },
];

/** Signal bars: three for high, two for medium, one for low. */
const Priority = ({ value }) => {
  const config = PRIORITIES[value];
  return (
    <span className={`projects-priority projects-priority--${config.tone}`}>
      <span className="projects-priority__bars" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <i key={bar} className={bar <= config.level ? 'is-on' : undefined} />
        ))}
      </span>
      {value}
    </span>
  );
};

const Meter = ({ percent, complete }) => (
  <span className="projects-meter" aria-hidden="true">
    <span
      className={
        complete ? 'projects-meter__fill projects-meter__fill--done' : 'projects-meter__fill'
      }
      style={{ width: `${Math.min(100, percent)}%` }}
    />
  </span>
);

// The budget column only fits beside the others on wide screens. Below this
// width it is dropped from the table; the expanded row still shows the budget.
const WIDE_QUERY = '(min-width: 1420px)';
const subscribeWide = (onChange) => {
  const query = window.matchMedia?.(WIDE_QUERY);
  query?.addEventListener?.('change', onChange);
  return () => query?.removeEventListener?.('change', onChange);
};
const getWide = () => window.matchMedia?.(WIDE_QUERY).matches ?? true;

const Tables = () => {
  const { message, modal } = App.useApp();
  const { token } = theme.useToken();
  const [projects, setProjects] = useState(initialProjects);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState(null);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [expandedKeys, setExpandedKeys] = useState([]);
  const isWide = useSyncExternalStore(subscribeWide, getWide, () => true);
  const isPhone = Grid.useBreakpoint().sm === false;

  const filteredProjects = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return projects.filter(
      (project) =>
        `${project.name} ${project.owner.name}`.toLowerCase().includes(term) &&
        (!statusFilter || project.status === statusFilter) &&
        (!priorityFilter || project.priority === priorityFilter)
    );
  }, [projects, searchTerm, statusFilter, priorityFilter]);

  const totalBudget = projects.reduce((sum, p) => sum + p.budgetTotal, 0);
  const avgProgress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
    : 0;
  const atRiskCount = projects.filter((p) => p.status !== 'on-track').length;

  const hasFilters = Boolean(searchTerm || statusFilter || priorityFilter);
  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter(null);
    setPriorityFilter(null);
  };

  const dropProjects = (keys) => {
    setProjects((list) => list.filter((project) => !keys.includes(project.key)));
    setSelectedKeys((selected) => selected.filter((key) => !keys.includes(key)));
  };

  const archiveProjects = (keys) => {
    const names = projects.filter((p) => keys.includes(p.key)).map((p) => p.name);
    dropProjects(keys);
    message.success(
      keys.length === 1 ? `${names[0]} archived` : `${keys.length} projects archived`
    );
  };

  const deleteProjects = (keys) => {
    const names = projects.filter((p) => keys.includes(p.key)).map((p) => p.name);
    modal.confirm({
      title: keys.length === 1 ? `Delete ${names[0]}?` : `Delete ${keys.length} projects?`,
      content: 'This removes the project, its tasks, and its budget history. It cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => {
        dropProjects(keys);
        message.success(
          keys.length === 1 ? `${names[0]} deleted` : `${keys.length} projects deleted`
        );
      },
    });
  };

  const toggleExpanded = (key) =>
    setExpandedKeys((keys) =>
      keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]
    );

  const onRowAction = (record, key) => {
    if (key === 'view') toggleExpanded(record.key);
    if (key === 'archive') archiveProjects([record.key]);
    if (key === 'delete') deleteProjects([record.key]);
  };

  const exportCsv = () => {
    downloadCsv(
      'vitedash-projects.csv',
      filteredProjects.map((project) => ({
        ...project,
        owner: project.owner.name,
        status: STATUSES[project.status].label,
      })),
      [
        { key: 'name', title: 'Project' },
        { key: 'owner', title: 'Owner' },
        { key: 'priority', title: 'Priority' },
        { key: 'status', title: 'Status' },
        { key: 'progress', title: 'Progress (%)' },
        { key: 'budgetSpent', title: 'Spent (USD)' },
        { key: 'budgetTotal', title: 'Budget (USD)' },
      ]
    );
    message.success(`${filteredProjects.length} projects exported as CSV`);
  };

  const columns = [
    {
      title: 'Project',
      dataIndex: 'name',
      key: 'name',
      fixed: 'left',
      width: isPhone ? 180 : 228,
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name, record) => {
        const open = expandedKeys.includes(record.key);
        return (
          <button
            type="button"
            className="projects-name"
            aria-expanded={open}
            onClick={() => toggleExpanded(record.key)}
          >
            <RightOutlined
              aria-hidden="true"
              className={open ? 'projects-name__chevron is-open' : 'projects-name__chevron'}
            />
            <span className="projects-name__text">
              <span className="projects-name__title">{name}</span>
              <Text type="secondary" className="projects-name__desc" ellipsis>
                {record.description}
              </Text>
              {/* Phones hide the status column, so the pill moves under the name. */}
              <span
                className={`projects-pill projects-name__status vd-tone--${STATUSES[record.status].tone}`}
              >
                {STATUSES[record.status].label}
              </span>
            </span>
          </button>
        );
      },
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      key: 'owner',
      width: 164,
      responsive: ['lg'],
      render: (owner, record) => {
        const others = record.team.filter((member) => member.name !== owner.name);
        return (
          <div className="projects-team">
            <UserAvatar name={owner.name} size={28} />
            <span className="projects-team__owner">
              {owner.name}
              {others.length > 0 ? (
                <Tooltip title={others.map((member) => member.name).join(', ')}>
                  <Text type="secondary" className="projects-team__role" tabIndex={0}>
                    <TeamOutlined aria-hidden="true" /> +{others.length}{' '}
                    {others.length === 1 ? 'member' : 'members'}
                  </Text>
                </Tooltip>
              ) : (
                <Text type="secondary" className="projects-team__role">
                  Solo project
                </Text>
              )}
            </span>
          </div>
        );
      },
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 104,
      responsive: ['lg'],
      sorter: (a, b) => PRIORITIES[a.priority].level - PRIORITIES[b.priority].level,
      render: (priority) => <Priority value={priority} />,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 112,
      responsive: ['sm'],
      render: (status) => (
        <span className={`projects-pill vd-tone--${STATUSES[status].tone}`}>
          {STATUSES[status].label}
        </span>
      ),
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      width: 170,
      responsive: ['sm'],
      sorter: (a, b) => a.progress - b.progress,
      render: (progress, record) => (
        <span className="projects-progress">
          <Meter percent={progress} complete={progress >= 100} />
          <span className="projects-progress__value vd-num">{progress}%</span>
          <Tooltip title="Change since last week">
            <span
              className={`projects-trend vd-num projects-trend--${record.trend >= 0 ? 'up' : 'down'}`}
              aria-label={`${record.trend >= 0 ? 'Up' : 'Down'} ${Math.abs(record.trend)}% since last week`}
            >
              {record.trend >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              {Math.abs(record.trend)}%
            </span>
          </Tooltip>
        </span>
      ),
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      width: 130,
      responsive: ['xxl'],
      sorter: (a, b) => a.rating - b.rating,
      render: (rating) => <Rate disabled value={rating} className="projects-rate" />,
    },
    {
      title: 'Budget',
      dataIndex: 'budgetTotal',
      key: 'budget',
      width: 148,
      hidden: !isWide,
      sorter: (a, b) => a.budgetTotal - b.budgetTotal,
      render: (_, record) => (
        <div className="projects-budget">
          <span className="projects-budget__values vd-num">
            <strong>${compactNumber(record.budgetSpent)}</strong>
            <Text type="secondary"> of ${compactNumber(record.budgetTotal)}</Text>
          </span>
          <Meter
            percent={(record.budgetSpent / record.budgetTotal) * 100}
            complete={record.budgetSpent >= record.budgetTotal}
          />
        </div>
      ),
    },
    {
      title: <span className="vd-visually-hidden">Actions</span>,
      key: 'actions',
      fixed: 'right',
      align: 'end',
      width: 64,
      render: (_, record) => (
        <Dropdown
          menu={{
            items: [
              {
                key: 'view',
                icon: <EyeOutlined />,
                label: expandedKeys.includes(record.key) ? 'Hide details' : 'View details',
              },
              { key: 'archive', icon: <InboxOutlined />, label: 'Archive' },
              { type: 'divider' },
              { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
            ],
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

  const renderDetails = (record) => {
    const remaining = record.budgetTotal - record.budgetSpent;
    return (
      <div className="projects-details">
        <section>
          <h3 className="projects-details__label">About</h3>
          <Text>{record.description}</Text>
          <div className="projects-details__meta">
            <span className={`projects-pill vd-tone--${STATUSES[record.status].tone}`}>
              {STATUSES[record.status].label}
            </span>
            <Priority value={record.priority} />
            <span className="vd-num">{record.progress}% complete</span>
          </div>
          <div className="projects-details__rating">
            <Rate disabled value={record.rating} className="projects-rate" />
            <Text type="secondary">Client rating</Text>
          </div>
        </section>
        <section>
          <h3 className="projects-details__label">Team</h3>
          <ul className="vd-plain-list projects-details__team">
            {record.team.map((member) => (
              <li key={member.name}>
                <UserAvatar name={member.name} size={24} />
                <span>{member.name}</span>
                {member.name === record.owner.name && (
                  <span className="projects-pill projects-pill--plain vd-tone--blue">Owner</span>
                )}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="projects-details__label">Budget</h3>
          <dl className="projects-details__budget vd-num">
            <div>
              <dt>Spent</dt>
              <dd>{formatCurrency(record.budgetSpent)}</dd>
            </div>
            <div>
              <dt>Remaining</dt>
              <dd style={{ color: remaining <= 0 ? token.colorSuccess : undefined }}>
                {formatCurrency(Math.max(0, remaining))}
              </dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatCurrency(record.budgetTotal)}</dd>
            </div>
          </dl>
        </section>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="A rich table example: avatars, tags, progress, ratings, trends, and row actions."
        extra={
          <Button
            icon={<DownloadOutlined />}
            onClick={exportCsv}
            disabled={!filteredProjects.length}
          >
            Export CSV
          </Button>
        }
      />

      <Row gutter={[16, 16]} className="projects-kpis">
        <Col xs={12} xl={6}>
          <StatCard title="Total projects" value={projects.length} icon={<ProjectOutlined />} />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Avg. progress"
            value={avgProgress}
            suffix="%"
            icon={<LineChartOutlined />}
            accent={token.colorSuccess}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Total budget"
            value={totalBudget}
            prefix="$"
            icon={<WalletOutlined />}
            accent="#8e4ec6"
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Needs attention"
            value={atRiskCount}
            icon={<ExclamationCircleOutlined />}
            accent={token.colorWarning}
          />
        </Col>
      </Row>

      <Card style={{ marginTop: 16 }}>
        <div className="projects-toolbar">
          <Input
            prefix={<SearchOutlined className="projects-muted" />}
            placeholder="Search by project or owner"
            allowClear
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Search projects"
            className="projects-toolbar__search"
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
            className="projects-toolbar__select"
          />
          <Select
            allowClear
            placeholder="All priorities"
            value={priorityFilter}
            onChange={setPriorityFilter}
            options={Object.keys(PRIORITIES).map((value) => ({ value, label: value }))}
            aria-label="Filter by priority"
            className="projects-toolbar__select"
          />
          <span className="projects-toolbar__count" aria-live="polite">
            {filteredProjects.length === projects.length
              ? `${projects.length} projects`
              : `${filteredProjects.length} of ${projects.length} projects`}
          </span>
        </div>

        {selectedKeys.length > 0 && (
          <div className="projects-bulk" role="region" aria-label="Bulk actions">
            <span className="projects-bulk__count">{selectedKeys.length} selected</span>
            <Button
              size="small"
              icon={<InboxOutlined />}
              onClick={() => archiveProjects(selectedKeys)}
            >
              Archive
            </Button>
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => deleteProjects(selectedKeys)}
            >
              Delete
            </Button>
            <Button
              size="small"
              type="text"
              icon={<CloseOutlined />}
              onClick={() => setSelectedKeys([])}
            >
              Clear
            </Button>
          </div>
        )}

        <Table
          columns={columns}
          dataSource={filteredProjects}
          rowSelection={{ selectedRowKeys: selectedKeys, onChange: setSelectedKeys }}
          pagination={{ pageSize: 6, hideOnSinglePage: true, showSizeChanger: false }}
          scroll={{ x: 'max-content' }}
          expandable={{
            expandedRowKeys: expandedKeys,
            onExpandedRowsChange: (keys) => setExpandedKeys([...keys]),
            expandedRowRender: renderDetails,
            // The project name is the toggle, which saves a whole column.
            showExpandColumn: false,
          }}
          locale={{
            emptyText: hasFilters ? (
              <EmptyState
                image={<FundProjectionScreenOutlined className="projects-empty-icon" />}
                title="No projects match"
                description="Try another search or clear the status and priority filters."
                actionLabel="Clear filters"
                onAction={clearFilters}
              />
            ) : (
              <EmptyState
                image={<FundProjectionScreenOutlined className="projects-empty-icon" />}
                title="No projects yet"
                description="Archived and deleted projects no longer show here."
                actionLabel="Restore sample projects"
                onAction={() => setProjects(initialProjects)}
              />
            ),
          }}
        />
      </Card>
    </>
  );
};

export default Tables;
