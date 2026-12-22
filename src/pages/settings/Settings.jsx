import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { App, Button, Card, Form, Input, Segmented, Select, Switch, Tabs } from 'antd';
import {
  BellOutlined,
  BgColorsOutlined,
  CheckCircleFilled,
  CheckOutlined,
  DeleteOutlined,
  DesktopOutlined,
  FileTextOutlined,
  LaptopOutlined,
  LockOutlined,
  LogoutOutlined,
  MailOutlined,
  MessageOutlined,
  MobileOutlined,
  MoonOutlined,
  RocketOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  SunOutlined,
  UndoOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import { useThemeMode } from '@/context/useThemeMode';
import { PRIMARY_PRESETS, RADIUS_PRESETS } from '@/context/theme-mode-context';
import { LANGUAGES } from '@/i18n';
import './settings.css';

const TABS = ['general', 'appearance', 'security', 'notifications'];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** One settings group: the title and description on the left, fields on the right. */
const Section = ({ id, title, description, icon, children }) => (
  <section className="settings-section" aria-labelledby={id}>
    <div className="settings-section__intro">
      <h2 id={id} className="settings-section__title">
        {icon}
        {title}
      </h2>
      {description && <p className="settings-section__desc">{description}</p>}
    </div>
    <div className="settings-section__fields">{children}</div>
  </section>
);

/** A label, a hint, and a switch on one row. */
const ToggleRow = ({ id, label, hint, icon, tone = 'blue', children }) => (
  <div className="settings-toggle">
    <div className="settings-toggle__text">
      {icon && (
        <span className={`settings-tile vd-tone--${tone}`} aria-hidden="true">
          {icon}
        </span>
      )}
      <div>
        <span id={`${id}-label`} className="settings-toggle__label">
          {label}
        </span>
        {hint && (
          <span id={`${id}-hint`} className="settings-toggle__hint">
            {hint}
          </span>
        )}
      </div>
    </div>
    {children}
  </div>
);

/**
 * Save bar at the foot of a form card. It knows whether the form differs from
 * what was last saved, so Save and Discard are only live when there is
 * something to save or discard.
 */
const SaveBar = ({ dirty, saving, onDiscard, savedLabel = 'All changes saved' }) => (
  <div className="settings-footer">
    <span className="settings-footer__status" aria-live="polite">
      {dirty ? (
        <>
          <span className="vd-dot" style={{ background: 'var(--vd-warning)' }} />
          You have unsaved changes
        </>
      ) : (
        <>
          <CheckCircleFilled />
          {savedLabel}
        </>
      )}
    </span>
    <div className="settings-footer__actions">
      <Button onClick={onDiscard} disabled={!dirty || saving}>
        Discard
      </Button>
      <Button type="primary" htmlType="submit" loading={saving} disabled={!dirty}>
        Save changes
      </Button>
    </div>
  </div>
);

/**
 * Local form state for a settings card: the last saved values, whether the
 * form has drifted from them, and a fake save that resolves after a beat.
 * Swap `wait` for a real request when there is an API behind it.
 */
const useSettingsForm = (initialValues, successMessage = 'Settings saved') => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [saved, setSaved] = useState(initialValues);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const onValuesChange = (_changed, all) => {
    setDirty(Object.keys(all).some((key) => all[key] !== saved[key]));
  };

  const discard = () => {
    form.setFieldsValue(saved);
    setDirty(false);
  };

  const onFinish = async (values) => {
    setSaving(true);
    await wait(500);
    setSaved((current) => ({ ...current, ...values }));
    setSaving(false);
    setDirty(false);
    message.success(successMessage);
  };

  return { form, saved, dirty, saving, onValuesChange, discard, onFinish };
};

/* ------------------------------------------------------------------------- */

