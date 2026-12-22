import { App, Button, Flex, Popconfirm, Switch, Tooltip } from 'antd';
import {
  BellFilled,
  BellOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  LogoutOutlined,
  MailOutlined,
  MessageOutlined,
  PhoneOutlined,
  PushpinOutlined,
  StopOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import UserAvatar from '@/components/UserAvatar';
import GroupAvatar from './GroupAvatar';
import { formatBytes, relativeTime } from '@/utils/format';
import { conversationTitle } from './chatModel';
import { KIND_ICONS, KIND_TONES } from './fileKinds';

const STATUS_LABEL = { online: 'Online', away: 'Away', busy: 'Do not disturb', offline: 'Offline' };

/** The person's local time, so you know whether you are about to wake them up. */
const localTime = (timezone) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timezone,
    }).format(new Date());
  } catch {
    return null;
  }
};

const PRESENCE_TONE = { online: 'green', away: 'amber', busy: 'red', offline: 'gray' };

const Section = ({ title, children, extra }) => (
  <section className="chat-details__section">
    <div className="chat-details__section-head">
      <h3 className="chat-label" style={{ margin: 0 }}>
        {title}
      </h3>
      {extra}
    </div>
    {children}
  </section>
);

const Fact = ({ icon, children }) => (
  <li>
    <span className="chat-tile vd-tone--gray" aria-hidden="true">
      {icon}
    </span>
    {children}
  </li>
);

/**
 * The right hand panel: who you are talking to, what you have shared, and the
 * switches for this one conversation. On wide screens it is a third column, on
 * anything narrower the page shows it in a drawer.
 */
