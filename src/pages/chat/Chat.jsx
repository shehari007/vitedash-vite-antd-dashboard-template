import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Button, Card, Drawer, Grid, Input, Modal, Splitter, Typography } from 'antd';
import { FormOutlined, MessageOutlined, SearchOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import UserAvatar from '@/components/UserAvatar';
import { AUTO_REPLIES, CHAT_CONVERSATIONS, CHAT_PEOPLE } from '@/data/chat';
import ConversationList from './ConversationList';
import ChatThread from './ChatThread';
import ChatDetails from './ChatDetails';
import { chatReducer, fileKind, initChatState, selectConversations } from './chatModel';
import './chat.css';

const { Text } = Typography;
const { useBreakpoint } = Grid;

const PEOPLE_BY_ID = Object.fromEntries(CHAT_PEOPLE.map((person) => [person.id, person]));

/** A fresh id and timestamp for an outgoing or incoming message. */
const stamp = () => ({
  id: `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
  sentAt: Date.now(),
});
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * A complete chat client on mock data.
 *
 * All conversation state lives in one reducer (chatModel.js). This component
 * owns only what is about the screen: which pane is showing on a phone, what
 * the composer is doing, and the simulated replies. To go live, dispatch the
 * same `receive` action from your socket handler and delete the timers.
 */
const Chat = () => {
  const { t } = useTranslation();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const detailsInline = Boolean(screens.xxl);

  const [state, dispatch] = useReducer(
    chatReducer,
    { conversations: CHAT_CONVERSATIONS },
    initChatState
  );
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [typing, setTyping] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  // Open by default only where it fits as a third column. Read from the media
  // query directly, because useBreakpoint is empty on the very first render.
  const [detailsOpen, setDetailsOpen] = useState(
    () => window.matchMedia?.('(min-width: 1600px)').matches ?? false
  );
  const [mobilePane, setMobilePane] = useState('list');
  const [composeOpen, setComposeOpen] = useState(false);
  const [contactQuery, setContactQuery] = useState('');

  const timers = useRef([]);
  const objectUrls = useRef([]);

  // Pending replies and attachment previews must not outlive the page.
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    []
  );

  const visible = useMemo(
    () => selectConversations(state.conversations, { filter, query, peopleById: PEOPLE_BY_ID }),
    [state.conversations, filter, query]
  );
  const active = state.conversations.find((conversation) => conversation.id === state.activeId);
  const unreadTotal = state.conversations.reduce(
    (total, conversation) => total + (conversation.muted ? 0 : conversation.unread),
    0
  );

  const resetCompose = () => {
    setReplyTo(null);
    setEditing(null);
  };

  const select = (id) => {
    dispatch({ type: 'select', id });
    resetCompose();
    setMobilePane('thread');
  };

  const startChat = (personId) => {
    dispatch({ type: 'start', personId });
    resetCompose();
    setComposeOpen(false);
    setContactQuery('');
    setMobilePane('thread');
    if (!detailsInline) setDetailsOpen(false);
  };

  /** Simulate the other side: a typing indicator, then a canned answer. */
  const scheduleReply = (conversation) => {
    const senderId = pick(conversation.memberIds);
    timers.current.push(
      setTimeout(() => setTyping({ conversationId: conversation.id, senderId }), 700),
      setTimeout(() => {
        setTyping((current) => (current?.conversationId === conversation.id ? null : current));
        dispatch({
          type: 'receive',
          conversationId: conversation.id,
          message: { ...stamp(), senderId, text: pick(AUTO_REPLIES) },
        });
      }, 2300)
    );
  };

  const send = (text) => {
    if (!active) return;
    dispatch({
      type: 'send',
      conversationId: active.id,
      message: { ...stamp(), text, replyTo: replyTo?.message.id },
    });
    setReplyTo(null);
    scheduleReply(active);
  };

  const attach = (file) => {
    if (!active) return;
    const url = URL.createObjectURL(file);
    objectUrls.current.push(url);
    dispatch({
      type: 'send',
      conversationId: active.id,
      message: {
        ...stamp(),
        text: '',
        attachment: { name: file.name, size: file.size, kind: fileKind(file.name), url },
      },
    });
    scheduleReply(active);
  };

  const conversationAction = (type) => () => active && dispatch({ type, id: active.id });

  const list = (
    <ConversationList
      conversations={visible}
      activeId={isMobile ? null : state.activeId}
      peopleById={PEOPLE_BY_ID}
      filter={filter}
      onFilterChange={setFilter}
      query={query}
      onQueryChange={setQuery}
      onSelect={select}
      unreadTotal={unreadTotal}
      people={CHAT_PEOPLE}
      onStartChat={startChat}
    />
  );

  const thread = (
    <ChatThread
      conversation={active}
      peopleById={PEOPLE_BY_ID}
      typing={typing}
      replyTo={replyTo}
      editing={editing}
      detailsOpen={detailsOpen}
      showBack={isMobile}
      onBack={() => setMobilePane('list')}
      onToggleDetails={() => setDetailsOpen((open) => !open)}
      onSend={send}
      onAttach={attach}
      onReact={(messageId, emoji) =>
        dispatch({ type: 'react', conversationId: active.id, messageId, emoji })
      }
      onReply={(message, senderName) => {
        setEditing(null);
        setReplyTo({ message, senderName });
      }}
      onStartEdit={(message) => {
        setReplyTo(null);
        setEditing(message);
      }}
      onSaveEdit={(text) => {
        dispatch({ type: 'edit', conversationId: active.id, messageId: editing.id, text });
        setEditing(null);
      }}
      onCancelCompose={resetCompose}
      onDelete={(messageId) => dispatch({ type: 'delete', conversationId: active.id, messageId })}
      onTogglePin={conversationAction('togglePin')}
      onToggleMute={conversationAction('toggleMute')}
      onMarkUnread={conversationAction('markUnread')}
      onClear={conversationAction('clear')}
    />
  );

  const details = (
    <ChatDetails
      conversation={active}
      peopleById={PEOPLE_BY_ID}
      onTogglePin={conversationAction('togglePin')}
      onToggleMute={conversationAction('toggleMute')}
      onClear={conversationAction('clear')}
      onRemove={() => {
        conversationAction('remove')();
        setMobilePane('list');
      }}
      onStartChat={startChat}
    />
  );

  const contacts = CHAT_PEOPLE.filter((person) =>
    `${person.name} ${person.role}`.toLowerCase().includes(contactQuery.trim().toLowerCase())
  );

  return (
    <>
      <PageHeader
        title={t('page.chat.title')}
        subtitle={t('page.chat.subtitle')}
        extra={
          <Button type="primary" icon={<FormOutlined />} onClick={() => setComposeOpen(true)}>
            New message
          </Button>
        }
      />

      <Card className="app-panel" styles={{ body: { padding: 0, height: '100%' } }}>
        {isMobile ? (
          mobilePane === 'list' || !active ? (
            list
          ) : (
            thread
          )
        ) : (
          <Splitter style={{ height: '100%' }}>
            <Splitter.Panel defaultSize={320} min={260} max={440}>
              {list}
            </Splitter.Panel>
            <Splitter.Panel min={360}>{thread}</Splitter.Panel>
            {detailsInline && detailsOpen && active && (
              <Splitter.Panel defaultSize={300} min={260} max={380}>
                {details}
              </Splitter.Panel>
            )}
          </Splitter>
        )}
      </Card>

      <Drawer
        title="Details"
        open={
          !detailsInline && detailsOpen && Boolean(active) && (!isMobile || mobilePane === 'thread')
        }
        onClose={() => setDetailsOpen(false)}
        size={isMobile ? '100%' : 360}
        styles={{ body: { padding: 0 } }}
      >
        {details}
      </Drawer>

      <Modal
        title="New message"
        open={composeOpen}
        onCancel={() => setComposeOpen(false)}
        footer={null}
        width={440}
        destroyOnHidden
      >
        <Input
          allowClear
          prefix={<SearchOutlined style={{ color: 'var(--vd-text-3)' }} />}
          placeholder="Search people"
          value={contactQuery}
          onChange={(event) => setContactQuery(event.target.value)}
          aria-label="Search people"
          variant="filled"
          style={{ marginBottom: 12 }}
          // A dialog that exists to be typed into should take focus on open.
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
        />
        {contacts.length === 0 ? (
          <Text type="secondary">Nobody matches “{contactQuery}”.</Text>
        ) : (
          <ul className="vd-plain-list chat-contacts">
            {contacts.map((person) => (
              <li key={person.id}>
                <button
                  type="button"
                  className="vd-row-button"
                  onClick={() => startChat(person.id)}
                >
                  <UserAvatar name={person.name} size={36} status={person.status} />
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span style={{ display: 'block', fontWeight: 500 }}>{person.name}</span>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {person.role}
                    </Text>
                  </span>
                  <MessageOutlined style={{ color: 'var(--vd-text-3)' }} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  );
};

export default Chat;
