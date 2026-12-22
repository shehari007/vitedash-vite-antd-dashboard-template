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
  Segmented,
  Select,
  TimePicker,
  Tooltip,
} from 'antd';
import {
  CalendarOutlined,
  DeleteOutlined,
  LeftOutlined,
  PlusOutlined,
  RightOutlined,
  ScheduleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import './calendar.css';

/* `tone` picks the shared vd-tone pair for chips and pills, so every event
   type stays readable in light and dark. `color` is the solid swatch used in
   the type picker. */
const EVENT_TYPES = {
  meeting: { label: 'Meeting', tone: 'blue', color: '#3e63dd' },
  deadline: { label: 'Deadline', tone: 'red', color: '#e5484d' },
  launch: { label: 'Launch', tone: 'green', color: '#30a46c' },
  personal: { label: 'Personal', tone: 'amber', color: '#f5a524' },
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

/** "Today", "Tomorrow", or "Thu, Dec 24" for an agenda day heading. */
const dayHeading = (date) => {
  const day = dayjs(date);
  if (day.isSame(dayjs(), 'day')) return 'Today';
  if (day.isSame(dayjs().add(1, 'day'), 'day')) return 'Tomorrow';
  return day.format('ddd, MMM D');
};

/**
 * The calendar's own toolbar: today, previous and next, the period title, and
 * the month or year switch. Replaces antd's default pair of
 * selects, which read like a form rather than a calendar.
 */
const CalendarToolbar = ({ value, type, onChange, onTypeChange }) => {
  const unit = type === 'year' ? 'year' : 'month';
  return (
    <div className="calendar-toolbar">
      <div className="calendar-toolbar__nav">
        <Button onClick={() => onChange(dayjs())}>Today</Button>
        <div className="calendar-toolbar__arrows">
          <Tooltip title={`Previous ${unit}`}>
            <Button
              type="text"
              icon={<LeftOutlined />}
              onClick={() => onChange(value.subtract(1, unit))}
              aria-label={`Previous ${unit}`}
            />
          </Tooltip>
          <Tooltip title={`Next ${unit}`}>
            <Button
              type="text"
              icon={<RightOutlined />}
              onClick={() => onChange(value.add(1, unit))}
              aria-label={`Next ${unit}`}
            />
          </Tooltip>
        </div>
        <h2 className="calendar-toolbar__title" aria-live="polite">
          {type === 'year' ? value.format('YYYY') : value.format('MMMM YYYY')}
        </h2>
      </div>
      <div className="calendar-toolbar__end">
        <Segmented
          value={type}
          onChange={onTypeChange}
          options={[
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year' },
          ]}
          aria-label="Calendar view"
        />
      </div>
    </div>
  );
};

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
    if (info.type === 'month') {
      // Year view: how busy each month is.
      const key = value.format('YYYY-MM');
      const count = events.filter((event) => event.date.startsWith(key)).length;
      if (!count) return null;
      return (
        <span className="calendar-month-count vd-tone--blue">
          {count} event{count > 1 ? 's' : ''}
        </span>
      );
    }
    if (info.type !== 'date') return info.originNode;
    const items = byDate[value.format(DATE)];
    if (!items) return null;
    return (
      <ul className="vd-plain-list calendar-cell">
        {items.slice(0, 2).map((item) => (
          <li
            key={item.id}
            className={`calendar-chip vd-tone--${EVENT_TYPES[item.type].tone}`}
            title={`${item.time} ${item.title}`}
          >
            <span className={`calendar-chip__dot calendar-bar--${item.type}`} aria-hidden="true" />
            <span className="calendar-chip__time">{item.time}</span>
            <span className="calendar-chip__title">{item.title}</span>
          </li>
        ))}
        {items.length > 2 && <li className="calendar-cell__more">+{items.length - 2} more</li>}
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

  const renderEvent = (event) => (
    <li key={event.id} className="calendar-event">
      <span className="calendar-event__time">{event.time}</span>
      <span className={`calendar-event__bar calendar-bar--${event.type}`} aria-hidden="true" />
      <div className="calendar-event__main">
        <span className="calendar-event__title">{event.title}</span>
        <span className={`calendar-pill vd-tone--${EVENT_TYPES[event.type].tone}`}>
          {EVENT_TYPES[event.type].label}
        </span>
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
          className="calendar-event__delete"
          icon={<DeleteOutlined />}
          aria-label={`Delete ${event.title}`}
        />
      </Popconfirm>
    </li>
  );

  // The next two weeks, grouped under one heading per day.
  const upcomingDays = upcoming.reduce((days, event) => {
    const last = days[days.length - 1];
    if (last?.date === event.date) last.events.push(event);
    else days.push({ date: event.date, events: [event] });
    return days;
  }, []);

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
          <Card className="calendar-board">
            <AntCalendar
              value={selected}
              cellRender={cellRender}
              headerRender={(props) => <CalendarToolbar {...props} />}
              // The selected day also becomes the default date for a new event.
              onSelect={(date) => setSelected(date)}
            />
            <ul className="vd-plain-list calendar-legend" aria-label="Event types">
              {Object.entries(EVENT_TYPES).map(([key, meta]) => (
                <li key={key}>
                  <span className={`calendar-legend__swatch calendar-bar--${key}`} />
                  {meta.label}
                </li>
              ))}
            </ul>
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12} xl={24}>
              <Card
                title={
                  <span className="calendar-card-title">
                    <span className="calendar-date-tile" aria-hidden="true">
                      <span>{selected.format('MMM')}</span>
                      <strong>{selected.format('D')}</strong>
                    </span>
                    <span>
                      {selected.isSame(dayjs(), 'day') ? 'Today' : selected.format('dddd')}
                      <span className="calendar-card-title__sub">
                        {dayEvents.length === 0
                          ? 'No events'
                          : `${dayEvents.length} event${dayEvents.length > 1 ? 's' : ''}`}
                      </span>
                    </span>
                  </span>
                }
                extra={
                  <Button size="small" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                    Add
                  </Button>
                }
              >
                {dayEvents.length === 0 ? (
                  <EmptyState
                    image={
                      <span className="calendar-empty-icon vd-tone--gray">
                        <CalendarOutlined />
                      </span>
                    }
                    title="Nothing scheduled"
                    description="Enjoy the quiet, or add an event."
                  />
                ) : (
                  <ul className="vd-plain-list">{dayEvents.map(renderEvent)}</ul>
                )}
              </Card>
            </Col>
            <Col xs={24} md={12} xl={24}>
              <Card
                title={
                  <span className="calendar-card-title">
                    <ScheduleOutlined className="calendar-card-title__icon" />
                    Next two weeks
                  </span>
                }
                extra={<span className="calendar-count">{upcoming.length}</span>}
              >
                {upcomingDays.length === 0 ? (
                  <EmptyState title="All clear" description="No events in the next 14 days." />
                ) : (
                  <div className="calendar-agenda">
                    {upcomingDays.map((day) => (
                      <section key={day.date} className="calendar-agenda__day">
                        <h3 className="calendar-agenda__heading">{dayHeading(day.date)}</h3>
                        <ul className="vd-plain-list">{day.events.map(renderEvent)}</ul>
                      </section>
                    ))}
                  </div>
                )}
              </Card>
            </Col>
          </Row>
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
