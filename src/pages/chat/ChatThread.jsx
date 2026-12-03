import { Fragment, useLayoutEffect, useRef } from 'react';
import { App, Button, Dropdown, Flex, Tooltip, Typography } from 'antd';
import {
  ArrowLeftOutlined,
  BellOutlined,
  DeleteOutlined,
  EyeInvisibleOutlined,
  InfoCircleOutlined,
  MoreOutlined,
  PhoneOutlined,
  PushpinOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import UserAvatar from '@/components/UserAvatar';
import EmptyState from '@/components/EmptyState';
import { ME } from '@/data/chat';
import { relativeTime } from '@/utils/format';
import ChatMessage from './ChatMessage';
import ChatComposer from './ChatComposer';
import { conversationTitle, dayLabel, groupMessagesByDay, startsRun } from './chatModel';

const { Text } = Typography;

const STATUS_LINE = { online: 'Online', away: 'Away', busy: 'Do not disturb' };

const STARTERS = ['Hi there 👋', 'Do you have a minute?', 'Thanks for the update!'];

const subtitleFor = (conversation, person, peopleById) => {
  if (conversation.type === 'group') {
    const names = conversation.memberIds
      .map((id) => peopleById[id]?.name.split(' ')[0])
      .filter(Boolean);
    return `${names.join(', ')} and you`;
  }
  if (!person) return '';
  if (person.status === 'offline') {
    return person.lastSeenMinutes ? `Last seen ${relativeTime(person.lastSeenMinutes)}` : 'Offline';
  }
  return STATUS_LINE[person.status];
};

/** The middle column: header, the message history, and the composer. */
const ChatThread = ({
  conversation,
  peopleById,
  typing,
  replyTo,
  editing,
  detailsOpen,
  showBack,
  onBack,
  onToggleDetails,
  onSend,
  onAttach,
  onReact,
  onReply,
  onStartEdit,
  onSaveEdit,
  onCancelCompose,
  onDelete,
  onTogglePin,
  onToggleMute,
  onMarkUnread,
  onClear,
}) => {
  const { message } = App.useApp();
  const scrollRef = useRef(null);
  const conversationId = conversation?.id;
  const messageCount = conversation?.messages.length ?? 0;
  const isTyping = Boolean(typing && typing.conversationId === conversationId);

  // Land on the newest message when a thread opens or grows. A layout effect
  // so the jump happens before paint, not as a visible scroll after it.
  useLayoutEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [conversationId, messageCount, isTyping]);

  if (!conversation) {
    return (
      <Flex align="center" justify="center" style={{ height: '100%' }}>
        <EmptyState
          title="No conversation selected"
          description="Pick one from the list, or start a new message."
        />
      </Flex>
    );
  }

  const isGroup = conversation.type === 'group';
  const person = isGroup ? null : peopleById[conversation.memberIds[0]];
  const title = conversationTitle(conversation, peopleById);
  const byId = Object.fromEntries(conversation.messages.map((item) => [item.id, item]));
  const nameOf = (senderId) => (senderId === ME ? 'You' : peopleById[senderId]?.name || 'Unknown');
  const notWired = (what) => message.info(`${what} is not wired up in the demo.`);

  const menuItems = [
    {
      key: 'pin',
      icon: <PushpinOutlined />,
      label: conversation.pinned ? 'Unpin conversation' : 'Pin conversation',
      onClick: onTogglePin,
    },
    {
      key: 'mute',
      icon: <BellOutlined />,
      label: conversation.muted ? 'Unmute notifications' : 'Mute notifications',
      onClick: onToggleMute,
    },
    {
      key: 'unread',
      icon: <EyeInvisibleOutlined />,
      label: 'Mark as unread',
      onClick: onMarkUnread,
    },
    { type: 'divider' },
    {
      key: 'clear',
      icon: <DeleteOutlined />,
      label: 'Clear history',
      danger: true,
      onClick: onClear,
    },
  ];

  return (
    <div className="chat-thread">
      <header className="chat-thread__head">
        {showBack && (
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={onBack}
            aria-label="Back to conversations"
          />
        )}
        <button type="button" className="chat-thread__who" onClick={onToggleDetails}>
          <UserAvatar
            name={title}
            size={40}
            shape={isGroup ? 'square' : 'circle'}
            status={person?.status}
          />
          <span style={{ minWidth: 0 }}>
            <span className="chat-thread__name">{title}</span>
            <span className="chat-thread__status">
              {isTyping
                ? `${peopleById[typing.senderId]?.name.split(' ')[0]} is typing`
                : subtitleFor(conversation, person, peopleById)}
            </span>
          </span>
        </button>
        <Flex gap={2} style={{ marginInlineStart: 'auto' }}>
          <Tooltip title="Voice call">
            <Button
              type="text"
              icon={<PhoneOutlined />}
              onClick={() => notWired('Calling')}
              aria-label="Voice call"
            />
          </Tooltip>
          <Tooltip title="Video call">
            <Button
              type="text"
              icon={<VideoCameraOutlined />}
              onClick={() => notWired('Video calling')}
              aria-label="Video call"
            />
          </Tooltip>
          <Tooltip title={detailsOpen ? 'Hide details' : 'Show details'}>
            <Button
              type={detailsOpen ? 'primary' : 'text'}
              ghost={detailsOpen}
              icon={<InfoCircleOutlined />}
              onClick={onToggleDetails}
              aria-pressed={detailsOpen}
              aria-label="Conversation details"
            />
          </Tooltip>
          <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
            <Button type="text" icon={<MoreOutlined />} aria-label="Conversation options" />
          </Dropdown>
        </Flex>
      </header>

      <div className="chat-thread__scroll" ref={scrollRef}>
        {conversation.messages.length === 0 ? (
          <Flex vertical align="center" justify="center" gap={12} style={{ height: '100%' }}>
            <UserAvatar name={title} size={64} shape={isGroup ? 'square' : 'circle'} />
            <Text strong>Start the conversation with {title}</Text>
            <Flex gap={8} wrap justify="center">
              {STARTERS.map((starter) => (
                <Button key={starter} shape="round" onClick={() => onSend(starter)}>
                  {starter}
                </Button>
              ))}
            </Flex>
          </Flex>
        ) : (
          <div role="log" aria-label={`Messages with ${title}`} aria-live="polite">
            {groupMessagesByDay(conversation.messages).map((group) => (
              <Fragment key={group.day}>
                <div className="chat-day">
                  <span>{dayLabel(group.date)}</span>
                </div>
                {group.messages.map((item, index) => (
                  <ChatMessage
                    key={item.id}
                    message={item}
                    sender={peopleById[item.senderId]}
                    isGroup={isGroup}
                    runStart={startsRun(group.messages[index - 1], item)}
                    quoted={item.replyTo ? byId[item.replyTo] : null}
                    quotedSenderName={item.replyTo ? nameOf(byId[item.replyTo]?.senderId) : null}
                    onReact={(emoji) => onReact(item.id, emoji)}
                    onReply={() => onReply(item, nameOf(item.senderId))}
                    onEdit={() => onStartEdit(item)}
                    onDelete={() => onDelete(item.id)}
                  />
                ))}
              </Fragment>
            ))}
          </div>
        )}

        {isTyping && (
          <div className="chat-typing">
            <UserAvatar name={peopleById[typing.senderId]?.name || ''} size={28} />
            <span className="chat-typing__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="vd-visually-hidden" aria-live="polite">
              {peopleById[typing.senderId]?.name} is typing
            </span>
          </div>
        )}
      </div>

      <ChatComposer
        placeholder={`Message ${title}`}
        replyTo={replyTo}
        editing={editing}
        onSend={onSend}
        onAttach={onAttach}
        onSaveEdit={onSaveEdit}
        onCancel={onCancelCompose}
      />
    </div>
  );
};

export default ChatThread;
