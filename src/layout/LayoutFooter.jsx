import { Layout } from 'antd';
import { GithubOutlined, MailOutlined, ReadOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { APP_LINKS, APP_NAME, APP_VERSION } from '@/config/appInfo';

const { Footer } = Layout;

/** A quiet line at the foot of the content panel: credit, version, and links. */
const LayoutFooter = () => {
  const { t } = useTranslation();

  const links = [
    { key: 'docs', label: t('footer.docs'), href: APP_LINKS.docs, icon: <ReadOutlined /> },
    { key: 'github', label: t('footer.github'), href: APP_LINKS.github, icon: <GithubOutlined /> },
    { key: 'mail', label: t('footer.email'), href: APP_LINKS.email, icon: <MailOutlined /> },
  ];

  return (
    <Footer className="app-footer">
      <p className="app-footer__credit">
        {t('footer.builtBy', { year: new Date().getFullYear(), app: APP_NAME })}
        <span className="app-footer__version">v{APP_VERSION}</span>
      </p>

      <nav className="app-footer__links" aria-label="Footer">
        {links.map((link) => {
          const external = link.href.startsWith('http');
          return (
            <a
              key={link.key}
              href={link.href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
            >
              {link.icon}
              <span>{link.label}</span>
            </a>
          );
        })}
      </nav>
    </Footer>
  );
};

export default LayoutFooter;
