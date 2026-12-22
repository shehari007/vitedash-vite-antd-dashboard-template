import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumb, Button, Dropdown, Grid, Layout, Tooltip } from 'antd';
import {
  BgColorsOutlined,
  CloudUploadOutlined,
  DownOutlined,
  FileAddOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  GlobalOutlined,
  HomeOutlined,
  LockOutlined,
  LogoutOutlined,
  MailOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MessageOutlined,
  MoonOutlined,
  PlusOutlined,
  SearchOutlined,
  SettingOutlined,
  SunOutlined,
  TableOutlined,
  UserOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import CommandPalette from '@/components/CommandPalette';
import ThemeCustomizer from '@/components/ThemeCustomizer';
import UserAvatar from '@/components/UserAvatar';
import HeaderNotifications from './HeaderNotifications';
import { OPEN_COMMAND_PALETTE } from './commandPaletteEvent';
import { getBreadcrumbTrail } from './navConfig';
import { useThemeMode } from '@/context/useThemeMode';
import { useAuth } from '@/context/useAuth';
import { ROLE_LABELS } from '@/context/auth-context';
import { LANGUAGES } from '@/i18n';
import logoIcon from '@/assets/logo/logo-icon.png';

const { Header } = Layout;

/* Read once: the platform does not change while the page is open. */
const IS_MAC =
  typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || '');

/**
 * The bar across the top of the content panel.
 *
 * Left: the rail toggle and where you are (the breadcrumb lives here rather
 * than above every page title, which gives each page its first 40px back).
 * Right: search, create, and the global toggles, thinning out as the screen
 * narrows so nothing ever overlaps.
 */
