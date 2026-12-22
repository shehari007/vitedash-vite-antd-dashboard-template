import { Link } from 'react-router-dom';
import { Button } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import logoIcon from '@/assets/logo/logo-icon.png';
import { APP_NAME } from '@/config/appInfo';

/* Only logo-icon.png is used. The four "prepared" assets all bake in an opaque
 * background, so each would paint a visible plate on the canvas. They remain
 * correct for the README.
 *
 * Padding and justification are identical in both states, so the 32px mark is
 * geometrically immobile during collapse: its centre sits on the 40px axis
 * either way (24px inset plus half of 32). Only the wordmark fades.
 *
 * `onClose` is passed in the mobile drawer only, where the brand row doubles
 * as the drawer's header and needs a visible way out. */
const LayoutLogo = ({ onClose }) => {
  const { t } = useTranslation();

  return (
    <div className="app-sider__brand-row">
      <Link to="/dashboard/home" className="app-sider__brand" aria-label={`${APP_NAME}, home`}>
        <span className="app-sider__mark">
          <img src={logoIcon} alt="" width={30} height={30} />
        </span>
        <span className="app-sider__wordmark">
          <b>Vite</b>
          <i>Dash</i>
        </span>
      </Link>
      {onClose && (
        <Button
          type="text"
          className="app-sider__close"
          icon={<CloseOutlined />}
          onClick={onClose}
          aria-label={t('nav.closeNav')}
        />
      )}
    </div>
  );
};

export default LayoutLogo;