const ChatDetails = ({
  conversation,
  peopleById,
  onTogglePin,
  onToggleMute,
  onClear,
  onRemove,
  onStartChat,
}) => {
  const { message } = App.useApp();
  if (!conversation) return null;

  const isGroup = conversation.type === 'group';
  const person = isGroup ? null : peopleById[conversation.memberIds[0]];
  const title = conversationTitle(conversation, peopleById);
  const files = conversation.messages
    .filter((item) => item.attachment && !item.deleted)
    .map((item) => ({ ...item.attachment, id: item.id, sentAt: item.sentAt }))
    .reverse();

  const notWired = (what) => message.info(`${what} is not wired up in the demo.`);
  const time = person ? localTime(person.timezone) : null;

  return (
    <div className="chat-details">
      <div className="chat-details__hero">
        {isGroup ? (
          <GroupAvatar
            names={conversation.memberIds.map((id) => peopleById[id]?.name).filter(Boolean)}
            size={76}
          />
        ) : (
          <UserAvatar name={title} size={76} status={person?.status} />
        )}
        <span className="chat-details__name">{title}</span>
        {isGroup ? (
          <span className="chat-details__role">{conversation.memberIds.length + 1} members</span>
        ) : (
          <>
            <span className="chat-details__role">{person?.role}</span>
            <span
              className={`chat-details__presence vd-tone--${PRESENCE_TONE[person?.status] || 'gray'}`}
            >
              <span className="vd-dot" aria-hidden="true" />
              {person?.status === 'offline' && person.lastSeenMinutes
                ? `Last seen ${relativeTime(person.lastSeenMinutes)}`
                : STATUS_LABEL[person?.status]}
            </span>
          </>
        )}

        <div className="chat-details__quick">
          <button type="button" className="chat-quick" onClick={() => notWired('Calling')}>
            <PhoneOutlined aria-hidden="true" />
            Call
          </button>
          <button type="button" className="chat-quick" onClick={() => notWired('Video calling')}>
            <VideoCameraOutlined aria-hidden="true" />
            Video
          </button>
          <button
            type="button"
            className={`chat-quick${conversation.muted ? ' chat-quick--on' : ''}`}
            onClick={onToggleMute}
            aria-pressed={conversation.muted}
          >
            {conversation.muted ? (
              <BellFilled aria-hidden="true" />
            ) : (
              <BellOutlined aria-hidden="true" />
            )}
            {conversation.muted ? 'Muted' : 'Mute'}
          </button>
        </div>
      </div>

      <Section title={isGroup ? 'Topic' : 'About'}>
        <p className="chat-details__text">{isGroup ? conversation.topic : person?.bio}</p>
      </Section>

      {person && (
        <Section title="Contact">
          <ul className="vd-plain-list chat-details__facts">
            <Fact icon={<MailOutlined />}>
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </Fact>
            <Fact icon={<PhoneOutlined />}>
              <span>{person.phone}</span>
            </Fact>
            <Fact icon={<EnvironmentOutlined />}>
              <span>{person.location}</span>
            </Fact>
            {time && (
              <Fact icon={<ClockCircleOutlined />}>
                <span>{time} local time</span>
              </Fact>
            )}
          </ul>
        </Section>
      )}

      {isGroup && (
        <Section
          title="Members"
          extra={
            <span className="chat-details__file-meta">{conversation.memberIds.length + 1}</span>
          }
        >
          <ul className="vd-plain-list">
            {conversation.memberIds.map((id) => {
              const member = peopleById[id];
              if (!member) return null;
              return (
                <li key={id} className="chat-details__member">
                  <UserAvatar name={member.name} size={32} status={member.status} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span className="chat-details__file-name">{member.name}</span>
                    <span className="chat-details__file-meta">{member.role}</span>
                  </div>
                  <Tooltip title={`Message ${member.name.split(' ')[0]}`}>
                    <Button
                      type="text"
                      size="small"
                      icon={<MessageOutlined />}
                      onClick={() => onStartChat(id)}
                      aria-label={`Message ${member.name}`}
                    />
                  </Tooltip>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      <Section
        title="Shared files"
        extra={<span className="chat-details__file-meta">{files.length}</span>}
      >
        {files.length === 0 ? (
          <p className="chat-details__text">Files you send or receive here will be listed.</p>
        ) : (
          <ul className="vd-plain-list">
            {files.map((item) => (
              <li key={item.id} className="chat-details__file">
                <span
                  className={`chat-tile vd-tone--${KIND_TONES[item.kind] || 'gray'}`}
                  aria-hidden="true"
                >
                  {KIND_ICONS[item.kind] || KIND_ICONS.file}
                </span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  {item.url ? (
                    <a href={item.url} download={item.name} className="chat-details__file-name">
                      {item.name}
                    </a>
                  ) : (
                    <span className="chat-details__file-name">{item.name}</span>
                  )}
                  <span className="chat-details__file-meta">
                    {formatBytes(item.size)} · {dayjs(item.sentAt).format('MMM D')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Settings">
        <div className="chat-details__setting">
          <span>
            <PushpinOutlined aria-hidden="true" />
            Pin to top
          </span>
          <Switch
            size="small"
            checked={conversation.pinned}
            onChange={onTogglePin}
            aria-label="Pin to top"
          />
        </div>
        <div className="chat-details__setting">
          <span>
            <BellOutlined aria-hidden="true" />
            Mute notifications
          </span>
          <Switch
            size="small"
            checked={conversation.muted}
            onChange={onToggleMute}
            aria-label="Mute notifications"
          />
        </div>
      </Section>

      <Section title="Danger zone">
        <Flex vertical gap={8}>
          <Popconfirm
            title="Clear this conversation?"
            description="Messages are removed for you only."
            okText="Clear"
            okButtonProps={{ danger: true }}
            onConfirm={onClear}
          >
            <Button block icon={<DeleteOutlined />}>
              Clear history
            </Button>
          </Popconfirm>
          <Popconfirm
            title={isGroup ? `Leave ${title}?` : `Block ${title}?`}
            description={
              isGroup
                ? 'You will stop receiving messages from this group.'
                : 'They will not be able to message you.'
            }
            okText={isGroup ? 'Leave' : 'Block'}
            okButtonProps={{ danger: true }}
            onConfirm={onRemove}
          >
            <Button block danger icon={isGroup ? <LogoutOutlined /> : <StopOutlined />}>
              {isGroup ? 'Leave group' : 'Block contact'}
            </Button>
          </Popconfirm>
        </Flex>
      </Section>
    </div>
  );
};

export default ChatDetails;
