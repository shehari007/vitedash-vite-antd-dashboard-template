import dayjs from 'dayjs';
import { ME } from '@/data/chat';

export { fileKind } from '@/utils/format';

/**
 * The Chat page's state, as a reducer plus a few selectors.
 *
 * Everything here is a pure function of its inputs, which is why it lives
 * apart from the components: the page has a dozen ways to change a message
 * (send, receive, react, reply, edit, delete, pin, mute...), and a reducer is
 * the one place they can all be read and tested together. When this talks to
 * a real backend, the actions stay the same and a socket dispatches them.
 */

const MINUTE = 60 * 1000;

/** Fixture messages carry `minutesAgo`. Turn that into a real timestamp. */
export const hydrateConversations = (conversations, now = Date.now()) =>
  conversations.map((conversation) => ({
    ...conversation,
    messages: conversation.messages.map(({ minutesAgo, ...message }) => ({
      reactions: [],
      status: message.senderId === ME ? 'read' : undefined,
      ...message,
      sentAt: now - minutesAgo * MINUTE,
    })),
  }));

export const initChatState = ({ conversations, now = Date.now() }) => {
  const hydrated = hydrateConversations(conversations, now);
  // The conversation that opens first is, by definition, being read.
  if (hydrated[0]) hydrated[0] = { ...hydrated[0], unread: 0 };
  return { conversations: hydrated, activeId: hydrated[0]?.id ?? null };
};

const updateConversation = (state, id, update) => ({
  ...state,
  conversations: state.conversations.map((conversation) =>
    conversation.id === id ? update(conversation) : conversation
  ),
});

const updateMessage = (conversation, messageId, update) => ({
  ...conversation,
  messages: conversation.messages.map((message) =>
    message.id === messageId ? update(message) : message
  ),
});

/** Add the user's reaction, or take it away if they already reacted. */
export const toggleReaction = (reactions = [], emoji, userId = ME) => {
  const existing = reactions.find((reaction) => reaction.emoji === emoji);
  if (!existing) return [...reactions, { emoji, by: [userId] }];

  const by = existing.by.includes(userId)
    ? existing.by.filter((id) => id !== userId)
    : [...existing.by, userId];

  return by.length
    ? reactions.map((reaction) => (reaction.emoji === emoji ? { ...reaction, by } : reaction))
    : reactions.filter((reaction) => reaction.emoji !== emoji);
};

export const chatReducer = (state, action) => {
  switch (action.type) {
    case 'select':
      return {
        ...updateConversation(state, action.id, (conversation) => ({ ...conversation, unread: 0 })),
        activeId: action.id,
      };

    case 'send':
      return updateConversation(state, action.conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages,
          { senderId: ME, status: 'sent', reactions: [], ...action.message },
        ],
      }));

    case 'receive': {
      // A reply means the other side has read everything we sent before it.
      const visible = state.activeId === action.conversationId && action.visible !== false;
      return updateConversation(state, action.conversationId, (conversation) => ({
        ...conversation,
        unread: visible ? 0 : conversation.unread + 1,
        messages: [
          ...conversation.messages.map((message) =>
            message.senderId === ME ? { ...message, status: 'read' } : message
          ),
          { reactions: [], ...action.message },
        ],
      }));
    }

    case 'react':
      return updateConversation(state, action.conversationId, (conversation) =>
        updateMessage(conversation, action.messageId, (message) => ({
          ...message,
          reactions: toggleReaction(message.reactions, action.emoji, action.userId),
        }))
      );

    case 'edit':
      return updateConversation(state, action.conversationId, (conversation) =>
        updateMessage(conversation, action.messageId, (message) =>
          message.senderId === ME && !message.deleted
            ? { ...message, text: action.text, edited: true }
            : message
        )
      );

    case 'delete':
      return updateConversation(state, action.conversationId, (conversation) =>
        updateMessage(conversation, action.messageId, (message) =>
          message.senderId === ME
            ? { ...message, text: '', attachment: undefined, reactions: [], deleted: true }
            : message
        )
      );

    case 'togglePin':
      return updateConversation(state, action.id, (conversation) => ({
        ...conversation,
        pinned: !conversation.pinned,
      }));

    case 'toggleMute':
      return updateConversation(state, action.id, (conversation) => ({
        ...conversation,
        muted: !conversation.muted,
      }));

    case 'markUnread':
      return updateConversation(state, action.id, (conversation) => ({
        ...conversation,
        unread: Math.max(1, conversation.unread),
      }));

    case 'clear':
      return updateConversation(state, action.id, (conversation) => ({
        ...conversation,
        messages: [],
      }));

    case 'remove': {
      const conversations = state.conversations.filter(
        (conversation) => conversation.id !== action.id
      );
      return {
        conversations,
        activeId: state.activeId === action.id ? (conversations[0]?.id ?? null) : state.activeId,
      };
    }

    case 'start': {
      const existing = state.conversations.find(
        (conversation) =>
          conversation.type === 'direct' && conversation.memberIds[0] === action.personId
      );
      if (existing) return chatReducer(state, { type: 'select', id: existing.id });

      const created = {
        id: `c-${action.personId}`,
        type: 'direct',
        memberIds: [action.personId],
        pinned: false,
        muted: false,
        unread: 0,
        messages: [],
      };
      return { conversations: [created, ...state.conversations], activeId: created.id };
    }

    default:
      return state;
  }
};

