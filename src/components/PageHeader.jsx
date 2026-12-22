import { Typography } from 'antd';

const { Title } = Typography;

/**
 * The standard top of a page: title, subtitle, and an actions slot.
 *
 * Every page used to hand roll this, which is why no two of them had the same
 * spacing. The breadcrumb lives in the header bar now (see LayoutHeader), so
 * this stays compact and the page content starts higher.
 *
 *   <PageHeader
 *     title="Products"
 *     subtitle="Everything you sell"
 *     extra={<Button type="primary">Add product</Button>}
 *   />
 *
 * `children` renders under the title row, for tabs or a filter bar that
 * belongs to the header rather than to the first card.
 */
const PageHeader = ({ title, subtitle, extra, icon, children }) => (
  <div className="vd-page-header">
    <div className="vd-page-header__row">
      <div className="vd-page-header__titles">
        {icon && (
          <span className="vd-page-header__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <div style={{ minWidth: 0 }}>
          <Title level={1} className="vd-page-header__title">
            {title}
          </Title>
          {subtitle && <p className="vd-page-header__subtitle">{subtitle}</p>}
        </div>
      </div>
      {extra && <div className="vd-page-header__extra">{extra}</div>}
    </div>
    {children}
  </div>
);

export default PageHeader;
