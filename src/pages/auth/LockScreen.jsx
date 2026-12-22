import { App, Button, Form, Input } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '@/layout/AuthLayout';
import UserAvatar from '@/components/UserAvatar';
import { useAuth } from '@/context/useAuth';

/**
 * Locking keeps the session but blocks the app, which is what you want when
 * someone steps away from a shared machine. DashboardLayout redirects here
 * while `locked` is set, so there is no route left to poke at.
 */
const LockScreen = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, unlock, signOut } = useAuth();
  const { message } = App.useApp();

  const handleUnlock = () => {
    // A real implementation re-checks the password against your backend before
    // clearing the lock.
    unlock();
    message.success('Welcome back');
    navigate('/dashboard/home', { replace: true });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/signin', { replace: true });
  };

  return (
    <AuthLayout
      eyebrow={t('auth.signedInAs')}
      title={t('auth.lockTitle')}
      subtitle={t('auth.lockSubtitle')}
    >
      <div className="auth-identity">
        <UserAvatar name={user?.name || 'Guest User'} size={48} status="away" />
        <div style={{ minWidth: 0 }}>
          <strong>{user?.name || 'Guest User'}</strong>
          <span>{user?.email}</span>
        </div>
      </div>

      <Form onFinish={handleUnlock} layout="vertical" requiredMark={false}>
        <Form.Item
          label={t('auth.password')}
          name="password"
          rules={[{ required: true, message: t('auth.passwordRequired') }]}
        >
          <Input.Password
            /* The only field on a screen whose entire purpose is typing this
               password, so focusing it is the helpful behaviour rather than
               the disorienting one the rule guards against. */
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            prefix={<LockOutlined />}
            placeholder={t('auth.password')}
            size="large"
            autoComplete="current-password"
          />
        </Form.Item>

        <Button type="primary" htmlType="submit" size="large" block>
          {t('auth.unlock')}
        </Button>
      </Form>

      <p className="auth-switch">
        <RouterLink to="/signin" onClick={handleSignOut}>
          {t('auth.notYou')}
        </RouterLink>
      </p>
    </AuthLayout>
  );
};

export default LockScreen;
