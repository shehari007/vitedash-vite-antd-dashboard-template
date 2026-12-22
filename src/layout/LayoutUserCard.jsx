import { useNavigate } from 'react-router-dom';
import { Dropdown, Tooltip } from 'antd';
import {
  EllipsisOutlined,
  HomeOutlined,
  LockOutlined,
  LogoutOutlined,
  SettingOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import UserAvatar from '@/components/UserAvatar';
import { useAuth } from '@/context/useAuth';
import { ROLE_LABELS } from '@/context/auth-context';

/* Fixed height in both states, matching the brand block, so the rail has
 * symmetric caps and nothing snaps mid collapse. The whole row is one button
 * that opens the account menu, so every account action, sign out included, is
 * reachable whether the rail is expanded or collapsed.
 *
 * antd's Space is deliberately not used here. It wraps every child in a
 * .ant-space-item div that keeps min-width:auto, which is why a long name
 * never ellipsised and pushed the trailing icon out of the rail. */
const LayoutUserCard = ({ collapsed }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, signOut, lock } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/signin');
  };

  const menuItems = [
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

  const role = ROLE_LABELS[user?.role] || user?.jobTitle;

  const trigger = (
    <button type="button" className="app-sider__identity" aria-label={t('header.accountMenu')}>
      <UserAvatar name={user?.name || 'User'} size={32} status="online" />
      {!collapsed && (
        <>
          <span className="app-sider__identity-text">
            <span className="app-sider__identity-name">{user?.name}</span>
            <span className="app-sider__identity-role">{user?.email || role}</span>
          </span>
          <EllipsisOutlined className="app-sider__identity-more" aria-hidden="true" />
        </>
      )}
    </button>
  );

  return (
    <div className="app-sider__footer">
      <Dropdown
        placement={collapsed ? 'topLeft' : 'top'}
        trigger={['click']}
        menu={{ items: menuItems }}
      >
        {collapsed ? (
          <Tooltip title={user?.name} placement="right">
            {trigger}
          </Tooltip>
        ) : (
          trigger
        )}
      </Dropdown>
    </div>
  );
};

export default LayoutUserCard;
