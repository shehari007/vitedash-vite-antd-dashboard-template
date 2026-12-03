/**
 * Moving a card is the one piece of the board with real logic in it, so it
 * lives here as a pure function rather than inside a drop handler.
 *
 * Tasks are one flat array and their order in it is their order on the board.
 * Each column is just that array filtered by status, which means there is no
 * separate "position" field that can drift out of sync.
 */

/**
 * Move `id` into `status`, placing it before `beforeId`, or at the end of the
 * column when `beforeId` is null or belongs to another column.
 */
export const moveTask = (tasks, id, status, beforeId = null) => {
  const task = tasks.find((item) => item.id === id);
  if (!task || id === beforeId) return tasks;

  const rest = tasks.filter((item) => item.id !== id);
  const moved = { ...task, status };

  const target = beforeId ? rest.findIndex((item) => item.id === beforeId) : -1;
  if (target !== -1 && rest[target].status === status) {
    return [...rest.slice(0, target), moved, ...rest.slice(target)];
  }

  const last = rest.map((item) => item.status).lastIndexOf(status);
  if (last === -1) return [...rest, moved];
  return [...rest.slice(0, last + 1), moved, ...rest.slice(last + 1)];
};

export const filterTasks = (tasks, { query = '', assignee = null, priority = null } = {}) => {
  const term = query.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      (!term || task.title.toLowerCase().includes(term) || task.tag.toLowerCase().includes(term)) &&
      (!assignee || task.assignees.includes(assignee)) &&
      (!priority || task.priority === priority)
  );
};
