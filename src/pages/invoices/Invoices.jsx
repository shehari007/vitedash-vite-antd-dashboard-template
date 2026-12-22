import { useMemo, useState } from 'react';
import { App, Button, Card, Col, Drawer, Dropdown, Grid, Input, Row, Segmented, Table } from 'antd';
import {
  CheckCircleOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  FileTextOutlined,
  MoreOutlined,
  SearchOutlined,
  SendOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import EmptyState from '@/components/EmptyState';
import UserAvatar from '@/components/UserAvatar';
import { downloadCsv, formatCurrency } from '@/utils/format';
import './invoices.css';

const STATUSES = {
  paid: { tone: 'green', label: 'Paid' },
  pending: { tone: 'amber', label: 'Pending' },
  overdue: { tone: 'red', label: 'Overdue' },
};

const initialInvoices = [
  {
    key: 'INV-1001',
    client: 'Acme Corp',
    issued: '2026-06-01',
    due: '2026-06-15',
    amount: 4200,
    status: 'paid',
  },
  {
    key: 'INV-1002',
    client: 'Globex Inc',
    issued: '2026-06-04',
    due: '2026-06-18',
    amount: 1850,
    status: 'pending',
  },
  {
    key: 'INV-1003',
    client: 'Initech',
    issued: '2026-06-08',
    due: '2026-06-22',
    amount: 3120,
    status: 'overdue',
  },
  {
    key: 'INV-1004',
    client: 'Umbrella LLC',
    issued: '2026-06-12',
    due: '2026-06-26',
    amount: 960,
    status: 'paid',
  },
  {
    key: 'INV-1005',
    client: 'Hooli',
    issued: '2026-06-20',
    due: '2026-07-04',
    amount: 5400,
    status: 'pending',
  },
];

const CSV_COLUMNS = [
  { key: 'key', title: 'Invoice' },
  { key: 'client', title: 'Client' },
  { key: 'issued', title: 'Issued' },
  { key: 'due', title: 'Due' },
  { key: 'amount', title: 'Amount (USD)' },
  { key: 'statusLabel', title: 'Status' },
];

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
// Parse as a local date so "2026-06-01" never shifts a day in western time zones.
const formatDate = (iso) => dateFormat.format(new Date(`${iso}T00:00:00`));

const daysBetween = (from, to) =>
  Math.round((new Date(`${to}T00:00:00`) - new Date(`${from}T00:00:00`)) / 86400000);

const StatusPill = ({ status, className = '' }) => (
  <span className={`invoices-pill vd-tone--${STATUSES[status].tone} ${className}`.trim()}>
    {STATUSES[status].label}
  </span>
);

const sumOf = (list) => list.reduce((sum, invoice) => sum + invoice.amount, 0);

const Invoices = () => {
  const { message } = App.useApp();
  const isPhone = Grid.useBreakpoint().sm === false;
  const [invoices, setInvoices] = useState(initialInvoices);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedKey, setSelectedKey] = useState(null);

  const selected = invoices.find((invoice) => invoice.key === selectedKey) || null;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return invoices.filter(
      (invoice) =>
        (statusFilter === 'all' || invoice.status === statusFilter) &&
        `${invoice.key} ${invoice.client}`.toLowerCase().includes(term)
    );
  }, [invoices, statusFilter, search]);

  const byStatus = (status) => invoices.filter((invoice) => invoice.status === status);
  const hasFilters = statusFilter !== 'all' || Boolean(search);

  const clearFilters = () => {
    setStatusFilter('all');
    setSearch('');
  };

  const exportCsv = (rows, filename) => {
    downloadCsv(
      filename,
      rows.map((invoice) => ({ ...invoice, statusLabel: STATUSES[invoice.status].label })),
      CSV_COLUMNS
    );
  };

  const exportAll = () => {
    exportCsv(filtered, 'vitedash-invoices.csv');
    message.success(
      `${filtered.length} ${filtered.length === 1 ? 'invoice' : 'invoices'} exported as CSV`
    );
  };

  const markPaid = (invoice) => {
    setInvoices((list) =>
      list.map((item) => (item.key === invoice.key ? { ...item, status: 'paid' } : item))
    );
    message.success(`${invoice.key} marked as paid`);
  };

  const sendReminder = (invoice) => message.success(`Reminder sent to ${invoice.client}`);

  const onRowAction = (invoice, key) => {
    if (key === 'view') setSelectedKey(invoice.key);
    if (key === 'paid') markPaid(invoice);
    if (key === 'remind') sendReminder(invoice);
    if (key === 'download') exportCsv([invoice], `${invoice.key}.csv`);
  };

  const columns = [
    {
      title: 'Invoice',
      dataIndex: 'key',
      key: 'key',
      render: (id, record) => (
        <button type="button" className="invoices-id" onClick={() => setSelectedKey(record.key)}>
          <span className="invoices-id__tile" aria-hidden="true">
            <FileTextOutlined />
          </span>
          <span className="invoices-id__text">
            <span className="invoices-id__number">{id}</span>
            <span className="invoices-id__client">{record.client}</span>
          </span>
        </button>
      ),
    },
    {
      title: 'Client',
      dataIndex: 'client',
      key: 'client',
      responsive: ['lg'],
      render: (client) => (
        <span className="invoices-client">
          <UserAvatar name={client} size={26} />
          {client}
        </span>
      ),
    },
    {
      title: 'Issued',
      dataIndex: 'issued',
      key: 'issued',
      responsive: ['lg'],
      sorter: (a, b) => a.issued.localeCompare(b.issued),
      render: (date) => <span className="invoices-date vd-num">{formatDate(date)}</span>,
    },
    {
      title: 'Due',
      dataIndex: 'due',
      key: 'due',
      responsive: ['md'],
      sorter: (a, b) => a.due.localeCompare(b.due),
      render: (date, record) => (
        <span
          className={
            record.status === 'overdue'
              ? 'invoices-date invoices-date--late vd-num'
              : 'invoices-date vd-num'
          }
        >
          {formatDate(date)}
        </span>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'end',
      sorter: (a, b) => a.amount - b.amount,
      render: (amount, record) => (
        <span className="invoices-amount">
          <span className="invoices-amount__value vd-num">{formatCurrency(amount)}</span>
          {/* Phones hide the status column, so the pill sits under the amount. */}
          <StatusPill status={record.status} className="invoices-amount__status" />
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      responsive: ['sm'],
      render: (status) => <StatusPill status={status} />,
    },
    {
      title: <span className="vd-visually-hidden">Actions</span>,
      key: 'actions',
      align: 'end',
      render: (_, record) => (
        <div className="invoices-row-actions">
          {!isPhone && (
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => setSelectedKey(record.key)}
              aria-label={`View ${record.key}`}
            >
              View
            </Button>
          )}
          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: [
                // Phones drop the View button, so the menu carries it instead.
                ...(isPhone ? [{ key: 'view', icon: <EyeOutlined />, label: 'View details' }] : []),
                {
                  key: 'paid',
                  icon: <CheckOutlined />,
                  label: 'Mark as paid',
                  disabled: record.status === 'paid',
                },
                {
                  key: 'remind',
                  icon: <SendOutlined />,
                  label: 'Send reminder',
                  disabled: record.status === 'paid',
                },
                { type: 'divider' },
                { key: 'download', icon: <DownloadOutlined />, label: 'Download CSV' },
              ],
              onClick: ({ key }) => onRowAction(record, key),
            }}
          >
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined />}
              aria-label={`More actions for ${record.key}`}
            />
          </Dropdown>
        </div>
      ),
    },
  ];

  const segmentLabel = (label, count) => (
    <span className="invoices-segment">
      {label}
      <span className="invoices-segment__count vd-num">{count}</span>
    </span>
  );
  const segmentOptions = [
    { value: 'all', label: segmentLabel('All', invoices.length) },
    ...Object.entries(STATUSES).map(([value, config]) => ({
      value,
      label: segmentLabel(config.label, byStatus(value).length),
    })),
  ];

  return (
    <>
      <PageHeader
        title="Invoices"
        subtitle="Billing overview with filters, row actions, and a detail drawer."
        extra={
          <Button icon={<DownloadOutlined />} onClick={exportAll} disabled={!filtered.length}>
            Export CSV
          </Button>
        }
      />

      <Row gutter={[16, 16]} className="invoices-kpis">
        <Col xs={12} xl={6}>
          <StatCard
            title="Total billed"
            value={sumOf(invoices)}
            prefix="$"
            icon={<FileTextOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Paid"
            value={sumOf(byStatus('paid'))}
            prefix="$"
            icon={<CheckCircleOutlined />}
            accent="#30a46c"
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Pending"
            value={sumOf(byStatus('pending'))}
            prefix="$"
            icon={<ClockCircleOutlined />}
            accent="#f5a524"
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Overdue"
            value={sumOf(byStatus('overdue'))}
            prefix="$"
            icon={<ExclamationCircleOutlined />}
            accent="#e5484d"
          />
        </Col>
      </Row>

      <Card>
        <div className="invoices-toolbar">
          <Segmented
            value={statusFilter}
            onChange={setStatusFilter}
            options={segmentOptions}
            className="invoices-toolbar__segments"
            aria-label="Filter by status"
          />
          <Input
            allowClear
            prefix={<SearchOutlined className="invoices-muted" />}
            placeholder="Search invoice or client"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="invoices-toolbar__search"
            aria-label="Search invoices"
          />
        </div>

        <Table
          columns={columns}
          dataSource={filtered}
          pagination={{ pageSize: 6, hideOnSinglePage: true, showSizeChanger: false }}
          scroll={{ x: 'max-content' }}
          onRow={(record) => ({
            className: record.key === selectedKey ? 'invoices-row--active' : undefined,
          })}
          locale={{
            emptyText: hasFilters ? (
              <EmptyState
                icon={<SearchOutlined />}
                title="No invoices match"
                description="Try another search or show every status."
                actionLabel="Clear filters"
                onAction={clearFilters}
              />
            ) : (
              <EmptyState
                icon={<FileTextOutlined />}
                title="No invoices yet"
                description="Invoices you send will show up here."
              />
            ),
          }}
        />
      </Card>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedKey(null)}
        size={isPhone ? '100%' : 420}
        title={
          selected && (
            <span className="invoices-drawer__title">
              {selected.key}
              <StatusPill status={selected.status} />
            </span>
          )
        }
        footer={
          selected && (
            <div className="invoices-drawer__footer">
              <Button
                icon={<DownloadOutlined />}
                onClick={() => exportCsv([selected], `${selected.key}.csv`)}
              >
                Download CSV
              </Button>
              {selected.status !== 'paid' && (
                <Button type="primary" icon={<CheckOutlined />} onClick={() => markPaid(selected)}>
                  Mark as paid
                </Button>
              )}
            </div>
          )
        }
      >
        {selected && (
          <div className="invoices-drawer">
            <section className="invoices-drawer__hero">
              <span className="invoices-drawer__label">
                {selected.status === 'paid' ? 'Amount paid' : 'Amount due'}
              </span>
              <span className="invoices-drawer__amount vd-num">
                {formatCurrency(selected.amount, { decimals: 2 })}
              </span>
              <span className="invoices-drawer__hint">
                {selected.status === 'paid' && 'Settled in full. Thank you.'}
                {selected.status === 'pending' && `Due ${formatDate(selected.due)}`}
                {selected.status === 'overdue' && `Was due ${formatDate(selected.due)}`}
              </span>
            </section>

            <section>
              <h3 className="invoices-drawer__label">Billed to</h3>
              <div className="invoices-client invoices-client--lg">
                <UserAvatar name={selected.client} size={36} />
                <span>{selected.client}</span>
              </div>
            </section>

            <dl className="invoices-drawer__facts">
              <div>
                <dt>Invoice number</dt>
                <dd>{selected.key}</dd>
              </div>
              <div>
                <dt>Payment terms</dt>
                <dd className="vd-num">Net {daysBetween(selected.issued, selected.due)}</dd>
              </div>
              <div>
                <dt>Issued</dt>
                <dd className="vd-num">{formatDate(selected.issued)}</dd>
              </div>
              <div>
                <dt>Due</dt>
                <dd className="vd-num">{formatDate(selected.due)}</dd>
              </div>
            </dl>

            {selected.status !== 'paid' && (
              <Button block icon={<SendOutlined />} onClick={() => sendReminder(selected)}>
                Send payment reminder
              </Button>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
};

export default Invoices;
