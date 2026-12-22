import { useState } from 'react';
import { Input, Form, Button } from 'antd';
import { MailOutlined, ArrowLeftOutlined, MailFilled } from '@ant-design/icons';
import { Link as RouterLink } from 'react-router-dom';
import AuthLayout from '@/layout/AuthLayout';
import { requestPasswordReset } from '@/services/authService';

const ForgotPassword = () => {
  const [submittedEmail, setSubmittedEmail] = useState(null);
  const [sending, setSending] = useState(false);

  const handleOnSubmit = async (values) => {
    setSending(true);
    try {
      const result = await requestPasswordReset(values);
      setSubmittedEmail(result.sentTo);
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Forgot your password?"
      subtitle="Enter the email linked to your account and we will send you a reset link."
    >
      {submittedEmail ? (
        <div className="auth-sent" role="status">
          <div className="auth-sent__icon vd-tone--green" aria-hidden="true">
            <MailFilled />
          </div>
          <h2>Check your inbox</h2>
          <p>
            We sent a password reset link to <strong>{submittedEmail}</strong>. It expires in 30
            minutes.
          </p>
          <Button block size="large" onClick={() => setSubmittedEmail(null)}>
            Use a different email
          </Button>
        </div>
      ) : (
        <Form onFinish={handleOnSubmit} layout="vertical" requiredMark={false}>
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

          <Button type="primary" htmlType="submit" size="large" block loading={sending}>
            Send reset link
          </Button>
        </Form>
      )}

      <p className="auth-switch">
        <RouterLink to="/signin">
          <ArrowLeftOutlined /> Back to sign in
        </RouterLink>
      </p>
    </AuthLayout>
  );
};

export default ForgotPassword;
