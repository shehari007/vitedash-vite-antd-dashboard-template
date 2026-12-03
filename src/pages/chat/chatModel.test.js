import { describe, expect, it } from 'vitest';
import { ME } from '@/data/chat';
import {
  chatReducer,
  dayLabel,
  groupMessagesByDay,
  initChatState,
  previewText,
  selectConversations,
  startsRun,
  toggleReaction,
} from './chatModel';

const NOW = new Date('2026-12-03T12:00:00').getTime();
const people = {
  emma: { id: 'emma', name: 'Emma Wilson' },
  liam: { id: 'liam', name: 'Liam Carter' },
};

const fixture = () =>
  initChatState({
    now: NOW,
    conversations: [
      {
        id: 'c-emma',
        type: 'direct',
        memberIds: ['emma'],
        pinned: false,
        muted: false,
        unread: 2,
        messages: [
          { id: 'a', senderId: 'emma', text: 'Hello', minutesAgo: 30 },
          { id: 'b', senderId: ME, text: 'Hi there', minutesAgo: 20 },
        ],
      },
      {
        id: 'c-team',
        type: 'group',
        name: 'Team',
        memberIds: ['emma', 'liam'],
        pinned: true,
        muted: false,
        unread: 0,
        messages: [{ id: 'c', senderId: 'liam', text: 'Invoice export is live', minutesAgo: 600 }],
      },
    ],
  });

const conversation = (state, id) => state.conversations.find((item) => item.id === id);

describe('chatReducer', () => {
  it('turns minutesAgo into real timestamps', () => {
    const state = fixture();
    expect(conversation(state, 'c-emma').messages[0].sentAt).toBe(NOW - 30 * 60000);
  });

  it('opens on the first conversation, already read', () => {
    const state = fixture();
    expect(state.activeId).toBe('c-emma');
    expect(conversation(state, 'c-emma').unread).toBe(0);
  });

  it('clears the unread count when a conversation is opened', () => {
    let state = chatReducer(fixture(), { type: 'markUnread', id: 'c-team' });
    expect(conversation(state, 'c-team').unread).toBe(1);
    state = chatReducer(state, { type: 'select', id: 'c-team' });
    expect(state.activeId).toBe('c-team');
    expect(conversation(state, 'c-team').unread).toBe(0);
  });

  it('appends a sent message as sent, not yet read', () => {
    const state = chatReducer(fixture(), {
      type: 'send',
      conversationId: 'c-emma',
      message: { id: 'new', text: 'Ping', sentAt: NOW },
    });
    const last = conversation(state, 'c-emma').messages.at(-1);
    expect(last).toMatchObject({ id: 'new', senderId: ME, status: 'sent', reactions: [] });
  });

  it('marks earlier messages read when a reply arrives', () => {
    let state = chatReducer(fixture(), { type: 'select', id: 'c-emma' });
    state = chatReducer(state, {
      type: 'send',
      conversationId: 'c-emma',
      message: { id: 'q', text: 'Ping', sentAt: NOW },
    });
    state = chatReducer(state, {
      type: 'receive',
      conversationId: 'c-emma',
      message: { id: 'r', senderId: 'emma', text: 'Pong', sentAt: NOW + 1 },
    });
    const messages = conversation(state, 'c-emma').messages;
    expect(messages.find((item) => item.id === 'q').status).toBe('read');
    expect(conversation(state, 'c-emma').unread).toBe(0);
  });

  it('counts a reply as unread when the conversation is not open', () => {
    const state = chatReducer(fixture(), {
      type: 'receive',
      conversationId: 'c-team',
      message: { id: 'r', senderId: 'liam', text: 'Hey', sentAt: NOW },
    });
    expect(conversation(state, 'c-team').unread).toBe(1);
  });

  it('only lets you edit and delete your own messages', () => {
    let state = chatReducer(fixture(), {
      type: 'edit',
      conversationId: 'c-emma',
      messageId: 'a',
      text: 'Hacked',
    });
    expect(conversation(state, 'c-emma').messages[0].text).toBe('Hello');

    state = chatReducer(state, {
      type: 'edit',
      conversationId: 'c-emma',
      messageId: 'b',
      text: 'Hey',
    });
    expect(conversation(state, 'c-emma').messages[1]).toMatchObject({ text: 'Hey', edited: true });

    state = chatReducer(state, { type: 'delete', conversationId: 'c-emma', messageId: 'b' });
    expect(conversation(state, 'c-emma').messages[1]).toMatchObject({ text: '', deleted: true });
  });

  it('reuses an existing direct conversation instead of starting a duplicate', () => {
    const state = chatReducer(fixture(), { type: 'start', personId: 'emma' });
    expect(state.conversations).toHaveLength(2);
    expect(state.activeId).toBe('c-emma');
  });

  it('creates a new conversation for someone you have not messaged', () => {
    const state = chatReducer(fixture(), { type: 'start', personId: 'liam' });
    expect(state.conversations).toHaveLength(3);
    expect(state.activeId).toBe('c-liam');
  });

  it('moves the selection on when the open conversation is removed', () => {
    let state = chatReducer(fixture(), { type: 'select', id: 'c-team' });
    state = chatReducer(state, { type: 'remove', id: 'c-team' });
    expect(state.activeId).toBe('c-emma');
  });
});

