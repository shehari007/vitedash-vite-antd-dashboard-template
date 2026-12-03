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
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import {
  CalendarOutlined,
  CheckSquareOutlined,
  DeleteOutlined,
  EditOutlined,
  FlagFilled,
  HolderOutlined,
  MessageOutlined,
  MoreOutlined,
  PlusOutlined,
  SearchOutlined,
  SwapOutlined,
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

const { Text } = Typography;

const hydrate = (tasks) =>
  tasks.map(({ dueInDays, ...task }) => ({
    ...task,
    due: dayjs().add(dueInDays, 'day').startOf('day').valueOf(),
  }));

const dueLabel = (due, done) => {
  const days = dayjs(due).diff(dayjs().startOf('day'), 'day');
  if (done) return { text: dayjs(due).format('MMM D'), tone: 'secondary' };
  if (days < 0) return { text: 'Overdue', tone: 'danger' };
  if (days === 0) return { text: 'Due today', tone: 'warning' };
  if (days === 1) return { text: 'Tomorrow', tone: 'warning' };
  return { text: dayjs(due).format('MMM D'), tone: 'secondary' };
};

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

      <Flex gap={8} wrap align="center" style={{ marginBottom: 16 }}>
        <Input
          allowClear
          prefix={<SearchOutlined style={{ opacity: 0.5 }} />}
          placeholder="Search tasks"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          style={{ width: 240 }}
          aria-label="Search tasks"
        />
        <Select
          allowClear
          placeholder="Anyone"
          value={assignee}
          onChange={setAssignee}
          style={{ width: 180 }}
          aria-label="Filter by assignee"
          options={KANBAN_TEAM.map((name) => ({ value: name, label: name }))}
        />
        <Select
          allowClear
          placeholder="Any priority"
          value={priority}
          onChange={setPriority}
          style={{ width: 150 }}
          aria-label="Filter by priority"
          options={Object.entries(KANBAN_PRIORITIES).map(([key, meta]) => ({
            value: key,
            label: meta.label,
          }))}
        />
        {filtersOn && (
          <Button
            type="link"
            onClick={() => {
              setQuery('');
              setAssignee(null);
              setPriority(null);
            }}
          >
            Clear filters
          </Button>
        )}
        <Avatar.Group max={{ count: 5 }} style={{ marginInlineStart: 'auto' }}>
          {KANBAN_TEAM.map((name) => (
            <Tooltip key={name} title={name}>
              <span>
                <UserAvatar name={name} size={30} />
              </span>
            </Tooltip>
          ))}
        </Avatar.Group>
      </Flex>

      <div className="kanban">
        {KANBAN_COLUMNS.map((column) => {
          const cards = visible.filter((task) => task.status === column.key);
          const total = tasks.filter((task) => task.status === column.key).length;
          const overLimit = column.limit && total > column.limit;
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
                <span className="vd-dot" style={{ background: column.color }} />
                <Text strong id={`kanban-${column.key}`}>
                  {column.title}
                </Text>
                <Tooltip
                  title={column.limit ? `Work in progress limit: ${column.limit}` : undefined}
                >
                  <Tag
                    variant="filled"
                    color={overLimit ? 'error' : 'default'}
                    style={{ marginInlineEnd: 0 }}
                  >
                    {column.limit ? `${total} / ${column.limit}` : total}
                  </Tag>
                </Tooltip>
                <Button
                  type="text"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => openEditor(null, column.key)}
                  aria-label={`Add a task to ${column.title}`}
                  style={{ marginInlineStart: 'auto' }}
                />
              </header>

              <div className="kanban-col__body">
                {cards.map((task) => {
                  const due = dueLabel(task.due, task.status === 'done');
                  const prio = KANBAN_PRIORITIES[task.priority];
                  return (
                    <Fragment key={task.id}>
                      {isOver && over.beforeId === task.id && <div className="kanban-drop-line" />}
                      <article
                        className={`kanban-card${dragId === task.id ? ' kanban-card--dragging' : ''}`}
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
                        <Flex justify="space-between" align="center" gap={8}>
                          <Tag color={KANBAN_TAGS[task.tag]} style={{ marginInlineEnd: 0 }}>
                            {task.tag}
                          </Tag>
                          <Flex align="center" gap={2}>
                            <Tooltip title={`${prio.label} priority`}>
                              <FlagFilled
                                style={{ color: prio.color }}
                                aria-label={`${prio.label} priority`}
                              />
                            </Tooltip>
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
                                icon={<MoreOutlined />}
                                aria-label={`Options for ${task.title}`}
                              />
                            </Dropdown>
                          </Flex>
                        </Flex>

                        <Text
                          strong
                          delete={task.status === 'done'}
                          type={task.status === 'done' ? 'secondary' : undefined}
                          style={{ display: 'block', margin: '10px 0 12px' }}
                        >
                          {task.title}
                        </Text>

                        <Flex justify="space-between" align="center" gap={8}>
                          <Avatar.Group max={{ count: 3 }} size={24}>
                            {task.assignees.map((name) => (
                              <Tooltip key={name} title={name}>
                                <span>
                                  <UserAvatar name={name} size={24} />
                                </span>
                              </Tooltip>
                            ))}
                          </Avatar.Group>
                          <Flex gap={10} align="center" className="kanban-card__meta">
                            {task.checklist && (
                              <span>
                                <CheckSquareOutlined /> {task.checklist[0]}/{task.checklist[1]}
                              </span>
                            )}
                            {task.comments > 0 && (
                              <span>
                                <MessageOutlined /> {task.comments}
                              </span>
                            )}
                            <Text type={due.tone} style={{ fontSize: 12 }}>
                              <CalendarOutlined /> {due.text}
                            </Text>
                          </Flex>
                        </Flex>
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
