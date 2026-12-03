import { useMemo, useState } from 'react';
import {
  App,
  Badge,
  Button,
  Calendar as AntCalendar,
  Card,
  Col,
  DatePicker,
  Flex,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  TimePicker,
  Typography,
} from 'antd';
import { ClockCircleOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import './calendar.css';

const { Text } = Typography;

const EVENT_TYPES = {
  meeting: { label: 'Meeting', status: 'processing', color: '#1677ff' },
  deadline: { label: 'Deadline', status: 'error', color: '#ff4d4f' },
  launch: { label: 'Launch', status: 'success', color: '#52c41a' },
  personal: { label: 'Personal', status: 'warning', color: '#faad14' },
};

const DATE = 'YYYY-MM-DD';

/** Offsets from today, so the calendar is never empty in the month it opens on. */
const SEED = [
  { offset: 0, time: '09:30', title: 'Daily standup', type: 'meeting' },
  { offset: 0, time: '15:00', title: 'Design review', type: 'meeting' },
  { offset: 1, time: '11:00', title: 'Client renewal call', type: 'meeting' },
  { offset: 2, time: '17:00', title: 'Q4 report due', type: 'deadline' },
  { offset: 4, time: '10:00', title: 'Sprint demo', type: 'meeting' },
  { offset: 6, time: '09:00', title: 'Product launch', type: 'launch' },
  { offset: 9, time: '13:00', title: 'Dentist', type: 'personal' },
  { offset: 12, time: '23:00', title: 'Server maintenance window', type: 'deadline' },
  { offset: -2, time: '14:00', title: 'Hiring panel', type: 'meeting' },
  { offset: -5, time: '10:30', title: 'Roadmap workshop', type: 'meeting' },
];

const seedEvents = () =>
  SEED.map((item, index) => ({
    id: `ev-${index}`,
    title: item.title,
    type: item.type,
    time: item.time,
    date: dayjs().add(item.offset, 'day').format(DATE),
  }));

const byTime = (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

const Calendar = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [events, setEvents] = useState(seedEvents);
  const [selected, setSelected] = useState(() => dayjs());
  const [modalOpen, setModalOpen] = useState(false);

  const byDate = useMemo(() => {
    const map = {};
    events.forEach((event) => {
      map[event.date] = [...(map[event.date] || []), event].sort(byTime);
    });
    return map;
  }, [events]);

  const dayEvents = byDate[selected.format(DATE)] || [];
  const today = dayjs().format(DATE);
  const horizon = dayjs().add(14, 'day').format(DATE);
  const upcoming = events
    .filter((event) => event.date >= today && event.date <= horizon)
    .sort(byTime);

  const cellRender = (value, info) => {
    if (info.type !== 'date') return info.originNode;
    const items = byDate[value.format(DATE)];
    if (!items) return null;
    return (
      <ul className="vd-plain-list calendar-cell">
        {items.slice(0, 2).map((item) => (
          <li key={item.id}>
            <Badge status={EVENT_TYPES[item.type].status} text={item.title} />
          </li>
        ))}
        {items.length > 2 && (
          <li>
            <Text type="secondary" style={{ fontSize: 12 }}>
              +{items.length - 2} more
            </Text>
          </li>
        )}
      </ul>
    );
  };

  const addEvent = async () => {
    const values = await form.validateFields();
    setEvents((list) => [
      ...list,
      {
        id: `ev-${Date.now()}`,
        title: values.title.trim(),
        type: values.type,
        date: values.date.format(DATE),
        time: values.time.format('HH:mm'),
      },
    ]);
    setSelected(values.date);
    setModalOpen(false);
    message.success('Event added');
  };

  const renderEvent = (event, showDate = false) => (
    <li key={event.id} className="calendar-event">
      <span className="calendar-event__bar" style={{ background: EVENT_TYPES[event.type].color }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Text strong style={{ display: 'block' }}>
          {event.title}
        </Text>
        <Text type="secondary" style={{ fontSize: 12 }}>
          <ClockCircleOutlined /> {showDate ? `${dayjs(event.date).format('ddd, MMM D')} at ` : ''}
          {event.time} · {EVENT_TYPES[event.type].label}
        </Text>
      </div>
      <Popconfirm
        title="Delete this event?"
        okText="Delete"
        okButtonProps={{ danger: true }}
        onConfirm={() => setEvents((list) => list.filter((item) => item.id !== event.id))}
      >
        <Button
          type="text"
          size="small"
          icon={<DeleteOutlined />}
          aria-label={`Delete ${event.title}`}
        />
      </Popconfirm>
    </li>
  );

  return (
    <>
      <PageHeader
        title={t('page.calendar.title')}
        subtitle={t('page.calendar.subtitle')}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            New event
          </Button>
        }
      />

      <Row gutter={[16, 16]} align="stretch">
        <Col xs={24} xl={16}>
          <Card style={{ height: '100%' }}>
            <AntCalendar
              value={selected}
              cellRender={cellRender}
              // The selected day also becomes the default date for a new event.
              onSelect={(date) => setSelected(date)}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Flex vertical gap={16} style={{ height: '100%' }}>
            <Card
              title={selected.isSame(dayjs(), 'day') ? 'Today' : selected.format('dddd, MMM D')}
              extra={
                <Button size="small" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                  Add
                </Button>
              }
            >
              {dayEvents.length === 0 ? (
                <EmptyState
                  title="Nothing scheduled"
                  description="Enjoy the quiet, or add an event."
                />
              ) : (
                <ul className="vd-plain-list">{dayEvents.map((event) => renderEvent(event))}</ul>
              )}
            </Card>
            <Card title="Next two weeks" style={{ flex: 1 }}>
              {upcoming.length === 0 ? (
                <EmptyState title="All clear" description="No events in the next 14 days." />
              ) : (
                <ul className="vd-plain-list">
                  {upcoming.map((event) => renderEvent(event, true))}
                </ul>
              )}
            </Card>
          </Flex>
        </Col>
      </Row>

      <Modal
        title="New event"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={addEvent}
        okText="Add event"
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          preserve={false}
          initialValues={{
            date: selected,
            time: dayjs().add(1, 'hour').startOf('hour'),
            type: 'meeting',
          }}
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, whitespace: true, message: 'Give the event a title.' }]}
          >
            <Input placeholder="For example, Sprint planning" />
          </Form.Item>
          <Flex gap={12} wrap>
            <Form.Item
              label="Date"
              name="date"
              rules={[{ required: true }]}
              style={{ flex: '1 1 160px' }}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="Time"
              name="time"
              rules={[{ required: true }]}
              style={{ flex: '1 1 120px' }}
            >
              <TimePicker format="HH:mm" minuteStep={15} style={{ width: '100%' }} />
            </Form.Item>
          </Flex>
          <Form.Item label="Type" name="type">
            <Select
              options={Object.entries(EVENT_TYPES).map(([key, meta]) => ({
                value: key,
                label: <Badge color={meta.color} text={meta.label} />,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Calendar;
