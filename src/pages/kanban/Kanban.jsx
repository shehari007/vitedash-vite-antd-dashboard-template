import { Fragment, useMemo, useState } from 'react';
import {
  App,
  Avatar,
  Button,
  DatePicker,
  Dropdown,
  Flex,
  Form,
  Input,
  Modal,
  Select,
  Tooltip,
} from 'antd';
import {
  CalendarOutlined,
  CheckCircleFilled,
  CheckSquareOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  FilterOutlined,
  FlagFilled,
  FlagOutlined,
  HolderOutlined,
  InboxOutlined,
  MessageOutlined,
  MoreOutlined,
  PlusOutlined,
  SearchOutlined,
  SwapOutlined,
  UserOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import UserAvatar from '@/components/UserAvatar';
import {
  KANBAN_COLUMNS,
  KANBAN_PRIORITIES,
  KANBAN_TAGS,
  KANBAN_TASKS,
  KANBAN_TEAM,
} from '@/data/kanban';
import { filterTasks, moveTask } from './kanbanModel';
import './kanban.css';

const hydrate = (tasks) =>
  tasks.map(({ dueInDays, ...task }) => ({
    ...task,
    due: dayjs().add(dueInDays, 'day').startOf('day').valueOf(),
  }));

/** `tone` is a vd-tone name when the date needs attention, otherwise null. */
const dueLabel = (due, done) => {
  const days = dayjs(due).diff(dayjs().startOf('day'), 'day');
  if (done) return { text: dayjs(due).format('MMM D'), tone: null };
  if (days < 0) return { text: 'Overdue', tone: 'red' };
  if (days === 0) return { text: 'Due today', tone: 'amber' };
  if (days === 1) return { text: 'Tomorrow', tone: 'amber' };
  return { text: dayjs(due).format('MMM D'), tone: null };
};

/* The data names antd preset colours. Map them onto the shared tone palette so
   tags stay readable in dark mode too. */
const TAG_TONES = {
  magenta: 'pink',
  blue: 'blue',
  gold: 'amber',
  purple: 'violet',
  green: 'green',
  cyan: 'cyan',
};
const tagTone = (tag) => TAG_TONES[KANBAN_TAGS[tag]] || 'gray';

const PRIORITY_TONES = { urgent: 'red', high: 'amber', medium: 'blue', low: 'gray' };

/**
 * A Kanban board with native HTML drag and drop, and no library behind it.
 *
 * Native drag and drop does nothing for keyboard or touch users, so every card
 * also has a menu with "Move to" entries. That menu is the accessible path,
 * not an afterthought: the board is fully usable without a mouse.
 */
const Kanban = () => {
  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const [form] = Form.useForm();

  const [tasks, setTasks] = useState(() => hydrate(KANBAN_TASKS));
  const [query, setQuery] = useState('');
  const [assignee, setAssignee] = useState(null);
  const [priority, setPriority] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);
  const [editor, setEditor] = useState(null);

  const visible = useMemo(
    () => filterTasks(tasks, { query, assignee, priority }),
    [tasks, query, assignee, priority]
  );

  const move = (id, status, beforeId = null) =>
    setTasks((list) => moveTask(list, id, status, beforeId));

  const endDrag = () => {
    setDragId(null);
    setOver(null);
  };

  const onCardDragOver = (event, task) => {
    event.preventDefault();
    event.stopPropagation();
    // Top half of a card drops before it, bottom half drops after it.
    const box = event.currentTarget.getBoundingClientRect();
    const after = event.clientY > box.top + box.height / 2;
    const column = visible.filter((item) => item.status === task.status);
    const next = column[column.indexOf(task) + 1];
    const beforeId = after ? (next?.id ?? null) : task.id;
    if (over?.status !== task.status || over?.beforeId !== beforeId) {
      setOver({ status: task.status, beforeId });
    }
  };

  const onDrop = (event, status) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || dragId;
    if (id) move(id, status, over?.status === status ? over.beforeId : null);
    endDrag();
  };

  const openEditor = (task = null, status = 'backlog') => {
    setEditor({ task, status });
  };

  const save = async () => {
    const values = await form.validateFields();
    const patch = {
      ...values,
      due: values.due ? values.due.startOf('day').valueOf() : dayjs().valueOf(),
    };
    if (editor.task) {
      setTasks((list) =>
        list.map((item) => (item.id === editor.task.id ? { ...item, ...patch } : item))
      );
      message.success('Task updated');
    } else {
      setTasks((list) => [...list, { id: `k-${Date.now()}`, comments: 0, ...patch }]);
      message.success('Task added');
    }
    setEditor(null);
  };

  const remove = (task) =>
    modal.confirm({
      title: 'Delete this task?',
      content: task.title,
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => setTasks((list) => list.filter((item) => item.id !== task.id)),
    });

  const filtersOn = Boolean(query || assignee || priority);

  return (
    <>
      <PageHeader
        title={t('page.kanban.title')}
        subtitle={t('page.kanban.subtitle')}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openEditor()}>
            New task
          </Button>
        }
      />

      <div className="kanban-toolbar">
        <Input
          allowClear
          prefix={<SearchOutlined style={{ color: 'var(--vd-text-3)' }} />}
          placeholder="Search tasks"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="kanban-toolbar__search"
          aria-label="Search tasks"
        />
        <Select
          allowClear
          placeholder="Anyone"
          value={assignee}
          onChange={setAssignee}
          className="kanban-toolbar__select"
          aria-label="Filter by assignee"
          prefix={<UserOutlined style={{ color: 'var(--vd-text-3)' }} />}
          options={KANBAN_TEAM.map((name) => ({ value: name, label: name }))}
        />
        <Select
          allowClear
          placeholder="Any priority"
          value={priority}
          onChange={setPriority}
          className="kanban-toolbar__select"
          aria-label="Filter by priority"
          prefix={<FlagOutlined style={{ color: 'var(--vd-text-3)' }} />}
          options={Object.entries(KANBAN_PRIORITIES).map(([key, meta]) => ({
            value: key,
            label: meta.label,
          }))}
        />
        {filtersOn && (
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={() => {
              setQuery('');
              setAssignee(null);
              setPriority(null);
            }}
          >
            Clear
          </Button>
        )}
        <div className="kanban-toolbar__team">
          <span className="kanban-toolbar__team-label">Team</span>
          <Avatar.Group max={{ count: 5 }}>
            {KANBAN_TEAM.map((name) => (
              <Tooltip key={name} title={name}>
                <span>
                  <UserAvatar name={name} size={28} />
                </span>
              </Tooltip>
            ))}
          </Avatar.Group>
        </div>
      </div>

      <div className="kanban">
        {KANBAN_COLUMNS.map((column) => {
          const cards = visible.filter((task) => task.status === column.key);
          const total = tasks.filter((task) => task.status === column.key).length;
          const overLimit = Boolean(column.limit) && total > column.limit;
          const atLimit = Boolean(column.limit) && total === column.limit;
          const isOver = dragId && over?.status === column.key;

          return (
            <section
              key={column.key}
              className={`kanban-col${isOver ? ' kanban-col--over' : ''}`}
              aria-labelledby={`kanban-${column.key}`}
              onDragOver={(event) => {
                event.preventDefault();
                if (over?.status !== column.key || over?.beforeId) {
                  setOver({ status: column.key, beforeId: null });
                }
              }}
              onDrop={(event) => onDrop(event, column.key)}
            >
              <header className="kanban-col__head">
                <span className="kanban-col__dot" style={{ background: column.color }} />
                <h2 className="kanban-col__title" id={`kanban-${column.key}`}>
                  {column.title}
                </h2>
                <Tooltip
                  title={
                    column.limit
                      ? `${total} of ${column.limit} allowed in progress${overLimit ? ', over the limit' : ''}`
                      : `${total} tasks`
                  }
                >
                  <span
                    className={`kanban-count${overLimit ? ' vd-tone--red' : atLimit ? ' vd-tone--amber' : ''}`}
                  >
                    {overLimit && <WarningOutlined aria-hidden="true" />}
                    {column.limit ? `${total} / ${column.limit}` : total}
                  </span>
                </Tooltip>
                <Tooltip title={`Add to ${column.title}`}>
                  <Button
                    type="text"
                    size="small"
                    icon={<PlusOutlined />}
                    onClick={() => openEditor(null, column.key)}
                    aria-label={`Add a task to ${column.title}`}
                    className="kanban-col__add"
                  />
                </Tooltip>
                {column.limit && (
                  <span
                    className={`kanban-wip${overLimit ? ' kanban-wip--over' : atLimit ? ' kanban-wip--full' : ''}`}
                    aria-hidden="true"
                  >
                    <span style={{ width: `${Math.min(100, (total / column.limit) * 100)}%` }} />
                  </span>
                )}
              </header>

              <div className="kanban-col__body">
                {cards.map((task) => {
                  const done = task.status === 'done';
                  const due = dueLabel(task.due, done);
                  const prio = KANBAN_PRIORITIES[task.priority];
                  return (
                    <Fragment key={task.id}>
                      {isOver && over.beforeId === task.id && <div className="kanban-drop-line" />}
                      <article
                        className={`kanban-card${dragId === task.id ? ' kanban-card--dragging' : ''}${done ? ' kanban-card--done' : ''}`}
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData('text/plain', task.id);
                          event.dataTransfer.effectAllowed = 'move';
                          setDragId(task.id);
                        }}
                        onDragEnd={endDrag}
                        onDragOver={(event) => onCardDragOver(event, task)}
                        aria-label={task.title}
                      >
                        <div className="kanban-card__top">
                          <span className="kanban-pill kanban-tag">
                            <span
                              className={`kanban-tag__dot vd-tone--${tagTone(task.tag)}`}
                              aria-hidden="true"
                            />
                            {task.tag}
                          </span>
                          <span
                            className={`kanban-pill vd-tone--${PRIORITY_TONES[task.priority] || 'gray'}`}
                          >
                            <FlagFilled aria-hidden="true" />
                            {prio.label}
                            <span className="vd-visually-hidden"> priority</span>
                          </span>
                          <Dropdown
                            trigger={['click']}
                            placement="bottomRight"
                            menu={{
                              items: [
                                {
                                  key: 'edit',
                                  icon: <EditOutlined />,
                                  label: 'Edit',
                                  onClick: () => openEditor(task),
                                },
                                {
                                  key: 'move',
                                  icon: <SwapOutlined />,
                                  label: 'Move to',
                                  children: KANBAN_COLUMNS.filter(
                                    (target) => target.key !== task.status
                                  ).map((target) => ({
                                    key: `move-${target.key}`,
                                    label: target.title,
                                    onClick: () => move(task.id, target.key),
                                  })),
                                },
                                { type: 'divider' },
                                {
                                  key: 'delete',
                                  icon: <DeleteOutlined />,
                                  label: 'Delete',
                                  danger: true,
                                  onClick: () => remove(task),
                                },
                              ],
                            }}
                          >
                            <Button
                              type="text"
                              size="small"
                              className="kanban-card__menu"
                              icon={<MoreOutlined />}
                              aria-label={`Options for ${task.title}`}
                            />
                          </Dropdown>
                        </div>

                        <p
                          className={`kanban-card__title${done ? ' kanban-card__title--done' : ''}`}
                        >
                          {done && (
                            <CheckCircleFilled className="kanban-card__done" aria-label="Done" />
                          )}
                          {task.title}
                        </p>

                        {task.checklist && (
                          <div className="kanban-checklist">
                            <span className="kanban-checklist__bar" aria-hidden="true">
                              <span
                                className={
                                  task.checklist[0] === task.checklist[1]
                                    ? 'kanban-checklist__fill--done'
                                    : undefined
                                }
                                style={{
                                  width: `${(task.checklist[0] / Math.max(1, task.checklist[1])) * 100}%`,
                                }}
                              />
                            </span>
                            <span className="kanban-checklist__label">
                              <CheckSquareOutlined aria-hidden="true" /> {task.checklist[0]}/
                              {task.checklist[1]}
                              <span className="vd-visually-hidden"> checklist items done</span>
                            </span>
                          </div>
                        )}

                        <div className="kanban-card__foot">
                          {task.assignees.length > 0 ? (
                            <Avatar.Group max={{ count: 3 }} size={24}>
                              {task.assignees.map((name) => (
                                <Tooltip key={name} title={name}>
                                  <span>
                                    <UserAvatar name={name} size={24} />
                                  </span>
                                </Tooltip>
                              ))}
                            </Avatar.Group>
                          ) : (
                            <span className="kanban-card__unassigned">Unassigned</span>
                          )}
                          <div className="kanban-card__meta">
                            {task.comments > 0 && (
                              <span>
                                <MessageOutlined aria-hidden="true" /> {task.comments}
                                <span className="vd-visually-hidden"> comments</span>
                              </span>
                            )}
                            <span
                              className={
                                due.tone ? `kanban-due vd-tone--${due.tone}` : 'kanban-due'
                              }
                            >
                              <CalendarOutlined aria-hidden="true" /> {due.text}
                            </span>
                          </div>
                        </div>
                        <HolderOutlined className="kanban-card__grip" aria-hidden="true" />
                      </article>
                    </Fragment>
                  );
                })}

                {isOver && !over.beforeId && cards.length > 0 && (
                  <div className="kanban-drop-line" />
                )}

                {cards.length === 0 && (
                  <div className="kanban-col__empty">
                    {filtersOn ? (
                      <FilterOutlined aria-hidden="true" />
                    ) : (
                      <InboxOutlined aria-hidden="true" />
                    )}
                    {filtersOn ? 'No tasks match the filters' : 'Drop a card here'}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <Modal
        title={editor?.task ? 'Edit task' : 'New task'}
        open={Boolean(editor)}
        onCancel={() => setEditor(null)}
        onOk={save}
        okText={editor?.task ? 'Save' : 'Add task'}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          preserve={false}
          initialValues={
            editor?.task
              ? { ...editor.task, due: dayjs(editor.task.due) }
              : {
                  status: editor?.status || 'backlog',
                  priority: 'medium',
                  tag: 'Engineering',
                  assignees: [],
                  due: dayjs().add(7, 'day'),
                }
          }
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, whitespace: true, message: 'Give the task a title.' }]}
          >
            <Input placeholder="What needs doing?" />
          </Form.Item>
          <Flex gap={12} wrap>
            <Form.Item label="Column" name="status" style={{ flex: '1 1 160px' }}>
              <Select
                options={KANBAN_COLUMNS.map((column) => ({
                  value: column.key,
                  label: column.title,
                }))}
              />
            </Form.Item>
            <Form.Item label="Priority" name="priority" style={{ flex: '1 1 160px' }}>
              <Select
                options={Object.entries(KANBAN_PRIORITIES).map(([key, meta]) => ({
                  value: key,
                  label: meta.label,
                }))}
              />
            </Form.Item>
          </Flex>
          <Flex gap={12} wrap>
            <Form.Item label="Tag" name="tag" style={{ flex: '1 1 160px' }}>
              <Select
                options={Object.keys(KANBAN_TAGS).map((tag) => ({ value: tag, label: tag }))}
              />
            </Form.Item>
            <Form.Item label="Due date" name="due" style={{ flex: '1 1 160px' }}>
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Flex>
          <Form.Item label="Assignees" name="assignees">
            <Select
              mode="multiple"
              placeholder="Unassigned"
              options={KANBAN_TEAM.map((name) => ({ value: name, label: name }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Kanban;
