import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  App,
  Avatar,
  Button,
  Card,
  Col,
  Form,
  Grid,
  Input,
  Progress,
  Row,
  Segmented,
  Tabs,
  Timeline,
  Tooltip,
  Typography,
  Upload,
} from 'antd';
import {
  AppstoreOutlined,
  ArrowRightOutlined,
  CalendarOutlined,
  CameraOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  CheckOutlined,
  CheckSquareOutlined,
  DeleteOutlined,
  EditOutlined,
  EnvironmentOutlined,
  FireOutlined,
  GithubOutlined,
  GlobalOutlined,
  IdcardOutlined,
  LinkedinOutlined,
  LinkOutlined,
  MailOutlined,
  MessageOutlined,
  PauseCircleOutlined,
  PhoneOutlined,
  ProjectOutlined,
  ReadOutlined,
  RocketOutlined,
  SearchOutlined,
  ShareAltOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  TrophyOutlined,
  UploadOutlined,
  UserAddOutlined,
  UserOutlined,
  XOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import UserAvatar from '@/components/UserAvatar';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/context/useAuth';
import { ROLE_LABELS } from '@/context/auth-context';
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

const { Paragraph } = Typography;

const TAB_KEYS = ['overview', 'projects', 'connections', 'edit'];

/* Tone and icon per project status. Tones are vd-tone classes, so light and
 * dark mode each pick a readable tint. */
const PROJECT_STATUS = {
  active: { tone: 'blue', label: 'Active', icon: <ThunderboltOutlined /> },
  on_hold: { tone: 'amber', label: 'On hold', icon: <PauseCircleOutlined /> },
  completed: { tone: 'green', label: 'Completed', icon: <CheckCircleOutlined /> },
};

const BADGE_META = {
  streak: { icon: <FireOutlined />, tone: 'amber' },
  shipper: { icon: <RocketOutlined />, tone: 'blue' },
  mentor: { icon: <TrophyOutlined />, tone: 'violet' },
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/**
 * Six months of activity as a calendar heatmap, drawn with CSS grid. Columns
 * are weeks and stretch to the card width; the five shades are mixed from the
 * primary colour and the card background in profile.css, so they read in
 * light and dark mode and follow the theme customizer.
 */
const ContributionHeatmap = () => {
  const weeks = useMemo(() => contributionWeeks(), []);

  const summary = useMemo(() => {
    const start = dayjs().subtract(weeks.length, 'week').startOf('week');
    const days = weeks.flat();
    const total = days.reduce((sum, value) => sum + value, 0);
    const max = Math.max(...days);

    let streak = 0;
    let longest = 0;
    days.forEach((value) => {
      streak = value > 0 ? streak + 1 : 0;
      longest = Math.max(longest, streak);
    });

    const byWeekday = WEEKDAYS.map((_, day) => weeks.reduce((sum, week) => sum + week[day], 0));
    const busiest = WEEKDAYS[byWeekday.indexOf(Math.max(...byWeekday))];

    // A month label sits over the first week that starts in that month. The
    // first label is dropped when the next one would collide with it.
    const months = [];
    weeks.forEach((_, index) => {
      const weekStart = start.add(index, 'week');
      if (index === 0 || weekStart.month() !== start.add(index - 1, 'week').month()) {
        months.push({ col: index, label: weekStart.format('MMM') });
      }
    });
    if (months.length > 1 && months[1].col - months[0].col < 3) months.shift();

    return { start, total, max, longest, busiest, months };
  }, [weeks]);

  const levelOf = (value) => (value === 0 ? 0 : Math.min(4, Math.ceil((value / summary.max) * 4)));

  return (
    <Card
      title="Contributions"
      extra={
        <span className="profile-muted vd-num">
          {summary.total.toLocaleString()} in the last 6 months
        </span>
      }
    >
      <div className="profile-heat" dir="ltr" style={{ '--weeks': weeks.length }}>
        <div className="profile-heat__months" aria-hidden="true">
          {summary.months.map((month) => (
            <span key={month.col} style={{ gridColumn: month.col + 1 }}>
              {month.label}
            </span>
          ))}
        </div>
        <div className="profile-heat__days" aria-hidden="true">
          {DAY_LABELS.map((label, index) => (
            <span key={index}>{label}</span>
          ))}
        </div>
        <div
          className="profile-heat__grid"
          role="img"
          aria-label={`${summary.total} contributions in the last ${weeks.length} weeks`}
        >
          {weeks.map((week, weekIndex) =>
            week.map((value, dayIndex) => (
              <span
                key={`${weekIndex}-${dayIndex}`}
                className="profile-heat__cell"
                data-level={levelOf(value)}
                title={`${value} contributions on ${summary.start
                  .add(weekIndex, 'week')
                  .add(dayIndex, 'day')
                  .format('ddd, MMM D')}`}
              />
            ))
          )}
        </div>
      </div>

      <div className="profile-heat__foot">
        <dl className="profile-heat__facts">
          <div>
            <dt>Longest streak</dt>
            <dd className="vd-num">{summary.longest} days</dd>
          </div>
          <div>
            <dt>Best day</dt>
            <dd className="vd-num">{summary.max} contributions</dd>
          </div>
          <div>
            <dt>Most active</dt>
            <dd>{summary.busiest}</dd>
          </div>
        </dl>
        <div className="profile-heat__legend" aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="profile-heat__cell" data-level={level} />
          ))}
          <span>More</span>
        </div>
      </div>
    </Card>
  );
};

