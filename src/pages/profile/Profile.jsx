import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  App,
  Avatar,
  Button,
  Card,
  Col,
  Flex,
  Form,
  Input,
  Progress,
  Row,
  Segmented,
  Tabs,
  Tag,
  Timeline,
  Tooltip,
  Typography,
  Upload,
  theme,
} from 'antd';
import {
  CalendarOutlined,
  CameraOutlined,
  CheckCircleFilled,
  CheckOutlined,
  EditOutlined,
  EnvironmentOutlined,
  FireOutlined,
  GithubOutlined,
  GlobalOutlined,
  LinkedinOutlined,
  MailOutlined,
  MessageOutlined,
  PhoneOutlined,
  RocketOutlined,
  ShareAltOutlined,
  TeamOutlined,
  TrophyOutlined,
  UserAddOutlined,
  XOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import UserAvatar from '@/components/UserAvatar';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/context/useAuth';
import { ROLE_LABELS } from '@/context/auth-context';
import { hexToRgba } from '@/context/theme-mode-context';
import {
  PROFILE_ACTIVITY,
  PROFILE_BADGES,
  PROFILE_CONNECTIONS,
  PROFILE_DETAILS,
  PROFILE_PROJECTS,
  PROFILE_SKILLS,
  PROFILE_TAGS,
  contributionWeeks,
} from '@/data/profile';
import { relativeTime } from '@/utils/format';
import './profile.css';

const { Title, Text, Paragraph } = Typography;

const PROJECT_STATUS = {
  active: { color: 'processing', label: 'Active' },
  on_hold: { color: 'warning', label: 'On hold' },
  completed: { color: 'success', label: 'Completed' },
};

const BADGE_ICONS = {
  streak: <FireOutlined />,
  shipper: <RocketOutlined />,
  mentor: <TrophyOutlined />,
};

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/** Six months of activity as a calendar heatmap, drawn with plain CSS grid. */
const ContributionHeatmap = () => {
  const { token } = theme.useToken();
  const weeks = useMemo(() => contributionWeeks(), []);
  const total = weeks.flat().reduce((sum, value) => sum + value, 0);
  const max = Math.max(...weeks.flat());
  const levelOf = (value) => (value === 0 ? 0 : Math.min(4, Math.ceil((value / max) * 4)));
  const shades = [
    token.colorFillSecondary,
    hexToRgba(token.colorPrimary, 0.3),
    hexToRgba(token.colorPrimary, 0.55),
    hexToRgba(token.colorPrimary, 0.8),
    token.colorPrimary,
  ];
  const start = dayjs().subtract(weeks.length, 'week').startOf('week');

  return (
    <Card
      title="Contributions"
      extra={<Text type="secondary">{total.toLocaleString()} in the last 6 months</Text>}
    >
      <div className="heatmap-scroll">
        <div
          className="heatmap"
          role="img"
          aria-label={`${total} contributions in the last 26 weeks`}
          dir="ltr"
        >
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="heatmap__week">
              {week.map((value, dayIndex) => (
                <span
                  key={dayIndex}
                  className="heatmap__cell"
                  style={{ background: shades[levelOf(value)] }}
                  title={`${value} contributions on ${start.add(weekIndex, 'week').add(dayIndex, 'day').format('MMM D')}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <Flex justify="flex-end" align="center" gap={4} style={{ marginTop: 10 }}>
        <Text type="secondary" style={{ fontSize: 12, marginInlineEnd: 4 }}>
          Less
        </Text>
        {shades.map((shade) => (
          <span key={shade} className="heatmap__cell" style={{ background: shade }} />
        ))}
        <Text type="secondary" style={{ fontSize: 12, marginInlineStart: 4 }}>
          More
        </Text>
      </Flex>
    </Card>
  );
};

const ProjectsTab = () => {
  const [status, setStatus] = useState('all');
  const projects = PROFILE_PROJECTS.filter(
    (project) => status === 'all' || project.status === status
  );

  return (
    <>
      <Segmented
        value={status}
        onChange={setStatus}
        style={{ marginBottom: 16 }}
        options={[
          { value: 'all', label: `All (${PROFILE_PROJECTS.length})` },
          { value: 'active', label: 'Active' },
          { value: 'on_hold', label: 'On hold' },
          { value: 'completed', label: 'Completed' },
        ]}
      />
      {projects.length === 0 ? (
        <Card>
          <EmptyState title="No projects" description="Nothing in this state right now." />
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {projects.map((project) => {
            const config = PROJECT_STATUS[project.status];
            const due =
              project.dueInDays < 0
                ? `Finished ${dayjs().add(project.dueInDays, 'day').format('MMM D')}`
                : `Due in ${project.dueInDays} day${project.dueInDays === 1 ? '' : 's'}`;
            return (
              <Col xs={24} md={12} key={project.id}>
                <Card style={{ height: '100%' }}>
                  <Flex justify="space-between" align="flex-start" gap={8}>
                    <Text strong style={{ fontSize: 15 }}>
                      {project.name}
                    </Text>
                    <Tag color={config.color} style={{ marginInlineEnd: 0 }}>
                      {config.label}
                    </Tag>
                  </Flex>
                  <Paragraph type="secondary" style={{ margin: '8px 0 12px', minHeight: 44 }}>
                    {project.description}
                  </Paragraph>
                  <Progress
                    percent={project.progress}
                    size="small"
                    status={project.status === 'completed' ? 'success' : 'normal'}
                  />
                  <Flex justify="space-between" align="center" style={{ marginTop: 12 }}>
                    <Avatar.Group max={{ count: 3 }}>
                      {project.members.map((name) => (
                        <Tooltip key={name} title={name}>
                          <span>
                            <UserAvatar name={name} size={28} />
                          </span>
                        </Tooltip>
                      ))}
                    </Avatar.Group>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      <CalendarOutlined /> {due}
                    </Text>
                  </Flex>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </>
  );
};

const ConnectionsTab = ({ connections, onToggle }) => (
  <Row gutter={[16, 16]}>
    {connections.map((person) => (
      <Col xs={24} sm={12} xl={8} key={person.name}>
        <Card style={{ height: '100%', textAlign: 'center' }}>
          <UserAvatar name={person.name} size={64} />
          <Title level={5} style={{ margin: '12px 0 2px' }}>
            {person.name}
          </Title>
          <Text type="secondary">{person.role}</Text>
          <Text type="secondary" style={{ display: 'block', fontSize: 12, margin: '4px 0 16px' }}>
            {person.mutual} mutual connections
          </Text>
          <Flex gap={8} justify="center">
            <Button
              type={person.following ? 'default' : 'primary'}
              icon={person.following ? <CheckOutlined /> : <UserAddOutlined />}
              onClick={() => onToggle(person.name)}
              aria-pressed={person.following}
            >
              {person.following ? 'Following' : 'Follow'}
            </Button>
            <Link to="/dashboard/chat">
              <Button icon={<MessageOutlined />} aria-label={`Message ${person.name}`} />
            </Link>
          </Flex>
        </Card>
      </Col>
    ))}
  </Row>
);

const EditTab = ({ profile, onSave }) => {
  const [form] = Form.useForm();

  return (
    <Card>
      <Form
        form={form}
        layout="vertical"
        initialValues={profile}
        onFinish={onSave}
        requiredMark="optional"
      >
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              label="Full name"
              name="name"
              rules={[{ required: true, whitespace: true, message: 'Your name is required.' }]}
            >
              <Input autoComplete="name" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Job title" name="jobTitle">
              <Input autoComplete="organization-title" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Email is required.' },
                { type: 'email', message: 'Enter a valid email address.' },
              ]}
            >
              <Input prefix={<MailOutlined />} autoComplete="email" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Phone" name="phone">
              <Input prefix={<PhoneOutlined />} autoComplete="tel" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Location" name="location">
              <Input prefix={<EnvironmentOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label="Website"
              name="website"
              rules={[{ type: 'url', message: 'Enter a full URL, starting with https://' }]}
            >
              <Input prefix={<GlobalOutlined />} autoComplete="url" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label="Bio" name="bio">
              <Input.TextArea rows={4} showCount maxLength={280} />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item label="GitHub username" name="github">
              <Input prefix={<GithubOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item label="LinkedIn username" name="linkedin">
              <Input prefix={<LinkedinOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item label="X handle" name="x">
              <Input prefix={<XOutlined />} />
            </Form.Item>
          </Col>
        </Row>
        <Flex gap={8}>
          <Button type="primary" htmlType="submit">
            Save changes
          </Button>
          <Button onClick={() => form.resetFields()}>Reset</Button>
        </Flex>
      </Form>
    </Card>
  );
};

/**
 * The signed in user's profile. Edits, the avatar upload, and follows are all
 * held in local state, so the page is fully interactive and forgets on reload,
 * which is the right default until there is an API to save to.
 */
const Profile = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { user } = useAuth();
  const { token } = theme.useToken();

  const [profile, setProfile] = useState(() => ({
    ...PROFILE_DETAILS,
    name: user?.name || 'Demo User',
    email: user?.email || 'demo@vitedash.dev',
    jobTitle: user?.jobTitle || 'Team member',
  }));
  const [avatar, setAvatar] = useState(null);
  const [connections, setConnections] = useState(PROFILE_CONNECTIONS);
  const [tab, setTab] = useState('overview');

  const following = connections.filter((person) => person.following).length;
  const joined = dayjs().subtract(profile.joinedMonthsAgo, 'month').format('MMMM YYYY');

  const checklist = [
    { key: 'photo', label: 'Add a profile photo', done: Boolean(avatar) },
    { key: 'bio', label: 'Write a short bio', done: Boolean(profile.bio?.trim()) },
    { key: 'phone', label: 'Add a phone number', done: Boolean(profile.phone?.trim()) },
    {
      key: 'social',
      label: 'Link a social account',
      done: Boolean(profile.github || profile.linkedin || profile.x),
    },
    { key: 'website', label: 'Add your website', done: Boolean(profile.website?.trim()) },
  ];
  const completion = Math.round(
    (checklist.filter((item) => item.done).length / checklist.length) * 100
  );

  const pickAvatar = (file) => {
    if (!file.type.startsWith('image/')) {
      message.error('Choose an image file, such as a PNG or JPG.');
    } else if (file.size > MAX_AVATAR_BYTES) {
      message.error('Images up to 2 MB, please.');
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatar(reader.result);
        message.success('Profile photo updated');
      };
      reader.readAsDataURL(file);
    }
    return false;
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message.success('Profile link copied');
    } catch {
      message.error('Clipboard access was blocked by the browser');
    }
  };

  const socials = [
    profile.github && {
      key: 'github',
      icon: <GithubOutlined />,
      href: `https://github.com/${profile.github}`,
      label: 'GitHub',
    },
    profile.linkedin && {
      key: 'linkedin',
      icon: <LinkedinOutlined />,
      href: `https://www.linkedin.com/in/${profile.linkedin}`,
      label: 'LinkedIn',
    },
    profile.x && { key: 'x', icon: <XOutlined />, href: `https://x.com/${profile.x}`, label: 'X' },
  ].filter(Boolean);

  const stats = [
    { label: 'Projects', value: PROFILE_PROJECTS.length },
    { label: 'Tasks done', value: 128 },
    { label: 'Followers', value: 342 },
    { label: 'Following', value: following },
  ];

  return (
    <>
      <PageHeader title={t('page.profile.title')} subtitle={t('page.profile.subtitle')} />

      <Card style={{ marginBottom: 16, overflow: 'hidden' }} styles={{ body: { padding: 0 } }}>
        <div
          className="profile-cover"
          style={{
            background: `radial-gradient(120% 140% at 0% 0%, ${hexToRgba(token.colorPrimary, 0.95)} 0%, #101b34 70%)`,
          }}
        />
        <div className="profile-hero">
          <div className="profile-hero__avatar">
            <UserAvatar
              name={profile.name}
              src={avatar}
              size={112}
              style={{ border: `4px solid ${token.colorBgContainer}` }}
            />
            <Upload accept="image/*" showUploadList={false} beforeUpload={pickAvatar}>
              <Tooltip title="Change photo">
                <Button
                  shape="circle"
                  size="small"
                  icon={<CameraOutlined />}
                  className="profile-hero__camera"
                  aria-label="Change profile photo"
                />
              </Tooltip>
            </Upload>
          </div>

          <div className="profile-hero__text">
            <Flex align="center" gap={8} wrap>
              <Title level={3} style={{ margin: 0 }}>
                {profile.name}
              </Title>
              <Tooltip title="Verified account">
                <CheckCircleFilled style={{ color: token.colorPrimary, fontSize: 18 }} />
              </Tooltip>
            </Flex>
            <Text type="secondary">{profile.jobTitle}</Text>
            <Flex gap={16} wrap style={{ marginTop: 8 }}>
              <Text type="secondary">
                <EnvironmentOutlined /> {profile.location}
              </Text>
              <Text type="secondary">
                <CalendarOutlined /> Joined {joined}
              </Text>
              <Tag color="blue" style={{ marginInlineEnd: 0 }}>
                {ROLE_LABELS[user?.role] || 'Member'}
              </Tag>
            </Flex>
          </div>

          <Flex gap={8} wrap className="profile-hero__actions">
            <Button icon={<ShareAltOutlined />} onClick={share}>
              Share
            </Button>
            <Link to="/dashboard/chat">
              <Button icon={<MessageOutlined />}>Message</Button>
            </Link>
            <Button type="primary" icon={<EditOutlined />} onClick={() => setTab('edit')}>
              Edit profile
            </Button>
          </Flex>
        </div>

        <div className="profile-stats">
          {stats.map((stat) => (
            <div key={stat.label} className="profile-stats__item">
              <Text strong style={{ fontSize: 20 }}>
                {stat.value}
              </Text>
              <Text type="secondary" style={{ fontSize: 13 }}>
                {stat.label}
              </Text>
            </div>
          ))}
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Flex vertical gap={16}>
            <Card title="Profile strength">
              <Flex align="center" gap={16} style={{ marginBottom: 12 }}>
                <Progress type="circle" percent={completion} size={64} />
                <Text type="secondary">
                  {completion === 100
                    ? 'Your profile is complete. Nice work.'
                    : 'Complete your profile so teammates can find and reach you.'}
                </Text>
              </Flex>
              <ul className="vd-plain-list">
                {checklist.map((item) => (
                  <li key={item.key} className="profile-check">
                    {item.done ? (
                      <CheckCircleFilled style={{ color: token.colorSuccess }} />
                    ) : (
                      <span className="profile-check__todo" aria-hidden="true" />
                    )}
                    <Text delete={item.done} type={item.done ? 'secondary' : undefined}>
                      {item.label}
                    </Text>
                    {!item.done && <span className="vd-visually-hidden">, not done yet</span>}
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="About">
              <Paragraph type="secondary">{profile.bio}</Paragraph>
              <ul className="vd-plain-list profile-facts">
                <li>
                  <MailOutlined />
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </li>
                {profile.phone && (
                  <li>
                    <PhoneOutlined />
                    <span>{profile.phone}</span>
                  </li>
                )}
                {profile.website && (
                  <li>
                    <GlobalOutlined />
                    <a href={profile.website} target="_blank" rel="noreferrer">
                      {profile.website.replace(/^https?:\/\//, '')}
                    </a>
                  </li>
                )}
                <li>
                  <TeamOutlined />
                  <span>{connections.length} connections</span>
                </li>
              </ul>
              {socials.length > 0 && (
                <Flex gap={8} style={{ marginTop: 12 }}>
                  {socials.map((social) => (
                    <Button
                      key={social.key}
                      icon={social.icon}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                    />
                  ))}
                </Flex>
              )}
            </Card>

            <Card title="Skills">
              <Flex vertical gap={10}>
                {PROFILE_SKILLS.map((skill) => (
                  <div key={skill.name}>
                    <Flex justify="space-between">
                      <Text>{skill.name}</Text>
                      <Text type="secondary">{skill.level}%</Text>
                    </Flex>
                    <Progress percent={skill.level} showInfo={false} size="small" />
                  </div>
                ))}
              </Flex>
              <Flex gap={6} wrap style={{ marginTop: 16 }}>
                {PROFILE_TAGS.map((tag) => (
                  <Tag key={tag} variant="filled">
                    {tag}
                  </Tag>
                ))}
              </Flex>
            </Card>

            <Card title="Badges">
              <Flex vertical gap={12}>
                {PROFILE_BADGES.map((badge) => (
                  <Flex key={badge.key} align="center" gap={12}>
                    <span
                      className="profile-badge"
                      style={{
                        background: hexToRgba(token.colorWarning, 0.16),
                        color: token.colorWarning,
                      }}
                    >
                      {BADGE_ICONS[badge.key]}
                    </span>
                    <div>
                      <Text strong style={{ display: 'block' }}>
                        {badge.title}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {badge.description}
                      </Text>
                    </div>
                  </Flex>
                ))}
              </Flex>
            </Card>
          </Flex>
        </Col>

        <Col xs={24} lg={16}>
          <Tabs
            activeKey={tab}
            onChange={setTab}
            items={[
              {
                key: 'overview',
                label: 'Overview',
                children: (
                  <Flex vertical gap={16}>
                    <ContributionHeatmap />
                    <Card title="Recent activity">
                      <Timeline
                        items={PROFILE_ACTIVITY.map((item) => ({
                          key: item.id,
                          color: item.color,
                          content: (
                            <>
                              <Text>{item.text}</Text>
                              <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                                {relativeTime(item.minutesAgo)}
                              </Text>
                            </>
                          ),
                        }))}
                      />
                    </Card>
                  </Flex>
                ),
              },
              { key: 'projects', label: 'Projects', children: <ProjectsTab /> },
              {
                key: 'connections',
                label: `Connections (${connections.length})`,
                children: (
                  <ConnectionsTab
                    connections={connections}
                    onToggle={(name) =>
                      setConnections((list) =>
                        list.map((person) =>
                          person.name === name
                            ? { ...person, following: !person.following }
                            : person
                        )
                      )
                    }
                  />
                ),
              },
              {
                key: 'edit',
                label: 'Edit profile',
                children: (
                  <EditTab
                    profile={profile}
                    onSave={(values) => {
                      setProfile((current) => ({ ...current, ...values }));
                      message.success('Profile saved');
                      setTab('overview');
                    }}
                  />
                ),
              },
            ]}
          />
        </Col>
      </Row>
    </>
  );
};

export default Profile;
