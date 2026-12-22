import { Link } from 'react-router-dom';
import logoIcon from '@/assets/logo/logo-icon.png';
import { APP_LINKS, APP_NAME } from '@/config/appInfo';
import './auth.css';

/**
 * A full page frame for standalone status screens: the 404 outside the
 * dashboard and the maintenance page. Same brand row and footer as the auth
 * pages, with the message centred.
 */
const StatusLayout = ({ children }) => (
  <div className="status">
    <header className="status__top">
      <Link to="/" className="auth__brand" aria-label={`${APP_NAME} home`}>
        <img src={logoIcon} alt="" width={28} height={28} />
        <span>
          <b>Vite</b>
          <i>Dash</i>
        </span>
      </Link>
    </header>
    <main className="status__body">{children}</main>
    <footer className="status__foot">
      © {new Date().getFullYear()} {APP_NAME} ·{' '}
      <a href={APP_LINKS.github} target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
    </footer>
  </div>
);

export default StatusLayout;