const ProjectsTab = () => {
  const [status, setStatus] = useState('all');
  const projects = PROFILE_PROJECTS.filter(
    (project) => status === 'all' || project.status === status
  );
  const countOf = (key) => PROFILE_PROJECTS.filter((project) => project.status === key).length;

  return (
    <>
      <div className="profile-toolbar">
        <div className="profile-toolbar__scroll">
          <Segmented
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: `All ${PROFILE_PROJECTS.length}` },
              ...Object.entries(PROJECT_STATUS).map(([value, config]) => ({
                value,
                label: `${config.label} ${countOf(value)}`,
              })),
            ]}
          />
        </div>
      </div>

      {projects.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ProjectOutlined />}
            title="No projects"
            description="Nothing in this state right now."
          />
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {projects.map((project) => {
            const config = PROJECT_STATUS[project.status];
            const done = project.dueInDays < 0;
            const due = done
              ? `Finished ${dayjs().add(project.dueInDays, 'day').format('MMM D')}`
              : `Due in ${project.dueInDays} day${project.dueInDays === 1 ? '' : 's'}`;
            return (
              <Col xs={24} md={12} key={project.id}>
                <Card className="profile-project">
                  <div className="profile-project__head">
                    <span className={`profile-tile vd-tone--${config.tone}`} aria-hidden="true">
                      <ProjectOutlined />
                    </span>
                    <div className="profile-project__titles">
                      <h3 className="profile-project__name">{project.name}</h3>
                      <span className="profile-project__due">
                        <CalendarOutlined /> {due}
                      </span>
                    </div>
                    <span className={`profile-pill vd-tone--${config.tone}`}>
                      {config.icon}
                      {config.label}
                    </span>
                  </div>

                  <p className="profile-project__desc">{project.description}</p>

                  <div className="profile-project__progress">
                    <div className="profile-project__progress-row">
                      <span>Progress</span>
                      <span className="vd-num">{project.progress}%</span>
                    </div>
                    <Progress
                      percent={project.progress}
                      size="small"
                      showInfo={false}
                      status={project.status === 'completed' ? 'success' : 'normal'}
                      aria-label={`${project.name} progress`}
                    />
                  </div>

                  <div className="profile-project__foot">
                    <Avatar.Group max={{ count: 3 }}>
                      {project.members.map((name) => (
                        <Tooltip key={name} title={name}>
                          <span>
                            <UserAvatar name={name} size={28} />
                          </span>
                        </Tooltip>
                      ))}
                    </Avatar.Group>
                    <span className="profile-muted">
                      {project.members.length} member{project.members.length === 1 ? '' : 's'}
                    </span>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </>
  );
};

const ConnectionsTab = ({ connections, onToggle }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const visible = connections.filter(
    (person) =>
      !needle ||
      person.name.toLowerCase().includes(needle) ||
      person.role.toLowerCase().includes(needle)
  );
  const followingCount = connections.filter((person) => person.following).length;

  return (
    <>
      <div className="profile-toolbar">
        <Input
          className="profile-toolbar__search"
          prefix={<SearchOutlined className="profile-muted" />}
          placeholder="Search by name or role"
          aria-label="Search connections"
          allowClear
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span className="profile-toolbar__count vd-num">
          Following {followingCount} of {connections.length}
        </span>
      </div>

      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={<TeamOutlined />}
            title="No connections found"
            description={`Nobody matches "${query.trim()}".`}
            action={<Button onClick={() => setQuery('')}>Clear search</Button>}
          />
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {visible.map((person) => (
            <Col xs={24} sm={12} xl={8} key={person.name}>
              <Card className="profile-person">
                <div className="profile-person__top">
                  <UserAvatar name={person.name} size={44} />
                  <div className="profile-person__text">
                    <h3 className="profile-person__name">{person.name}</h3>
                    <span className="profile-person__role">{person.role}</span>
                  </div>
                </div>
                <p className="profile-person__mutual">
                  <TeamOutlined /> {person.mutual} mutual connections
                </p>
                <div className="profile-person__actions">
                  <Button
                    block
                    type={person.following ? 'default' : 'primary'}
                    icon={person.following ? <CheckOutlined /> : <UserAddOutlined />}
                    onClick={() => onToggle(person.name)}
                    aria-pressed={person.following}
                  >
                    {person.following ? 'Following' : 'Follow'}
                  </Button>
                  <Tooltip title="Message">
                    <Button
                      icon={<MessageOutlined />}
                      aria-label={`Message ${person.name}`}
                      onClick={() => navigate('/dashboard/chat')}
                    />
                  </Tooltip>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </>
  );
};

const FormSection = ({ icon, title, description, children }) => (
  <section className="profile-form__section">
    <div className="profile-form__intro">
      <h3 className="profile-form__title">
        <span className="profile-form__icon" aria-hidden="true">
          {icon}
        </span>
        {title}
      </h3>
      {description && <p className="profile-form__desc">{description}</p>}
    </div>
    <div className="profile-form__fields">{children}</div>
  </section>
);

const EditTab = ({ profile, avatar, onPickAvatar, onRemoveAvatar, onSave }) => {
  const [form] = Form.useForm();
  const [dirty, setDirty] = useState(false);

  return (
    <Card styles={{ body: { padding: 0 } }} className="profile-form">
      <Form
        form={form}
        layout="vertical"
        initialValues={profile}
        onValuesChange={() => setDirty(true)}
        onFinish={(values) => {
          setDirty(false);
          onSave(values);
        }}
        requiredMark="optional"
      >
        <FormSection
          icon={<CameraOutlined />}
          title="Photo"
          description="Shown on your profile, in comments, and next to your messages."
        >
          <div className="profile-photo">
            <UserAvatar name={profile.name} src={avatar} size={64} />
            <div className="profile-photo__actions">
              <Upload accept="image/*" showUploadList={false} beforeUpload={onPickAvatar}>
                <Button icon={<UploadOutlined />}>Upload photo</Button>
              </Upload>
              {avatar && (
                <Button type="text" danger icon={<DeleteOutlined />} onClick={onRemoveAvatar}>
                  Remove
                </Button>
              )}
              <span className="profile-photo__hint">PNG or JPG, up to 2 MB.</span>
            </div>
          </div>
        </FormSection>

        <FormSection
          icon={<IdcardOutlined />}
          title="Personal details"
          description="Your name and role as teammates see them."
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
            <Col span={24}>
              <Form.Item label="Bio" name="bio">
                <Input.TextArea rows={4} showCount maxLength={280} />
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <FormSection
          icon={<MailOutlined />}
          title="Contact"
          description="How people reach you. Your email is visible to your workspace."
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: 'Email is required.' },
                  { type: 'email', message: 'Enter a valid email address.' },
                ]}
              >
                <Input prefix={<MailOutlined className="profile-muted" />} autoComplete="email" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Phone" name="phone">
                <Input prefix={<PhoneOutlined className="profile-muted" />} autoComplete="tel" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Location" name="location">
                <Input prefix={<EnvironmentOutlined className="profile-muted" />} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Website"
                name="website"
                rules={[{ type: 'url', message: 'Enter a full URL, starting with https://' }]}
              >
                <Input prefix={<GlobalOutlined className="profile-muted" />} autoComplete="url" />
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <FormSection
          icon={<LinkOutlined />}
          title="Social profiles"
          description="Usernames only. The links on your profile are built from them."
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="GitHub username" name="github">
                <Input prefix={<GithubOutlined className="profile-muted" />} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="LinkedIn username" name="linkedin">
                <Input prefix={<LinkedinOutlined className="profile-muted" />} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="X handle" name="x">
                <Input prefix={<XOutlined className="profile-muted" />} />
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <div className="profile-form__footer">
          <span className="profile-form__status" aria-live="polite">
            <span className={`vd-dot ${dirty ? 'is-dirty' : 'is-saved'}`} aria-hidden="true" />
            {dirty ? 'Unsaved changes' : 'All changes saved'}
          </span>
          <div className="profile-form__actions">
            <Button
              onClick={() => {
                form.resetFields();
                setDirty(false);
              }}
              disabled={!dirty}
            >
              Discard
            </Button>
            <Button type="primary" htmlType="submit" icon={<CheckOutlined />}>
              Save changes
            </Button>
          </div>
        </div>
      </Form>
    </Card>
  );
};

/**
 * The signed in user's profile. Edits, the avatar upload, and follows are all
 * held in local state, so the page is fully interactive and forgets on reload,
 * which is the right default until there is an API to save to.
 *
 * The open tab lives in the URL (?tab=projects), so a tab can be linked to and
 * survives a refresh, the same way the settings page works.
 */
const Profile = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  const screens = Grid.useBreakpoint();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabsRef = useRef(null);

  const [profile, setProfile] = useState(() => ({
    ...PROFILE_DETAILS,
    name: user?.name || 'Demo User',
    email: user?.email || 'demo@vitedash.dev',
    jobTitle: user?.jobTitle || 'Team member',
  }));
  const [avatar, setAvatar] = useState(null);
  const [connections, setConnections] = useState(PROFILE_CONNECTIONS);

  const requested = searchParams.get('tab');
  const tab = TAB_KEYS.includes(requested) ? requested : 'overview';
  const setTab = (key) =>
    setSearchParams(key === 'overview' ? {} : { tab: key }, { replace: true });

  /** Open a tab and bring it into view when it sits below the fold (phones). */
  const openTab = (key) => {
    setTab(key);
    const node = tabsRef.current;
    if (!node) return;
    const { top } = node.getBoundingClientRect();
    if (top < 0 || top > window.innerHeight * 0.6) {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const following = connections.filter((person) => person.following).length;
  const joined = dayjs().subtract(profile.joinedMonthsAgo, 'month').format('MMMM YYYY');
  const compactActions = !screens.sm;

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

  const removeAvatar = () => {
    setAvatar(null);
    message.success('Profile photo removed');
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message.success('Profile link copied');
    } catch {
      message.error('Clipboard access was blocked by the browser');
    }
  };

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
  const doneCount = checklist.filter((item) => item.done).length;
  const completion = Math.round((doneCount / checklist.length) * 100);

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
    { label: 'Projects', value: PROFILE_PROJECTS.length, icon: <ProjectOutlined /> },
    { label: 'Tasks done', value: 128, icon: <CheckSquareOutlined /> },
    { label: 'Followers', value: 342, icon: <TeamOutlined /> },
    { label: 'Following', value: following, icon: <UserAddOutlined /> },
  ];

  const toggleFollow = (name) =>
    setConnections((list) =>
      list.map((person) =>
        person.name === name ? { ...person, following: !person.following } : person
      )
    );

  const activityCard = (
    <Card
      className="profile-fill"
      title="Recent activity"
      extra={
        <Link to="/dashboard/activity" className="profile-card-link">
          View all <ArrowRightOutlined />
        </Link>
      }
    >
      <Timeline
        className="profile-timeline"
        items={PROFILE_ACTIVITY.map((item) => ({
          key: item.id,
          color: item.color,
          content: (
            <>
              <span className="profile-timeline__text">{item.text}</span>
              <span className="profile-timeline__time">{relativeTime(item.minutesAgo)}</span>
            </>
          ),
        }))}
      />
    </Card>
  );

  const skillsCard = (
    <Card className="profile-fill" title="Skills">
      <ul className="vd-plain-list profile-skills">
        {PROFILE_SKILLS.map((skill) => (
          <li key={skill.name}>
            <div className="profile-skills__row">
              <span>{skill.name}</span>
              <span className="profile-muted vd-num">{skill.level}%</span>
            </div>
            <Progress
              percent={skill.level}
              showInfo={false}
              size="small"
              aria-label={`${skill.name}, ${skill.level}%`}
            />
          </li>
        ))}
      </ul>
      <div className="profile-tags">
        {PROFILE_TAGS.map((tag) => (
          <span key={tag} className="profile-pill vd-tone--gray">
            {tag}
          </span>
        ))}
      </div>
    </Card>
  );

  return (
    <>
      <PageHeader title={t('page.profile.title')} subtitle={t('page.profile.subtitle')} />

      {/* Cover, identity, and counts */}
      <Card className="profile-hero-card" styles={{ body: { padding: 0 } }}>
        <div className="profile-cover" aria-hidden="true" />
        <div className="profile-hero">
          <div className="profile-hero__avatar">
            <UserAvatar name={profile.name} src={avatar} size={compactActions ? 88 : 112} />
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
            <div className="profile-hero__name-row">
              <h2 className="profile-hero__name">{profile.name}</h2>
              <Tooltip title="Verified account">
                <CheckCircleFilled className="profile-hero__verified" aria-label="Verified" />
              </Tooltip>
              <span className="profile-pill vd-tone--blue">
                {ROLE_LABELS[user?.role] || 'Member'}
              </span>
            </div>
            <p className="profile-hero__job">{profile.jobTitle}</p>
            <ul className="vd-plain-list profile-hero__meta">
              {profile.location && (
                <li>
                  <EnvironmentOutlined /> {profile.location}
                </li>
              )}
              <li>
                <CalendarOutlined /> Joined {joined}
              </li>
              <li>
                <MailOutlined /> <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
            </ul>
          </div>

          <div className="profile-hero__actions">
            <Tooltip title={compactActions ? 'Copy profile link' : undefined}>
              <Button
                icon={<ShareAltOutlined />}
                onClick={share}
                aria-label={compactActions ? 'Copy profile link' : undefined}
              >
                {!compactActions && 'Share'}
              </Button>
            </Tooltip>
            <Tooltip title={compactActions ? 'Message' : undefined}>
              <Button
                icon={<MessageOutlined />}
                onClick={() => navigate('/dashboard/chat')}
                aria-label={compactActions ? 'Message' : undefined}
              >
                {!compactActions && 'Message'}
              </Button>
            </Tooltip>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => openTab('edit')}
              className="profile-hero__edit"
            >
              Edit profile
            </Button>
          </div>
        </div>

        <dl className="profile-stats">
          {stats.map((stat) => (
            <div key={stat.label} className="profile-stats__item">
              <dt>
                {stat.icon}
                {stat.label}
              </dt>
              <dd className="vd-num">{stat.value.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {/* Side cards and tabs. The grid areas in profile.css put the tabs
             right after About and Profile strength on phones, so the main
             content is not buried under every side card. */}
      <div className="profile-layout">
        <Card
          className="profile-area-about"
          title="About"
          extra={
            <Tooltip title="Edit details">
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                aria-label="Edit details"
                onClick={() => openTab('edit')}
              />
            </Tooltip>
          }
        >
          {profile.bio?.trim() ? (
            <Paragraph className="profile-bio">{profile.bio}</Paragraph>
          ) : (
            <Paragraph type="secondary" className="profile-bio">
              No bio yet.
            </Paragraph>
          )}
          <ul className="vd-plain-list profile-facts">
            <li>
              <UserOutlined />
              <span>{profile.jobTitle}</span>
            </li>
            {profile.phone && (
              <li>
                <PhoneOutlined />
                <a href={`tel:${profile.phone.replace(/\s+/g, '')}`}>{profile.phone}</a>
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
            <div className="profile-socials">
              {socials.map((social) => (
                <Tooltip key={social.key} title={social.label}>
                  <Button
                    icon={social.icon}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                  />
                </Tooltip>
              ))}
            </div>
          )}
        </Card>

        <Card
          className="profile-area-strength"
          title="Profile strength"
          extra={
            <span
              className={`profile-pill vd-num vd-tone--${completion === 100 ? 'green' : 'blue'}`}
            >
              {completion}%
            </span>
          }
        >
          <Progress
            percent={completion}
            showInfo={false}
            status={completion === 100 ? 'success' : 'normal'}
            aria-label="Profile completion"
          />
          <p className="profile-strength__text">
            {completion === 100
              ? 'Your profile is complete. Nice work.'
              : `${doneCount} of ${checklist.length} done. A complete profile helps teammates find and reach you.`}
          </p>
          <ul className="vd-plain-list profile-checklist">
            {checklist.map((item) => (
              <li key={item.key} className={`profile-check${item.done ? ' is-done' : ''}`}>
                {item.done ? (
                  <CheckCircleFilled className="profile-check__done" />
                ) : (
                  <span className="profile-check__todo" aria-hidden="true" />
                )}
                <span className="profile-check__label">
                  {item.label}
                  <span className="vd-visually-hidden">
                    {item.done ? ', done' : ', not done yet'}
                  </span>
                </span>
                {!item.done &&
                  (item.key === 'photo' ? (
                    <Upload accept="image/*" showUploadList={false} beforeUpload={pickAvatar}>
                      <Button type="link" size="small" className="profile-check__action">
                        Upload
                      </Button>
                    </Upload>
                  ) : (
                    <Button
                      type="link"
                      size="small"
                      className="profile-check__action"
                      onClick={() => openTab('edit')}
                    >
                      Add
                    </Button>
                  ))}
              </li>
            ))}
          </ul>
        </Card>

        <div className="profile-area-main" ref={tabsRef}>
          <Tabs
            className="profile-tabs"
            activeKey={tab}
            onChange={setTab}
            items={[
              {
                key: 'overview',
                label: 'Overview',
                icon: <AppstoreOutlined />,
                children: (
                  <div className="profile-stack">
                    <ContributionHeatmap />
                    <Row gutter={[16, 16]}>
                      <Col xs={24} md={12}>
                        {activityCard}
                      </Col>
                      <Col xs={24} md={12}>
                        {skillsCard}
                      </Col>
                    </Row>
                  </div>
                ),
              },
              {
                key: 'projects',
                label: 'Projects',
                icon: <ProjectOutlined />,
                children: <ProjectsTab />,
              },
              {
                key: 'connections',
                label: `Connections ${connections.length}`,
                icon: <TeamOutlined />,
                children: <ConnectionsTab connections={connections} onToggle={toggleFollow} />,
              },
              {
                key: 'edit',
                label: compactActions ? 'Edit' : 'Edit profile',
                icon: <EditOutlined />,
                children: (
                  <EditTab
                    profile={profile}
                    avatar={avatar}
                    onPickAvatar={pickAvatar}
                    onRemoveAvatar={removeAvatar}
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
        </div>

        <Card className="profile-area-badges" title="Badges">
          <ul className="vd-plain-list profile-badges">
            {PROFILE_BADGES.map((badge) => {
              const meta = BADGE_META[badge.key] || { icon: <ReadOutlined />, tone: 'gray' };
              return (
                <li key={badge.key} className="profile-badge">
                  <span className={`profile-tile vd-tone--${meta.tone}`} aria-hidden="true">
                    {meta.icon}
                  </span>
                  <div className="profile-badge__text">
                    <span className="profile-badge__title">{badge.title}</span>
                    <span className="profile-badge__desc">{badge.description}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
};

export default Profile;