const GeneralSettings = () => {
  const { modal, message } = App.useApp();
  const { language, setLanguage } = useThemeMode();
  const settings = useSettingsForm({
    workspace: 'ViteDash',
    slug: 'vitedash',
    timezone: 'utc',
    dateFormat: 'DD/MM/YYYY',
    weekStart: 'monday',
  });

  const confirmDelete = () =>
    modal.confirm({
      title: 'Delete this workspace?',
      content:
        'Every project, file, and member will be removed. This is a demo, so nothing is actually deleted.',
      okText: 'Delete workspace',
      okButtonProps: { danger: true },
      onOk: () => message.info('Demo only: the workspace was not deleted.'),
    });

  return (
    <div className="settings-stack">
      <Card className="settings-card" styles={{ body: { padding: 0 } }}>
        <Form
          form={settings.form}
          layout="vertical"
          initialValues={settings.saved}
          onValuesChange={settings.onValuesChange}
          onFinish={settings.onFinish}
          requiredMark={false}
        >
          <Section
            id="settings-workspace"
            title="Workspace"
            description="The name and address your team sees when they sign in."
          >
            <Form.Item
              label="Workspace name"
              name="workspace"
              rules={[{ required: true, whitespace: true, message: 'Give the workspace a name.' }]}
            >
              <Input placeholder="My Company" maxLength={48} />
            </Form.Item>
            <Form.Item
              label="Workspace URL"
              name="slug"
              extra="Lowercase letters, numbers, and hyphens only."
              rules={[
                { required: true, message: 'Choose a URL for the workspace.' },
                {
                  pattern: /^[a-z0-9-]+$/,
                  message: 'Use lowercase letters, numbers, and hyphens.',
                },
              ]}
            >
              <Input prefix={<span className="settings-prefix">vitedash.app/</span>} />
            </Form.Item>
          </Section>

          <Section
            id="settings-region"
            title="Language and region"
            description="How dates, times, and the interface are presented to you."
          >
            <Form.Item
              label="Language"
              htmlFor="settings-language"
              extra="Applies immediately and switches the text direction for Arabic."
            >
              <Select
                id="settings-language"
                value={language}
                onChange={setLanguage}
                options={LANGUAGES.map((item) => ({ value: item.code, label: item.label }))}
              />
            </Form.Item>
            <Form.Item label="Timezone" name="timezone">
              <Select
                showSearch={{ optionFilterProp: 'label' }}
                options={[
                  { value: 'utc', label: 'UTC' },
                  { value: 'pkt', label: 'Pakistan Standard Time' },
                  { value: 'cet', label: 'Central European Time' },
                  { value: 'est', label: 'Eastern Time' },
                  { value: 'pst', label: 'Pacific Time' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Date format" name="dateFormat">
              <Select
                options={[
                  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (22/12/2026)' },
                  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (12/22/2026)' },
                  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2026-12-22)' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Week starts on" name="weekStart">
              <Segmented
                options={[
                  { value: 'monday', label: 'Monday' },
                  { value: 'sunday', label: 'Sunday' },
                ]}
              />
            </Form.Item>
          </Section>

          <SaveBar dirty={settings.dirty} saving={settings.saving} onDiscard={settings.discard} />
        </Form>
      </Card>

      <Card className="settings-card settings-card--danger" styles={{ body: { padding: 0 } }}>
        <Section
          id="settings-danger"
          title="Delete workspace"
          description="Permanently remove this workspace and everything in it. This cannot be undone."
        >
          <Button danger icon={<DeleteOutlined />} onClick={confirmDelete}>
            Delete workspace
          </Button>
        </Section>
      </Card>
    </div>
  );
};

/* ------------------------------------------------------------------------- */

const ThemePreview = ({ variant }) => (
  <span
    className={`settings-theme__preview settings-theme__preview--${variant}`}
    aria-hidden="true"
  >
    <span className="settings-theme__rail">
      <span />
      <span />
      <span />
      <span />
    </span>
    <span className="settings-theme__panel">
      <span className="is-accent" />
      <span />
      <span style={{ width: '70%' }} />
      <span style={{ width: '55%' }} />
    </span>
  </span>
);

const AppearanceSettings = () => {
  const {
    mode,
    setMode,
    primaryColor,
    setPrimaryColor,
    borderRadius,
    setBorderRadius,
    compact,
    setCompact,
    resetTheme,
  } = useThemeMode();

  const activePreset = PRIMARY_PRESETS.find(
    (preset) => preset.color.toLowerCase() === primaryColor.toLowerCase()
  );

  return (
    <Card className="settings-card" styles={{ body: { padding: 0 } }}>
      <Section
        id="settings-theme"
        title="Interface theme"
        description="Pick light or dark. The whole app re-themes instantly through Ant Design's ConfigProvider."
      >
        <div className="settings-themes" role="radiogroup" aria-labelledby="settings-theme">
          {[
            { value: 'light', label: 'Light', icon: <SunOutlined /> },
            { value: 'dark', label: 'Dark', icon: <MoonOutlined /> },
          ].map((option) => {
            const active = mode === option.value;
            return (
              <label
                key={option.value}
                htmlFor={`settings-mode-${option.value}`}
                className={`settings-theme${active ? ' is-active' : ''}`}
              >
                <input
                  id={`settings-mode-${option.value}`}
                  type="radio"
                  name="settings-mode"
                  value={option.value}
                  checked={active}
                  onChange={() => setMode(option.value)}
                  className="vd-visually-hidden"
                />
                <ThemePreview variant={option.value} />
                <span className="settings-theme__label">
                  <span>
                    {option.icon}
                    {option.label}
                  </span>
                  {active && <CheckCircleFilled className="settings-theme__check" />}
                </span>
              </label>
            );
          })}
        </div>
      </Section>

      <Section
        id="settings-accent"
        title="Accent colour"
        description="Used for primary buttons, links, focus rings, and charts."
      >
        <div className="settings-swatches" role="group" aria-labelledby="settings-accent">
          {PRIMARY_PRESETS.map((preset) => {
            const selected = preset === activePreset;
            return (
              <button
                key={preset.key}
                type="button"
                className={`settings-swatch${selected ? ' is-active' : ''}`}
                style={{ background: preset.color, color: preset.color }}
                onClick={() => setPrimaryColor(preset.color)}
                aria-label={preset.name}
                aria-pressed={selected}
                title={preset.name}
              >
                {selected && <CheckOutlined style={{ color: '#fff' }} />}
              </button>
            );
          })}
        </div>
        <span className="settings-swatch-note">
          {activePreset ? activePreset.name : 'Custom'} ({primaryColor.toUpperCase()})
        </span>
      </Section>

      <Section
        id="settings-radius"
        title="Corner radius"
        description="Roundness of buttons, inputs, and cards across the app."
      >
        <Segmented
          value={borderRadius}
          onChange={setBorderRadius}
          aria-labelledby="settings-radius"
          options={RADIUS_PRESETS.map((radius) => ({ value: radius, label: `${radius}px` }))}
        />
      </Section>

      <Section
        id="settings-density"
        title="Density"
        description="Fit more on screen by tightening spacing everywhere."
      >
        <ToggleRow
          id="settings-compact"
          label="Compact mode"
          hint="Smaller controls and tighter padding in every component."
        >
          <Switch
            checked={compact}
            onChange={setCompact}
            aria-labelledby="settings-compact-label"
            aria-describedby="settings-compact-hint"
          />
        </ToggleRow>
      </Section>

      <div className="settings-footer">
        <span className="settings-footer__status">
          <CheckCircleFilled />
          Changes apply instantly and are kept in this browser.
        </span>
        <div className="settings-footer__actions">
          <Button icon={<UndoOutlined />} onClick={resetTheme}>
            Reset to defaults
          </Button>
        </div>
      </div>
    </Card>
  );
};

/* ------------------------------------------------------------------------- */

const SESSIONS = [
  {
    id: 's-1',
    device: 'Chrome on macOS',
    icon: <LaptopOutlined />,
    meta: 'Lahore, Pakistan · 203.0.113.24',
    current: true,
  },
  {
    id: 's-2',
    device: 'Safari on iPhone',
    icon: <MobileOutlined />,
    meta: 'Lahore, Pakistan · Active 2h ago',
  },
  {
    id: 's-3',
    device: 'Firefox on Windows',
    icon: <DesktopOutlined />,
    meta: 'Berlin, Germany · Active 3d ago',
  },
];

const SecuritySettings = () => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessions, setSessions] = useState(SESSIONS);

  const updatePassword = async () => {
    setSaving(true);
    await wait(600);
    setSaving(false);
    form.resetFields();
    message.success('Password updated');
  };

  const toggleTwoFactor = (checked) => {
    setTwoFactor(checked);
    message.success(
      checked ? 'Two factor authentication is on' : 'Two factor authentication is off'
    );
  };

  const others = sessions.filter((session) => !session.current);

  return (
    <div className="settings-stack">
      <Card className="settings-card" styles={{ body: { padding: 0 } }}>
        <Form form={form} layout="vertical" onFinish={updatePassword} requiredMark={false}>
          <Section
            id="settings-password"
            title="Password"
            description="Use at least 8 characters. A passphrase of a few unrelated words works well."
          >
            <Form.Item
              label="Current password"
              name="currentPassword"
              rules={[{ required: true, message: 'Enter your current password.' }]}
            >
              <Input.Password autoComplete="current-password" />
            </Form.Item>
            <Form.Item
              label="New password"
              name="newPassword"
              extra="At least 8 characters."
              rules={[
                { required: true, message: 'Choose a new password.' },
                { min: 8, message: 'Use at least 8 characters.' },
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              label="Confirm new password"
              name="confirmPassword"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: 'Type the new password again.' },
                ({ getFieldValue }) => ({
                  validator: (_rule, value) =>
                    !value || getFieldValue('newPassword') === value
                      ? Promise.resolve()
                      : Promise.reject(new Error('The two passwords do not match.')),
                }),
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
          </Section>
          <div className="settings-footer">
            <span className="settings-footer__status">Last changed 3 months ago</span>
            <div className="settings-footer__actions">
              <Button type="primary" htmlType="submit" icon={<LockOutlined />} loading={saving}>
                Update password
              </Button>
            </div>
          </div>
        </Form>
      </Card>

      <Card className="settings-card" styles={{ body: { padding: 0 } }}>
        <Section
          id="settings-2fa"
          title="Two factor authentication"
          description="Ask for a code from an authenticator app when someone signs in from a new device."
        >
          <ToggleRow
            id="settings-2fa-toggle"
            icon={<SafetyCertificateOutlined />}
            tone={twoFactor ? 'green' : 'gray'}
            label={
              <>
                Authenticator app{' '}
                <span className={`settings-pill vd-tone--${twoFactor ? 'green' : 'gray'}`}>
                  {twoFactor ? 'On' : 'Off'}
                </span>
              </>
            }
            hint="Works with 1Password, Google Authenticator, Authy, and others."
          >
            <Switch
              checked={twoFactor}
              onChange={toggleTwoFactor}
              aria-labelledby="settings-2fa-toggle-label"
              aria-describedby="settings-2fa-toggle-hint"
            />
          </ToggleRow>
        </Section>

        <Section
          id="settings-sessions"
          title="Active sessions"
          description="Devices that are signed in to your account right now. Sign out any you do not recognise."
        >
          <ul className="vd-plain-list">
            {sessions.map((session) => (
              <li key={session.id} className="settings-session">
                <span className="settings-tile vd-tone--gray" aria-hidden="true">
                  {session.icon}
                </span>
                <div className="settings-session__text">
                  <span className="settings-session__name">
                    {session.device}
                    {session.current && (
                      <span className="settings-pill vd-tone--green">This device</span>
                    )}
                  </span>
                  <span className="settings-session__meta">{session.meta}</span>
                </div>
                {!session.current && (
                  <Button
                    size="small"
                    onClick={() => {
                      setSessions((list) => list.filter((item) => item.id !== session.id));
                      message.success(`Signed out of ${session.device}`);
                    }}
                    aria-label={`Sign out of ${session.device}`}
                  >
                    Sign out
                  </Button>
                )}
              </li>
            ))}
          </ul>
          <Button
            icon={<LogoutOutlined />}
            disabled={others.length === 0}
            style={{ marginTop: 16 }}
            onClick={() => {
              setSessions((list) => list.filter((item) => item.current));
              message.success('Signed out of every other session');
            }}
          >
            Sign out of all other sessions
          </Button>
        </Section>
      </Card>
    </div>
  );
};

/* ------------------------------------------------------------------------- */

const EMAIL_PREFS = [
  {
    key: 'productUpdates',
    title: 'Product updates',
    description: 'News about product and feature updates.',
    icon: <RocketOutlined />,
    tone: 'blue',
  },
  {
    key: 'securityAlerts',
    title: 'Security alerts',
    description: 'Important notifications about your account security.',
    icon: <SafetyCertificateOutlined />,
    tone: 'red',
  },
  {
    key: 'weeklyDigest',
    title: 'Weekly digest',
    description: 'A summary of activity from the past week.',
    icon: <FileTextOutlined />,
    tone: 'cyan',
  },
];

const IN_APP_PREFS = [
  {
    key: 'mentions',
    title: 'Mentions',
    description: 'Someone mentions you in a comment or a chat.',
    icon: <MessageOutlined />,
    tone: 'blue',
  },
  {
    key: 'assignments',
    title: 'Assignments',
    description: 'A task or project is assigned to you.',
    icon: <CheckOutlined />,
    tone: 'green',
  },
  {
    key: 'newMembers',
    title: 'New members',
    description: 'Someone joins the workspace.',
    icon: <UserAddOutlined />,
    tone: 'violet',
  },
];

const PrefRows = ({ prefs }) =>
  prefs.map((pref) => (
    <ToggleRow
      key={pref.key}
      id={`settings-pref-${pref.key}`}
      label={pref.title}
      hint={pref.description}
      icon={pref.icon}
      tone={pref.tone}
    >
      <Form.Item name={pref.key} valuePropName="checked" noStyle>
        <Switch
          aria-labelledby={`settings-pref-${pref.key}-label`}
          aria-describedby={`settings-pref-${pref.key}-hint`}
        />
      </Form.Item>
    </ToggleRow>
  ));

const NotificationSettings = () => {
  const settings = useSettingsForm(
    {
      productUpdates: true,
      securityAlerts: true,
      weeklyDigest: true,
      mentions: true,
      assignments: true,
      newMembers: false,
      digestDay: 'monday',
    },
    'Notification preferences saved'
  );

  return (
    <Card className="settings-card" styles={{ body: { padding: 0 } }}>
      <Form
        form={settings.form}
        layout="vertical"
        initialValues={settings.saved}
        onValuesChange={settings.onValuesChange}
        onFinish={settings.onFinish}
      >
        <Section
          id="settings-email"
          icon={<MailOutlined style={{ color: 'var(--vd-text-3)' }} />}
          title="Email"
          description="Sent to the address on your profile. Security alerts are strongly recommended."
        >
          <PrefRows prefs={EMAIL_PREFS} />
          <Form.Item label="Send the digest on" name="digestDay" style={{ marginTop: 16 }}>
            <Segmented
              options={[
                { value: 'monday', label: 'Monday' },
                { value: 'friday', label: 'Friday' },
              ]}
            />
          </Form.Item>
        </Section>

        <Section
          id="settings-inapp"
          icon={<BellOutlined style={{ color: 'var(--vd-text-3)' }} />}
          title="In app"
          description="Shown under the bell in the header and on the Notifications page."
        >
          <PrefRows prefs={IN_APP_PREFS} />
        </Section>

        <SaveBar dirty={settings.dirty} saving={settings.saving} onDiscard={settings.discard} />
      </Form>
    </Card>
  );
};

/* ------------------------------------------------------------------------- */

const Settings = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('tab');
  const activeKey = TABS.includes(requested) ? requested : 'general';

  // The active tab lives in the URL, so a link such as ?tab=notifications
  // lands on the right tab.
  const changeTab = (key) =>
    setSearchParams(key === 'general' ? {} : { tab: key }, { replace: true });

  return (
    <div className="settings">
      <PageHeader
        title={t('nav.items.settings')}
        subtitle="Manage your workspace, appearance, and account preferences."
      />

      <Tabs
        className="settings-tabs"
        activeKey={activeKey}
        onChange={changeTab}
        items={[
          {
            key: 'general',
            label: 'General',
            icon: <SettingOutlined />,
            children: <GeneralSettings />,
          },
          {
            key: 'appearance',
            label: 'Appearance',
            icon: <BgColorsOutlined />,
            children: <AppearanceSettings />,
          },
          {
            key: 'security',
            label: 'Security',
            icon: <SafetyCertificateOutlined />,
            children: <SecuritySettings />,
          },
          {
            key: 'notifications',
            label: 'Notifications',
            icon: <BellOutlined />,
            children: <NotificationSettings />,
          },
        ]}
      />
    </div>
  );
};

export default Settings;
