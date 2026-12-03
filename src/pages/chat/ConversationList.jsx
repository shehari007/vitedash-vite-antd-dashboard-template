import { Badge, Input, Segmented, Typography } from 'antd';
import { MutedOutlined, PushpinFilled, SearchOutlined } from '@ant-design/icons';
import UserAvatar from '@/components/UserAvatar';
import EmptyState from '@/components/EmptyState';
import { conversationTitle, lastMessage, listTime, previewText } from './chatModel';

const { Text } = Typography;

const Row = ({ conversation, active, peopleById, onSelect }) => {
  const isGroup = conversation.type === 'group';
  const person = isGroup ? null : peopleById[conversation.memberIds[0]];
  const title = conversationTitle(conversation, peopleById);
  const unread = conversation.unread > 0;

  return (
    <li>
      <button
        type="button"
        className={`chat-conv${active ? ' chat-conv--active' : ''}${unread ? ' chat-conv--unread' : ''}`}
        aria-current={active ? 'true' : undefined}
        onClick={() => onSelect(conversation.id)}
      >
        <UserAvatar
          name={title}
          size={42}
          shape={isGroup ? 'square' : 'circle'}
          status={person?.status}
        />
        <span className="chat-conv__main">
          <span className="chat-conv__top">
            <span className="chat-conv__name">{title}</span>
            <span className="chat-conv__time">{listTime(lastMessage(conversation)?.sentAt)}</span>
          </span>
          <span className="chat-conv__bottom">
            <span className="chat-conv__preview" dir="auto">
              {previewText(conversation, peopleById)}
            </span>
            {conversation.muted && <MutedOutlined aria-label="Muted" className="chat-conv__icon" />}
            {conversation.pinned && (
              <PushpinFilled aria-label="Pinned" className="chat-conv__icon" />
            )}
            {unread && (
              <Badge
                count={conversation.unread}
                size="small"
                color={conversation.muted ? 'gray' : undefined}
                aria-label={`${conversation.unread} unread`}
              />
            )}
          </span>
        </span>
      </button>
    </li>
  );
};

/** The left column: search, filters, and every conversation. */
const ConversationList = ({
  conversations,
  activeId,
  peopleById,
  filter,
  onFilterChange,
  query,
  onQueryChange,
  onSelect,
  unreadTotal,
}) => {
  const pinned = conversations.filter((conversation) => conversation.pinned);
  const others = conversations.filter((conversation) => !conversation.pinned);

  const renderGroup = (label, items) =>
    items.length > 0 && (
      <>
        <Text type="secondary" className="chat-list__label">
          {label}
        </Text>
        <ul className="vd-plain-list">
          {items.map((conversation) => (
            <Row
              key={conversation.id}
              conversation={conversation}
              active={conversation.id === activeId}
              peopleById={peopleById}
              onSelect={onSelect}
            />
          ))}
        </ul>
      </>
    );

  return (
    <div className="chat-list">
      <div className="chat-list__head">
        <Input
          allowClear
          prefix={<SearchOutlined style={{ opacity: 0.5 }} />}
          placeholder="Search people and messages"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          aria-label="Search conversations"
          variant="filled"
        />
        <Segmented
          block
          value={filter}
          onChange={onFilterChange}
          options={[
            { value: 'all', label: 'All' },
            {
              value: 'unread',
              label: unreadTotal > 0 ? `Unread (${unreadTotal})` : 'Unread',
            },
            { value: 'groups', label: 'Groups' },
          ]}
        />
      </div>

      <nav className="chat-list__scroll" aria-label="Conversations">
        {conversations.length === 0 ? (
          <EmptyState
            title={query ? 'No matches' : 'Nothing here'}
            description={
              query
                ? 'Try a name or a word from the conversation.'
                : 'Conversations will show here.'
            }
          />
        ) : (
          <>
            {renderGroup('Pinned', pinned)}
            {renderGroup(pinned.length ? 'Recent' : 'Messages', others)}
          </>
        )}
      </nav>
    </div>
  );
};

export default ConversationList;
