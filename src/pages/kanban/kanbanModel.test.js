import { describe, expect, it } from 'vitest';
import { filterTasks, moveTask } from './kanbanModel';

const tasks = [
  {
    id: 'a',
    status: 'todo',
    title: 'Write docs',
    tag: 'Ops',
    priority: 'low',
    assignees: ['Emma'],
  },
  {
    id: 'b',
    status: 'todo',
    title: 'Fix bug',
    tag: 'Engineering',
    priority: 'high',
    assignees: [],
  },
  {
    id: 'c',
    status: 'done',
    title: 'Ship it',
    tag: 'Engineering',
    priority: 'high',
    assignees: ['Liam'],
  },
];

const column = (list, status) =>
  list.filter((task) => task.status === status).map((task) => task.id);

describe('moveTask', () => {
  it('moves a card to the end of another column', () => {
    const moved = moveTask(tasks, 'a', 'done');
    expect(column(moved, 'todo')).toEqual(['b']);
    expect(column(moved, 'done')).toEqual(['c', 'a']);
  });

  it('drops a card before a specific card', () => {
    expect(column(moveTask(tasks, 'a', 'done', 'c'), 'done')).toEqual(['a', 'c']);
  });

  it('reorders within the same column', () => {
    expect(column(moveTask(tasks, 'b', 'todo', 'a'), 'todo')).toEqual(['b', 'a']);
  });

  it('moves into an empty column', () => {
    expect(column(moveTask(tasks, 'b', 'review'), 'review')).toEqual(['b']);
  });

  it('ignores a "before" card from a different column', () => {
    expect(column(moveTask(tasks, 'a', 'done', 'b'), 'done')).toEqual(['c', 'a']);
  });

  it('is a no op for an unknown id or dropping a card on itself', () => {
    expect(moveTask(tasks, 'zzz', 'done')).toBe(tasks);
    expect(moveTask(tasks, 'a', 'todo', 'a')).toBe(tasks);
  });
});

describe('filterTasks', () => {
  it('combines search, assignee, and priority', () => {
    expect(filterTasks(tasks, { query: 'engineering' }).map((task) => task.id)).toEqual(['b', 'c']);
    expect(filterTasks(tasks, { assignee: 'Liam' }).map((task) => task.id)).toEqual(['c']);
    expect(filterTasks(tasks, { priority: 'high', query: 'fix' }).map((task) => task.id)).toEqual([
      'b',
    ]);
  });
});