/* ---------------------------------------------------------------------------
 * Selectors and display helpers
 * ------------------------------------------------------------------------- */

export const lastMessage = (conversation) => conversation.messages.at(-1);

export const conversationTitle = (conversation, peopleById) =>
  conversation.type === 'group'
    ? conversation.name
    : peopleById[conversation.memberIds[0]]?.name || 'Unknown contact';

/**
 * The list on the left: filtered, searched, then pinned first and most recent
 * next. Search matches the name and the text of every message, so typing
 * "invoice" finds the thread where invoices came up.
 */
export const selectConversations = (conversations, { filter = 'all', query = '', peopleById }) => {
  const term = query.trim().toLowerCase();

  return conversations
    .filter((conversation) => {
      if (filter === 'unread') return conversation.unread > 0;
      if (filter === 'groups') return conversation.type === 'group';
      return true;
    })
    .filter(
      (conversation) =>
        !term ||
        conversationTitle(conversation, peopleById).toLowerCase().includes(term) ||
        conversation.messages.some((message) => message.text?.toLowerCase().includes(term))
    )
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) ||
        (lastMessage(b)?.sentAt ?? 0) - (lastMessage(a)?.sentAt ?? 0)
    );
};

/** One block per calendar day, which is what the date separators hang off. */
export const groupMessagesByDay = (messages) =>
  messages.reduce((groups, message) => {
    const day = dayjs(message.sentAt).format('YYYY-MM-DD');
    const current = groups.at(-1);
    if (current?.day === day) current.messages.push(message);
    else groups.push({ day, date: message.sentAt, messages: [message] });
    return groups;
  }, []);

/**
 * Messages from one person within five minutes of each other render as one
 * run: one avatar, one name, tighter spacing. It is what makes a busy thread
 * readable.
 */
export const startsRun = (previous, message) =>
  !previous ||
  previous.senderId !== message.senderId ||
  message.sentAt - previous.sentAt > 5 * MINUTE ||
  Boolean(message.replyTo);

export const dayLabel = (timestamp, now = Date.now()) => {
  const day = dayjs(timestamp);
  const today = dayjs(now);
  if (day.isSame(today, 'day')) return 'Today';
  if (day.isSame(today.subtract(1, 'day'), 'day')) return 'Yesterday';
  if (day.isAfter(today.subtract(7, 'day'))) return day.format('dddd');
  return day.format('MMM D, YYYY');
};

/** The short time beside a conversation in the list. */
export const listTime = (timestamp, now = Date.now()) => {
  if (!timestamp) return '';
  const day = dayjs(timestamp);
  const today = dayjs(now);
  if (day.isSame(today, 'day')) return day.format('HH:mm');
  if (day.isSame(today.subtract(1, 'day'), 'day')) return 'Yesterday';
  if (day.isAfter(today.subtract(7, 'day'))) return day.format('ddd');
  return day.format('MMM D');
};

/** The preview line under a conversation name. */
export const previewText = (conversation, peopleById) => {
  const message = lastMessage(conversation);
  if (!message) return 'No messages yet';

  let body = message.text;
  if (message.deleted) body = 'Message deleted';
  else if (message.attachment) body = `📎 ${message.attachment.name}`;

  if (message.senderId === ME) return `You: ${body}`;
  if (conversation.type === 'group') {
    const first = peopleById[message.senderId]?.name.split(' ')[0];
    return first ? `${first}: ${body}` : body;
  }
  return body;
};
