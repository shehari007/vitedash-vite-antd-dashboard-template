import { App, Input, Form, Button, Checkbox } from 'antd';
import { UserOutlined, MailOutlined, LockOutlined } from '@ant-design/icons';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import AuthLayout from '@/layout/AuthLayout';
import { useAuth } from '@/context/useAuth';

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_TONES = ['gray', 'red', 'amber', 'blue', 'green'];

/** 0 to 4: length first, then one point each for case mix, digits, and symbols. */
const passwordStrength = (value = '') => {
  if (value.length < 8) return 0;
  let score = 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return score;
};

const SignUp = () => {
  const navigate = useNavigate();
  const { signUp, isPending } = useAuth();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const password = Form.useWatch('password', form) || '';
  const strength = passwordStrength(password);

  const handleOnSubmit = async (values) => {
    try {
      const user = await signUp(values);
      message.success(`Welcome, ${user.name}`);
      navigate('/dashboard/home', { replace: true });
    } catch (error) {
      message.error(error.message || 'Sign up failed. Please try again.');
    }
  };

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your account"
      subtitle="Set up your workspace in less than a minute."
    >
      <Form form={form} onFinish={handleOnSubmit} layout="vertical" requiredMark={false}>
        <Form.Item
          label="Full name"
          name="name"
          rules={[{ required: true, message: 'Please enter your name.' }]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Jane Doe"
            size="large"
            autoComplete="name"
          />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Please enter your email.' },
            { type: 'email', message: 'Please enter a valid email address.' },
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
          label="Password"
          name="password"
          rules={[
            { required: true, message: 'Please create a password.' },
            { min: 8, message: 'Password must be at least 8 characters' },
          ]}
          hasFeedback
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Create a password"
            size="large"
            autoComplete="new-password"
          />
        </Form.Item>

        {password && (
          <div className="auth-strength" aria-live="polite">
            <div className="auth-strength__bars" aria-hidden="true">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={step <= strength ? `vd-tone--${STRENGTH_TONES[strength]}` : ''}
                />
              ))}
            </div>
            <span className="auth-strength__label">
              Password strength: <strong>{STRENGTH_LABELS[strength]}</strong>
            </span>
          </div>
        )}

        <Form.Item
          label="Confirm password"
          name="confirmPassword"
          dependencies={['password']}
          hasFeedback
          rules={[
            { required: true, message: 'Please confirm your password.' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Passwords do not match'));
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Re-enter your password"
            size="large"
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item
          name="terms"
          valuePropName="checked"
          rules={[
            {
              validator: (_, value) =>
                value ? Promise.resolve() : Promise.reject(new Error('Please accept the terms')),
            },
          ]}
        >
          <Checkbox>
            I agree to the <RouterLink to="#">Terms of Service</RouterLink> and{' '}
            <RouterLink to="#">Privacy Policy</RouterLink>
          </Checkbox>
        </Form.Item>

        <Button type="primary" htmlType="submit" size="large" block loading={isPending}>
          Create account
        </Button>
      </Form>

      <p className="auth-switch">
        Already have an account? <RouterLink to="/signin">Sign in</RouterLink>
      </p>
    </AuthLayout>
  );
};

export default SignUp;
