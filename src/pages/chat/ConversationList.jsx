import { Input, Segmented } from 'antd';
import { MutedOutlined, PushpinFilled, SearchOutlined } from '@ant-design/icons';
import UserAvatar from '@/components/UserAvatar';
import GroupAvatar from './GroupAvatar';
import EmptyState from '@/components/EmptyState';
import { conversationTitle, lastMessage, listTime, previewText } from './chatModel';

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
        {isGroup ? (
          <GroupAvatar
            names={conversation.memberIds.map((id) => peopleById[id]?.name).filter(Boolean)}
            size={44}
          />
        ) : (
          <UserAvatar name={title} size={44} status={person?.status} />
        )}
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
              <span
                className={`chat-conv__count${conversation.muted ? ' chat-conv__count--muted' : ''}`}
              >
                <span aria-hidden="true">
                  {conversation.unread > 99 ? '99+' : conversation.unread}
                </span>
                <span className="vd-visually-hidden">{conversation.unread} unread</span>
              </span>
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
  people = [],
  onStartChat,
}) => {
  // Who is around right now. Tapping a face opens (or starts) a direct chat.
  const online = people.filter((person) => person.status === 'online');
  const showOnline = onStartChat && online.length > 0 && !query && filter === 'all';

  const pinned = conversations.filter((conversation) => conversation.pinned);
  const others = conversations.filter((conversation) => !conversation.pinned);

  const renderGroup = (label, items) =>
    items.length > 0 && (
      <>
        <span className="chat-label">{label}</span>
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
          prefix={<SearchOutlined style={{ color: 'var(--vd-text-3)' }} />}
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
            {showOnline && (
              <section className="chat-online" aria-label="Online now">
                <span className="chat-label">Online now</span>
                <ul className="vd-plain-list chat-online__list">
                  {online.map((person) => (
                    <li key={person.id}>
                      <button
                        type="button"
                        className="chat-online__person"
                        onClick={() => onStartChat(person.id)}
                        aria-label={`Message ${person.name}`}
                      >
                        <UserAvatar name={person.name} size={44} status="online" />
                        <span>{person.name.split(' ')[0]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {renderGroup('Pinned', pinned)}
            {renderGroup(pinned.length ? 'Recent' : 'Messages', others)}
          </>
        )}
      </nav>
    </div>
  );
};

export default ConversationList;
