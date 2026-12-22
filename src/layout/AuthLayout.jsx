import { Link } from 'react-router-dom';
import { Button, Tooltip } from 'antd';
import {
  ArrowLeftOutlined,
  CheckOutlined,
  GithubOutlined,
  MailOutlined,
  MoonOutlined,
  SunOutlined,
} from '@ant-design/icons';
import logoIcon from '@/assets/logo/logo-icon.png';
import { APP_LINKS, APP_NAME } from '@/config/appInfo';
import { useThemeMode } from '@/context/useThemeMode';
import './auth.css';

const highlights = [
  'Responsive layouts tuned for desktop, tablet, and mobile',
  'Light and dark mode, your colours, through Ant Design tokens',
  'Role aware navigation, charts, and a searchable command palette',
];

/**
 * The frame for sign in, sign up, password reset, and the lock screen.
 *
 * The form sits on the left at every width. From 1024px a showcase panel
 * joins it on the right with a glimpse of the product, so the page explains
 * what you are signing in to. The panel is the brand stage from the landing
 * page: the primary colour with the slanted edge of the logo's strokes.
 */
const AuthLayout = ({ eyebrow, title, subtitle, children }) => {
  const { isDark, toggleMode } = useThemeMode();
  const year = new Date().getFullYear();

  return (
    <div className="auth">
      <div className="auth__main">
        <header className="auth__top">
          <Link to="/" className="auth__brand" aria-label={`${APP_NAME} home`}>
            <img src={logoIcon} alt="" width={28} height={28} />
            <span>
              <b>Vite</b>
              <i>Dash</i>
            </span>
          </Link>
          <div className="auth__top-actions">
            <Tooltip title={isDark ? 'Light mode' : 'Dark mode'}>
              <Button
                type="text"
                className="auth__icon-btn"
                icon={isDark ? <SunOutlined /> : <MoonOutlined />}
                onClick={toggleMode}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              />
            </Tooltip>
            <Link to="/" className="auth__back">
              <ArrowLeftOutlined /> Website
            </Link>
          </div>
        </header>

        <main className="auth__body">
          <div className="auth__form">
            <div className="auth__heading">
              {eyebrow && <p className="auth__eyebrow">{eyebrow}</p>}
              <h1>{title}</h1>
              {subtitle && <p className="auth__subtitle">{subtitle}</p>}
            </div>
            {children}
          </div>
        </main>

        <footer className="auth__foot">
          <span>
            © {year} {APP_NAME}
          </span>
          <nav aria-label="Support" className="auth__foot-links">
            <a href={APP_LINKS.email}>
              <MailOutlined /> Support
            </a>
            <a href={APP_LINKS.github} target="_blank" rel="noopener noreferrer">
              <GithubOutlined /> GitHub
            </a>
          </nav>
        </footer>
      </div>

      <aside className="auth__showcase" aria-hidden="true">
        <div className="auth__showcase-copy">
          <p className="auth__showcase-kicker">{APP_NAME} admin template</p>
          <p className="auth__showcase-title">Manage your business from one clean dashboard.</p>
          <ul>
            {highlights.map((item) => (
              <li key={item}>
                <span className="auth__check">
                  <CheckOutlined />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="auth__shot">
          <img src="/screens/dashboard-dark.jpg" alt="" width={1440} height={900} />
        </div>
      </aside>
    </div>
  );
};

export default AuthLayout;