const LayoutHeader = ({ navExpanded, toggleSidebar, isMobile }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const { isDark, toggleMode, language, setLanguage } = useThemeMode();
  const { user, signOut, lock } = useAuth();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const screens = Grid.useBreakpoint();

  const trail = getBreadcrumbTrail(pathname, t);

  // Ctrl+K on Windows and Linux, Cmd+K on macOS.
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    const onOpen = () => setPaletteOpen(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE, onOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE, onOpen);
    };
  }, []);

  // The fullscreen state can also change from the Escape key or the browser
  // chrome, so it is read from the document rather than tracked on click.
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/signin');
  };

  const quickActionItems = [
    {
      key: 'new-page',
      icon: <FileAddOutlined />,
      label: t('header.newPage'),
      onClick: () => navigate('/dashboard/blank'),
    },
    {
      key: 'new-user',
      icon: <UsergroupAddOutlined />,
      label: t('header.inviteUser'),
      onClick: () => navigate('/dashboard/users'),
    },
    {
      key: 'new-table',
      icon: <TableOutlined />,
      label: t('header.viewRecords'),
      onClick: () => navigate('/dashboard/tables'),
    },
    { type: 'divider' },
    {
      key: 'compose-mail',
      icon: <MailOutlined />,
      label: t('header.composeMail'),
      onClick: () => navigate('/dashboard/mail'),
    },
    {
      key: 'new-chat',
      icon: <MessageOutlined />,
      label: t('header.newChat'),
      onClick: () => navigate('/dashboard/chat'),
    },
    {
      key: 'upload-file',
      icon: <CloudUploadOutlined />,
      label: t('header.uploadFile'),
      onClick: () => navigate('/dashboard/files'),
    },
  ];

  const languageItems = LANGUAGES.map((item) => ({
    key: item.code,
    label: item.label,
    onClick: () => setLanguage(item.code),
  }));

  const role = ROLE_LABELS[user?.role] || user?.jobTitle;

  const userMenuItems = [
    {
      key: 'identity',
      type: 'group',
      label: (
        <div className="hdr-user-menu__identity">
          <strong>{user?.name}</strong>
          <span>{user?.email || role}</span>
        </div>
      ),
    },
    { type: 'divider' },
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: t('header.profile'),
      onClick: () => navigate('/dashboard/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: t('header.settings'),
      onClick: () => navigate('/dashboard/settings'),
    },
    {
      key: 'website',
      icon: <HomeOutlined />,
      label: t('header.website'),
      onClick: () => navigate('/'),
    },
    { type: 'divider' },
    {
      key: 'lock',
      icon: <LockOutlined />,
      label: t('nav.items.lock'),
      onClick: () => {
        lock();
        navigate('/lock');
      },
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('header.logout'),
      danger: true,
      onClick: handleSignOut,
    },
  ];

  const iconButton = ({ title, icon, onClick, label }) => (
    <Tooltip title={title}>
      <Button
        type="text"
        className="hdr-icon-btn"
        icon={icon}
        onClick={onClick}
        aria-label={label || title}
      />
    </Tooltip>
  );

  return (
    <Header className="app-header">
      <div className="app-header__start">
        {/* Driven by the real nav state. A `collapsed || isMobile` expression
            always renders the unfold glyph on mobile, even with the drawer
            wide open. */}
        <Button
          type="text"
          className="hdr-icon-btn"
          icon={navExpanded ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
          onClick={toggleSidebar}
          aria-label={navExpanded ? t('nav.closeNav') : t('nav.openNav')}
          aria-expanded={navExpanded}
          aria-controls="app-sidebar"
        />

        {isMobile ? (
          <Link to="/dashboard/home" className="app-header__mark" aria-label="ViteDash, home">
            <img src={logoIcon} alt="" width={26} height={26} />
          </Link>
        ) : (
          trail.length > 0 && (
            <>
              <span className="app-header__divider" aria-hidden="true" />
              <Breadcrumb
                className="app-header__crumbs"
                items={trail.map((crumb) =>
                  crumb.to && crumb.to !== pathname
                    ? { title: <Link to={crumb.to}>{crumb.label}</Link> }
                    : { title: crumb.label }
                )}
              />
            </>
          )
        )}
      </div>

      <div className="app-header__end">
        {screens.lg ? (
          <button type="button" className="hdr-search" onClick={() => setPaletteOpen(true)}>
            <SearchOutlined aria-hidden="true" />
            <span className="hdr-search__label">{t('header.searchPlaceholder')}</span>
            <kbd className="hdr-search__kbd">{IS_MAC ? '⌘ K' : t('header.commandHint')}</kbd>
          </button>
        ) : (
          iconButton({
            title: t('header.search'),
            icon: <SearchOutlined />,
            onClick: () => setPaletteOpen(true),
            label: t('common.search'),
          })
        )}

        <Dropdown menu={{ items: quickActionItems }} placement="bottomRight" trigger={['click']}>
          <Button
            type="primary"
            className="hdr-create"
            icon={<PlusOutlined />}
            aria-label={screens.xl ? undefined : t('header.quickActions')}
          >
            {screens.xl && (
              <>
                {t('header.create')}
                <DownOutlined className="hdr-create__chevron" />
              </>
            )}
          </Button>
        </Dropdown>

        {!isMobile && <span className="app-header__divider" aria-hidden="true" />}

        {!isMobile && (
          <>
            {/* The way back out of the demo to the public landing page. With
                the landing route swapped for a redirect, it simply lands on
                the dashboard home, so it is safe to keep either way. */}
            {iconButton({
              title: t('header.website'),
              icon: <HomeOutlined />,
              onClick: () => navigate('/'),
            })}
            {screens.xl &&
              iconButton({
                title: isFullscreen ? t('header.exitFullscreen') : t('header.fullscreen'),
                icon: isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />,
                onClick: toggleFullscreen,
              })}
            <Dropdown
              menu={{ items: languageItems, selectedKeys: [language] }}
              trigger={['click']}
              placement="bottomRight"
            >
              <Tooltip title={t('header.language')}>
                <Button
                  type="text"
                  className="hdr-icon-btn"
                  icon={<GlobalOutlined />}
                  aria-label={t('header.language')}
                />
              </Tooltip>
            </Dropdown>
            {iconButton({
              title: t('header.customize'),
              icon: <BgColorsOutlined />,
              onClick: () => setCustomizerOpen(true),
            })}
          </>
        )}

        {iconButton({
          title: isDark ? t('header.lightMode') : t('header.darkMode'),
          icon: isDark ? <SunOutlined /> : <MoonOutlined />,
          onClick: toggleMode,
        })}

        <HeaderNotifications />

        <Dropdown
          menu={{ items: userMenuItems }}
          placement="bottomRight"
          trigger={['click']}
          classNames={{ root: 'hdr-user-menu' }}
        >
          <button type="button" className="hdr-user" aria-label={t('header.accountMenu')}>
            <UserAvatar name={user?.name || 'User'} size={30} />
            {screens.xxl && (
              <span className="hdr-user__text">
                <span className="hdr-user__name">{user?.name}</span>
                <span className="hdr-user__role">{role}</span>
              </span>
            )}
          </button>
        </Dropdown>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenCustomizer={() => setCustomizerOpen(true)}
      />
      <ThemeCustomizer open={customizerOpen} onClose={() => setCustomizerOpen(false)} />
    </Header>
  );
};

export default LayoutHeader;