describe('toggleReaction', () => {
  it('adds, joins, and removes a reaction', () => {
    let reactions = toggleReaction([], '👍', ME);
    expect(reactions).toEqual([{ emoji: '👍', by: [ME] }]);
    reactions = toggleReaction(reactions, '👍', 'emma');
    expect(reactions[0].by).toEqual([ME, 'emma']);
    reactions = toggleReaction(reactions, '👍', ME);
    expect(reactions[0].by).toEqual(['emma']);
    reactions = toggleReaction(reactions, '👍', 'emma');
    expect(reactions).toEqual([]);
  });
});

describe('selectConversations', () => {
  it('puts pinned conversations first, then the most recent', () => {
    const ids = selectConversations(fixture().conversations, { peopleById: people }).map(
      (item) => item.id
    );
    expect(ids).toEqual(['c-team', 'c-emma']);
  });

  it('searches message text as well as names', () => {
    const result = selectConversations(fixture().conversations, {
      query: 'invoice',
      peopleById: people,
    });
    expect(result.map((item) => item.id)).toEqual(['c-team']);
  });

  it('filters to unread and to groups', () => {
    const { conversations } = chatReducer(fixture(), {
      type: 'receive',
      conversationId: 'c-team',
      message: { id: 'r', senderId: 'liam', text: 'Hey', sentAt: NOW },
    });
    const unread = selectConversations(conversations, { filter: 'unread', peopleById: people });
    expect(unread.map((item) => item.id)).toEqual(['c-team']);
    const groups = selectConversations(conversations, { filter: 'groups', peopleById: people });
    expect(groups.map((item) => item.id)).toEqual(['c-team']);
  });
});

describe('display helpers', () => {
  it('labels today and yesterday by name', () => {
    expect(dayLabel(NOW - 60000, NOW)).toBe('Today');
    expect(dayLabel(NOW - 24 * 3600000, NOW)).toBe('Yesterday');
  });

  it('groups messages by calendar day', () => {
    const groups = groupMessagesByDay([
      { id: 1, sentAt: NOW - 25 * 3600000 },
      { id: 2, sentAt: NOW - 60000 },
      { id: 3, sentAt: NOW },
    ]);
    expect(groups.map((group) => group.messages.length)).toEqual([1, 2]);
  });

  it('starts a new run when the sender changes or five minutes pass', () => {
    const first = { senderId: 'emma', sentAt: NOW };
    expect(startsRun(undefined, first)).toBe(true);
    expect(startsRun(first, { senderId: 'emma', sentAt: NOW + 60000 })).toBe(false);
    expect(startsRun(first, { senderId: 'liam', sentAt: NOW + 60000 })).toBe(true);
    expect(startsRun(first, { senderId: 'emma', sentAt: NOW + 6 * 60000 })).toBe(true);
  });

  it('prefixes the preview with the sender', () => {
    const { conversations } = fixture();
    expect(previewText(conversations[0], people)).toBe('You: Hi there');
    expect(previewText(conversations[1], people)).toBe('Liam: Invoice export is live');
  });
});
