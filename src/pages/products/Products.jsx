import { useCallback, useState } from 'react';
import { Alert, Button, Card, Col, Grid, Input, Row, Select, Switch, Table, Tooltip } from 'antd';
import {
  AppstoreOutlined,
  CameraOutlined,
  ClockCircleOutlined,
  CustomerServiceOutlined,
  DollarOutlined,
  HomeOutlined,
  LaptopOutlined,
  ReloadOutlined,
  SearchOutlined,
  StarFilled,
  StarOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import { useAsync } from '@/hooks/useAsync';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { getCatalogSummary, getProducts } from '@/services/catalogService';
import { PRODUCT_CATEGORIES } from '@/data/products';
import { formatCurrency } from '@/utils/format';
import './products.css';

const STATUSES = {
  active: { tone: 'green', label: 'In stock' },
  low_stock: { tone: 'amber', label: 'Low stock' },
  out_of_stock: { tone: 'red', label: 'Out of stock' },
};

// One glyph and one soft tint per category, so rows scan by kind at a glance.
const CATEGORY_STYLES = {
  Audio: { icon: <CustomerServiceOutlined />, tone: 'violet' },
  Wearables: { icon: <ClockCircleOutlined />, tone: 'pink' },
  Computing: { icon: <LaptopOutlined />, tone: 'blue' },
  Home: { icon: <HomeOutlined />, tone: 'cyan' },
  Photography: { icon: <CameraOutlined />, tone: 'amber' },
};
const FALLBACK_CATEGORY = { icon: <AppstoreOutlined />, tone: 'gray' };

const StatusPill = ({ status, className = '' }) => {
  const config = STATUSES[status];
  return (
    <span className={`products-pill vd-tone--${config.tone} ${className}`.trim()}>
      {config.label}
    </span>
  );
};

/**
 * The page to copy when you build a real list screen.
 *
 * Search, filter, sort, and paging are all passed to the service rather than
 * applied to an array in the component, which is the shape a paginated API
 * needs. Swapping getProducts for a fetch call changes nothing here.
 */
const Products = () => {
  const { t } = useTranslation();
  const isPhone = Grid.useBreakpoint().sm === false;

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(null);
  const [page, setPage] = useState(1);
  const [sorter, setSorter] = useState({ field: null, order: 'ascend' });
  const [simulateError, setSimulateError] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 300);
  const pageSize = 6;

  const loadProducts = useCallback(
    () =>
      getProducts({
        search: debouncedSearch,
        category,
        page,
        pageSize,
        sortBy: sorter.field,
        sortOrder: sorter.order,
        simulateError,
      }),
    [debouncedSearch, category, page, sorter, simulateError]
  );

  const { data, loading, error, refresh } = useAsync(loadProducts);
  const { data: summary } = useAsync(useCallback(() => getCatalogSummary(), []));

  const resetToFirstPage = (apply) => (value) => {
    setPage(1);
    apply(value);
  };

  const clearFilters = () => {
    setSearch('');
    setCategory(null);
    setPage(1);
  };

  const hasFilters = Boolean(search || category);
  const total = data?.total ?? 0;
  const grandTotal = summary?.totalProducts;
  const countLabel =
    hasFilters && grandTotal ? `${total} of ${grandTotal} products` : `${total} products`;

  const columns = [
    {
      title: 'Product',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      render: (name, record) => {
        const style = CATEGORY_STYLES[record.category] || FALLBACK_CATEGORY;
        return (
          <div className="products-name">
            <span className={`products-name__tile vd-tone--${style.tone}`} aria-hidden="true">
              {style.icon}
            </span>
            <span className="products-name__text">
              <span className="products-name__title">{name}</span>
              <span className="products-name__sku">{record.sku}</span>
              {/* Phones hide the status column, so the pill moves under the name. */}
              <StatusPill status={record.status} className="products-name__status" />
            </span>
          </div>
        );
      },
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      responsive: ['lg'],
      render: (value) => <span className="products-category">{value}</span>,
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      align: 'end',
      sorter: true,
      render: (value) => <span className="products-price vd-num">{formatCurrency(value)}</span>,
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      align: 'end',
      sorter: true,
      responsive: ['sm'],
      render: (value) => (
        <span className={value === 0 ? 'products-stock is-empty vd-num' : 'products-stock vd-num'}>
          {value.toLocaleString()}
        </span>
      ),
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      responsive: ['lg'],
      render: (value) => (
        <span className="products-rating vd-num" aria-label={`Rated ${value} out of 5`}>
          <StarFilled aria-hidden="true" />
          {value.toFixed(1)}
        </span>
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      responsive: ['sm'],
      render: (status) => <StatusPill status={status} />,
    },
  ];

  return (
    <>
      <PageHeader
        title={t('page.products.title')}
        subtitle={t('page.products.subtitle')}
        extra={
          <div className="products-actions">
            <Tooltip title="Make the service throw so you can see the failure state">
              <span className="products-simulate">
                <Switch
                  id="products-simulate-error"
                  size="small"
                  checked={simulateError}
                  onChange={resetToFirstPage(setSimulateError)}
                />
                <label htmlFor="products-simulate-error">Simulate error</label>
              </span>
            </Tooltip>
            <Tooltip title={isPhone ? t('common.refresh') : undefined}>
              <Button
                icon={<ReloadOutlined spin={loading} />}
                onClick={refresh}
                aria-label={isPhone ? t('common.refresh') : undefined}
              >
                {!isPhone && t('common.refresh')}
              </Button>
            </Tooltip>
          </div>
        }
      />

      <Row gutter={[16, 16]} className="products-kpis">
        <Col xs={12} xl={6}>
          <StatCard
            title="Products"
            value={summary?.totalProducts ?? 0}
            icon={<AppstoreOutlined />}
            loading={!summary}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Inventory value"
            value={summary?.inventoryValue ?? 0}
            prefix="$"
            icon={<DollarOutlined />}
            accent="#12a594"
            loading={!summary}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Out of stock"
            value={summary?.outOfStock ?? 0}
            icon={<WarningOutlined />}
            accent="#e5484d"
            loading={!summary}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Average rating"
            value={Number(summary?.averageRating ?? 0)}
            precision={2}
            suffix="/ 5"
            icon={<StarOutlined />}
            accent="#f5a524"
            loading={!summary}
          />
        </Col>
      </Row>

      <Card className="products-card">
        <div className="products-toolbar">
          <Input
            allowClear
            prefix={<SearchOutlined className="products-muted" />}
            placeholder="Search by name or SKU"
            value={search}
            onChange={(event) => resetToFirstPage(setSearch)(event.target.value)}
            className="products-toolbar__search"
            aria-label="Search products"
          />
          <Select
            allowClear
            placeholder="All categories"
            value={category}
            onChange={resetToFirstPage(setCategory)}
            options={PRODUCT_CATEGORIES.map((item) => ({ value: item, label: item }))}
            className="products-toolbar__select"
            aria-label="Filter by category"
          />
          {!error && (
            <span className="products-toolbar__count vd-num" aria-live="polite">
              {loading && !data ? 'Loading products' : countLabel}
            </span>
          )}
        </div>

        {simulateError && !error && (
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
            title="Error simulation is on. The next request will fail on purpose."
          />
        )}

        {error ? (
          <ErrorState error={error} onRetry={refresh} />
        ) : (
          <Table
            rowKey="id"
            loading={loading}
            columns={columns}
            dataSource={data?.items || []}
            scroll={{ x: 'max-content' }}
            onChange={(_pagination, _filters, nextSorter) =>
              setSorter({
                field: nextSorter?.order ? nextSorter.field : null,
                order: nextSorter?.order || 'ascend',
              })
            }
            pagination={{
              current: page,
              pageSize,
              total,
              onChange: setPage,
              showSizeChanger: false,
              hideOnSinglePage: true,
            }}
            locale={{
              emptyText: (
                <EmptyState
                  icon={<SearchOutlined />}
                  title="No products matched"
                  description="Try a different search term or clear the category filter."
                  actionLabel="Clear filters"
                  onAction={clearFilters}
                />
              ),
            }}
          />
        )}
      </Card>
    </>
  );
};

export default Products;
