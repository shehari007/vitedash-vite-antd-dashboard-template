import { App, Button, Divider, Flex, Popconfirm, Switch, Tag, Typography } from 'antd';
import {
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
import { formatBytes, relativeTime } from '@/utils/format';
import { conversationTitle } from './chatModel';

const { Text, Title } = Typography;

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

const Section = ({ title, children, extra }) => (
  <section className="chat-details__section">
    <Flex justify="space-between" align="center" style={{ marginBottom: 10 }}>
      <Text strong>{title}</Text>
      {extra}
    </Flex>
    {children}
  </section>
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

  return (
    <div className="chat-details">
      <Flex
        vertical
        align="center"
        gap={8}
        style={{ textAlign: 'center', padding: '24px 20px 8px' }}
      >
        <UserAvatar
          name={title}
          size={80}
          shape={isGroup ? 'square' : 'circle'}
          status={person?.status}
        />
        <Title level={5} style={{ margin: '8px 0 0' }}>
          {title}
        </Title>
        {isGroup ? (
          <Text type="secondary">{conversation.memberIds.length + 1} members</Text>
        ) : (
          <>
            <Text type="secondary">{person?.role}</Text>
            <Tag
              variant="filled"
              color={person?.status === 'online' ? 'success' : 'default'}
              style={{ marginInlineEnd: 0 }}
            >
              {person?.status === 'offline' && person.lastSeenMinutes
                ? `Last seen ${relativeTime(person.lastSeenMinutes)}`
                : STATUS_LABEL[person?.status]}
            </Tag>
          </>
        )}

        <Flex gap={8} style={{ marginTop: 8 }}>
          <Button icon={<PhoneOutlined />} onClick={() => notWired('Calling')} aria-label="Call" />
          <Button
            icon={<VideoCameraOutlined />}
            onClick={() => notWired('Video calling')}
            aria-label="Video call"
          />
          <Button
            icon={<BellOutlined />}
            type={conversation.muted ? 'primary' : 'default'}
            onClick={onToggleMute}
            aria-pressed={conversation.muted}
            aria-label={conversation.muted ? 'Unmute' : 'Mute'}
          />
        </Flex>
      </Flex>

      <Divider style={{ margin: '12px 0' }} />

      <Section title={isGroup ? 'Topic' : 'About'}>
        <Text type="secondary">{isGroup ? conversation.topic : person?.bio}</Text>
      </Section>

      {person && (
        <Section title="Contact">
          <ul className="vd-plain-list chat-details__facts">
            <li>
              <MailOutlined />
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </li>
            <li>
              <PhoneOutlined />
              <span>{person.phone}</span>
            </li>
            <li>
              <EnvironmentOutlined />
              <span>{person.location}</span>
            </li>
            {localTime(person.timezone) && (
              <li>
                <ClockCircleOutlined />
                <span>{localTime(person.timezone)} local time</span>
              </li>
            )}
          </ul>
        </Section>
      )}

      {isGroup && (
        <Section title="Members">
          <ul className="vd-plain-list">
            {conversation.memberIds.map((id) => {
              const member = peopleById[id];
              if (!member) return null;
              return (
                <li key={id} className="chat-details__member">
                  <UserAvatar name={member.name} size={32} status={member.status} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ display: 'block' }} ellipsis>
                      {member.name}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {member.role}
                    </Text>
                  </div>
                  <Button
                    type="text"
                    size="small"
                    icon={<MessageOutlined />}
                    onClick={() => onStartChat(id)}
                    aria-label={`Message ${member.name}`}
                  />
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      <Section title="Shared files" extra={<Text type="secondary">{files.length}</Text>}>
        {files.length === 0 ? (
          <Text type="secondary">Files you send or receive here will be listed.</Text>
        ) : (
          <ul className="vd-plain-list">
            {files.map((item) => (
              <li key={item.id} className="chat-details__file">
                <div style={{ minWidth: 0, flex: 1 }}>
                  {item.url ? (
                    <a href={item.url} download={item.name} className="chat-details__file-name">
                      {item.name}
                    </a>
                  ) : (
                    <span className="chat-details__file-name">{item.name}</span>
                  )}
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {formatBytes(item.size)} · {dayjs(item.sentAt).format('MMM D')}
                  </Text>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Settings">
        <Flex vertical gap={12}>
          <Flex justify="space-between" align="center">
            <Text>
              <PushpinOutlined style={{ marginInlineEnd: 8 }} />
              Pin to top
            </Text>
            <Switch
              size="small"
              checked={conversation.pinned}
              onChange={onTogglePin}
              aria-label="Pin to top"
            />
          </Flex>
          <Flex justify="space-between" align="center">
            <Text>
              <BellOutlined style={{ marginInlineEnd: 8 }} />
              Mute notifications
            </Text>
            <Switch
              size="small"
              checked={conversation.muted}
              onChange={onToggleMute}
              aria-label="Mute notifications"
            />
          </Flex>
        </Flex>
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
