import { App, Button, Checkbox, Flex, Form, Input } from 'antd';
import { InfoCircleOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '@/layout/AuthLayout';
import { useAuth } from '@/context/useAuth';
import { DEMO_USERS, ROLE_LABELS } from '@/context/auth-context';

const SignIn = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, isPending } = useAuth();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const email = Form.useWatch('email', form);

  const handleOnSubmit = async (values) => {
    try {
      const user = await signIn(values);
      message.success(`Welcome back, ${user.name}`);
      // DashboardLayout puts the page the visitor originally wanted into
      // location.state, so a deep link survives the detour through sign in.
      navigate(location.state?.from || '/dashboard/home', { replace: true });
    } catch (error) {
      message.error(error.message || 'Sign in failed. Please try again.');
    }
  };

  // Picking a demo account fills the form rather than signing straight in,
  // so it is obvious which role you are about to see.
  const fillDemo = (user) => form.setFieldsValue({ email: user.email, password: 'demo' });

  return (
    <AuthLayout
      eyebrow={t('auth.welcomeBack')}
      title={t('auth.signInTitle')}
      subtitle={t('auth.signInSubtitle')}
    >
      <Form
        form={form}
        onFinish={handleOnSubmit}
        layout="vertical"
        requiredMark={false}
        initialValues={{ remember: true, email: 'admin@vitedash.dev' }}
      >
        <div className="auth-demo" style={{ marginBottom: 24 }}>
          <p className="auth-demo__label">
            <InfoCircleOutlined /> {t('auth.demoPick')}
          </p>
          <div className="auth-demo__options">
            {DEMO_USERS.slice(0, 2).map((user) => (
              <button
                key={user.id}
                type="button"
                className="auth-demo__option"
                aria-pressed={email === user.email}
                onClick={() => fillDemo(user)}
              >
                <strong>{ROLE_LABELS[user.role]}</strong>
                <span>{user.email}</span>
              </button>
            ))}
          </div>
        </div>

        <Form.Item
          label={t('auth.email')}
          name="email"
          rules={[
            { required: true, message: t('auth.emailRequired') },
            { type: 'email', message: t('auth.emailInvalid') },
          ]}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="you@example.com"
            size="large"
            autoComplete="email"
          />
        </Form.Item>

        <Form.Item
          label={t('auth.password')}
          name="password"
          rules={[{ required: true, message: t('auth.passwordRequired') }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder={t('auth.password')}
            size="large"
            autoComplete="current-password"
          />
        </Form.Item>

        <Flex justify="space-between" align="center" style={{ marginBottom: 24 }}>
          <Form.Item name="remember" valuePropName="checked" noStyle>
            <Checkbox>{t('auth.remember')}</Checkbox>
          </Form.Item>
          <RouterLink to="/forgot-password">{t('auth.forgot')}</RouterLink>
        </Flex>

        <Button type="primary" htmlType="submit" size="large" block loading={isPending}>
          {t('auth.signIn')}
        </Button>
      </Form>

      <p className="auth-switch">
        {t('auth.noAccount')} <RouterLink to="/signup">{t('auth.signUpNow')}</RouterLink>
      </p>
    </AuthLayout>
  );
};

export default SignIn;
