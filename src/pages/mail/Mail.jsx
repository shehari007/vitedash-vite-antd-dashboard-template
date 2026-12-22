import { useMemo, useState } from 'react';
import {
  App,
  Button,
  Card,
  Checkbox,
  Drawer,
  Grid,
  Input,
  Popconfirm,
  Tooltip,
  Typography,
} from 'antd';
import {
  ContainerOutlined,
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  FileTextOutlined,
  InboxOutlined,
  MenuOutlined,
  PaperClipOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined,
  StarFilled,
  StarOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import UserAvatar from '@/components/UserAvatar';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/context/useAuth';
import { useThemeMode } from '@/context/useThemeMode';
import { INCOMING_MAIL, MAIL_LABELS, MAILS } from '@/data/mail';
import MailReader from './MailReader';
import MailCompose from './MailCompose';
import { filterMail, folderCounts, hydrateMail, mailTime, moveMail, updateMany } from './mailModel';
import { labelTone } from './mailTones';
import './mail.css';

const { Text } = Typography;
const { useBreakpoint } = Grid;

const FOLDER_META = [
  { key: 'inbox', label: 'Inbox', icon: <InboxOutlined /> },
  { key: 'starred', label: 'Starred', icon: <StarOutlined /> },
  { key: 'sent', label: 'Sent', icon: <SendOutlined /> },
  { key: 'drafts', label: 'Drafts', icon: <FileTextOutlined /> },
  { key: 'archive', label: 'Archive', icon: <ContainerOutlined /> },
  { key: 'spam', label: 'Spam', icon: <ExclamationCircleOutlined /> },
  { key: 'trash', label: 'Trash', icon: <DeleteOutlined /> },
];

const MOVE_MESSAGES = {
  archive: 'archived',
  trash: 'moved to trash',
  spam: 'marked as spam',
  inbox: 'moved to inbox',
  delete: 'deleted forever',
};

/**
 * An email client on mock data: folders, labels, search, bulk actions, a
 * reading pane, and compose with reply and forward.
 *
 * Three columns on wide screens, two on a laptop with the folders behind a
 * button, and one at a time on a phone. Every list is derived from one array
 * in state by mailModel.js, so moving a message is a single update.
 */
const Mail = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { user } = useAuth();
  const { direction } = useThemeMode();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const showFolders = Boolean(screens.xl);

  const [mails, setMails] = useState(() => hydrateMail(MAILS));
  const [folder, setFolder] = useState('inbox');
  const [label, setLabel] = useState(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [foldersOpen, setFoldersOpen] = useState(false);
  const [compose, setCompose] = useState(null);
  const [delivered, setDelivered] = useState(false);

  const visible = useMemo(
    () => filterMail(mails, { folder, label, query }),
    [mails, folder, label, query]
  );
  const counts = useMemo(() => folderCounts(mails), [mails]);
  const openMail = mails.find((mail) => mail.id === openId) || null;
  const viewTitle = label
    ? MAIL_LABELS.find((item) => item.key === label)?.label
    : FOLDER_META.find((item) => item.key === folder)?.label;

  const allChecked = visible.length > 0 && visible.every((mail) => selected.includes(mail.id));
  const someChecked = selected.length > 0 && !allChecked;

  const goTo = ({ nextFolder = 'inbox', nextLabel = null }) => {
    setFolder(nextFolder);
    setLabel(nextLabel);
    setSelected([]);
    setOpenId(null);
    setFoldersOpen(false);
  };

  const open = (id) => {
    setOpenId(id);
    setMails((list) => updateMany(list, [id], { read: true }));
  };

  const move = (ids, destination) => {
    setMails((list) => moveMail(list, ids, destination));
    setSelected([]);
    if (ids.includes(openId)) setOpenId(null);
    message.success(
      `${ids.length === 1 ? 'Conversation' : `${ids.length} conversations`} ${MOVE_MESSAGES[destination]}`
    );
  };

  const toggleStar = (id) =>
    setMails((list) => updateMany(list, [id], (mail) => ({ starred: !mail.starred })));

  const refresh = () => {
    if (delivered) {
      message.info('You are all caught up');
      return;
    }
    setMails((list) => [{ ...INCOMING_MAIL, sentAt: Date.now() }, ...list]);
    setDelivered(true);
    message.success('1 new message');
  };

  const startReply = (mail, kind) => {
    const quoted = `\n\nOn ${new Date(mail.sentAt).toLocaleString()}, ${mail.from.name} wrote:\n> ${mail.body.join('\n> ')}`;
    setCompose({
      title: kind === 'reply' ? 'Reply' : 'Forward',
      values: {
        to: kind === 'reply' && mail.from.email !== 'me' ? [mail.from.email] : [],
        subject: `${kind === 'reply' ? 'Re' : 'Fwd'}: ${mail.subject.replace(/^(Re|Fwd): /, '')}`,
        body: quoted,
      },
    });
  };

  const saveOutgoing = (values, destination) => {
    const to = (values.to || []).map((email) => ({ name: email, email }));
    setMails((list) => [
      {
        id: `mail-${Date.now()}`,
        folder: destination,
        from: { name: 'Me', email: 'me' },
        to,
        subject: values.subject || '(no subject)',
        body: (values.body || '').split(/\n{2,}/).filter(Boolean),
        sentAt: Date.now(),
        read: true,
        starred: false,
        labels: [],
        attachments: [],
      },
      ...list,
    ]);
    setCompose(null);
    message.success(destination === 'sent' ? 'Message sent' : 'Draft saved');
  };

  const folderNav = (
    <nav className="mail-folders" aria-label="Mail folders">
      <span className="mail-label">Folders</span>
      <ul className="vd-plain-list">
        {FOLDER_META.map((item) => {
          const active = !label && folder === item.key;
          const count = counts[item.key];
          return (
            <li key={item.key}>
              <button
                type="button"
                className={`vd-nav-item${active ? ' vd-nav-item--active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => goTo({ nextFolder: item.key })}
              >
                <span className="vd-nav-item__icon">{item.icon}</span>
                <span className="vd-nav-item__label">{item.label}</span>
                {count > 0 && (
                  <span
                    className={`vd-nav-item__count${
                      item.key === 'inbox' && !active ? ' vd-nav-item__count--strong' : ''
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <span className="mail-label">Labels</span>
      <ul className="vd-plain-list">
        {MAIL_LABELS.map((item) => {
          const active = label === item.key;
          return (
            <li key={item.key}>
              <button
                type="button"
                className={`vd-nav-item${active ? ' vd-nav-item--active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => goTo({ nextLabel: item.key })}
              >
                <span className="vd-nav-item__icon">
                  <span className="mail-folders__swatch" style={{ background: item.color }} />
                </span>
                <span className="vd-nav-item__label">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  const toolbar = (
    <div className="mail-list__toolbar">
      <Checkbox
        checked={allChecked}
        indeterminate={someChecked}
        onChange={(event) =>
          setSelected(event.target.checked ? visible.map((mail) => mail.id) : [])
        }
        aria-label="Select all"
        disabled={visible.length === 0}
      />
      {selected.length > 0 ? (
        <>
          <Text style={{ marginInline: 4 }}>{selected.length} selected</Text>
          <Tooltip title="Archive">
            <Button
              type="text"
              size="small"
              icon={<ContainerOutlined />}
              onClick={() => move(selected, 'archive')}
              aria-label="Archive selected"
            />
          </Tooltip>
          <Tooltip title="Mark as read">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => {
                setMails((list) => updateMany(list, selected, { read: true }));
                setSelected([]);
              }}
              aria-label="Mark selected as read"
            />
          </Tooltip>
          <Tooltip title="Mark as unread">
            <Button
              type="text"
              size="small"
              icon={<EyeInvisibleOutlined />}
              onClick={() => {
                setMails((list) => updateMany(list, selected, { read: false }));
                setSelected([]);
              }}
              aria-label="Mark selected as unread"
            />
          </Tooltip>
          <Tooltip title="Report spam">
            <Button
              type="text"
              size="small"
              icon={<StopOutlined />}
              onClick={() => move(selected, 'spam')}
              aria-label="Report selected as spam"
            />
          </Tooltip>
          {folder === 'trash' && !label ? (
            <Popconfirm
              title={`Delete ${selected.length} forever?`}
              okText="Delete"
              okButtonProps={{ danger: true }}
              onConfirm={() => move(selected, 'delete')}
            >
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                aria-label="Delete selected forever"
              />
            </Popconfirm>
          ) : (
            <Tooltip title="Move to trash">
              <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                onClick={() => move(selected, 'trash')}
                aria-label="Move selected to trash"
              />
            </Tooltip>
          )}
        </>
      ) : (
        <>
          {!showFolders && (
            <Button
              type="text"
              size="small"
              icon={<MenuOutlined />}
              onClick={() => setFoldersOpen(true)}
              aria-label="Show folders"
            />
          )}
          <span className="mail-list__title">{viewTitle}</span>
          <span className="mail-list__count">{visible.length}</span>
          <span style={{ flex: 1 }} />
          <Tooltip title="Check for new mail">
            <Button
              type="text"
              size="small"
              icon={<ReloadOutlined />}
              onClick={refresh}
              aria-label="Check for new mail"
            />
          </Tooltip>
        </>
      )}
    </div>
  );

  const list = (
    <section className="mail-list" aria-label={`${viewTitle} messages`}>
      <div className="mail-list__search">
        <Input
          allowClear
          prefix={<SearchOutlined style={{ color: 'var(--vd-text-3)' }} />}
          placeholder="Search mail"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected([]);
          }}
          aria-label="Search mail"
          variant="filled"
        />
      </div>
      {toolbar}
      <div className="mail-list__scroll">
        {visible.length === 0 ? (
          <EmptyState
            title={query ? 'No messages matched' : `${viewTitle} is empty`}
            description={
              query ? 'Try another word, or clear the search.' : 'Nothing to see here right now.'
            }
          />
        ) : (
          <ul className="vd-plain-list">
            {visible.map((mail) => {
              const fromMe = mail.from.email === 'me';
              const who = fromMe
                ? `To: ${(mail.to || []).map((to) => to.name).join(', ') || 'No recipients'}`
                : mail.from.name;
              const checked = selected.includes(mail.id);
              const classes = [
                'mail-row',
                !mail.read && 'mail-row--unread',
                openId === mail.id && 'mail-row--active',
                checked && 'mail-row--checked',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <li key={mail.id} className={classes}>
                  <div className="mail-row__controls">
                    <Checkbox
                      checked={checked}
                      onChange={() =>
                        setSelected((ids) =>
                          ids.includes(mail.id)
                            ? ids.filter((id) => id !== mail.id)
                            : [...ids, mail.id]
                        )
                      }
                      aria-label={`Select ${mail.subject}`}
                    />
                    <Button
                      type="text"
                      size="small"
                      icon={
                        mail.starred ? (
                          <StarFilled style={{ color: '#e2b33c' }} />
                        ) : (
                          <StarOutlined />
                        )
                      }
                      onClick={() => toggleStar(mail.id)}
                      aria-pressed={mail.starred}
                      aria-label={mail.starred ? 'Unstar' : 'Star'}
                    />
                  </div>
                  <button type="button" className="mail-row__open" onClick={() => open(mail.id)}>
                    <UserAvatar name={fromMe ? user?.name || 'Me' : mail.from.name} size={36} />
                    <span className="mail-row__main">
                      <span className="mail-row__top">
                        {!mail.read && (
                          <>
                            <span className="mail-row__dot" aria-hidden="true" />
                            <span className="vd-visually-hidden">Unread, </span>
                          </>
                        )}
                        <span className="mail-row__from">{who}</span>
                        {mail.attachments.length > 0 && (
                          <PaperClipOutlined aria-label="Has attachments" />
                        )}
                        <span className="mail-row__time">{mailTime(mail.sentAt)}</span>
                      </span>
                      <span className="mail-row__subject" dir="auto">
                        {mail.subject || '(no subject)'}
                      </span>
                      <span className="mail-row__snippet" dir="auto">
                        {mail.body.join(' ')}
                      </span>
                      {mail.labels.length > 0 && (
                        <span className="mail-row__labels">
                          {mail.labels.map((key) => (
                            <span key={key} className={`mail-pill vd-tone--${labelTone(key)}`}>
                              {MAIL_LABELS.find((item) => item.key === key)?.label}
                            </span>
                          ))}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );

  const reader = (
    <MailReader
      mail={openMail}
      me={user || { name: 'Me', email: 'me' }}
      showBack={isMobile}
      onBack={() => setOpenId(null)}
      onToggleStar={() => openMail && toggleStar(openMail.id)}
      onMove={(destination) => openMail && move([openMail.id], destination)}
      onMarkUnread={() => {
        if (!openMail) return;
        setMails((items) => updateMany(items, [openMail.id], { read: false }));
        setOpenId(null);
      }}
      onReply={() => openMail && startReply(openMail, 'reply')}
      onForward={() => openMail && startReply(openMail, 'forward')}
    />
  );

  let layout;
  if (isMobile) layout = openMail ? reader : list;
  else
    layout = (
      <div className={`mail${showFolders ? ' mail--with-folders' : ''}`}>
        {showFolders && folderNav}
        {list}
        {reader}
      </div>
    );

  return (
    <>
      <PageHeader
        title={t('page.mail.title')}
        subtitle={t('page.mail.subtitle')}
        extra={
          <Button type="primary" icon={<EditOutlined />} onClick={() => setCompose({})}>
            Compose
          </Button>
        }
      />

      <Card className="app-panel" styles={{ body: { padding: 0, height: '100%' } }}>
        {layout}
      </Card>

      <Drawer
        title="Mailboxes"
        placement={direction === 'rtl' ? 'right' : 'left'}
        open={!showFolders && foldersOpen}
        onClose={() => setFoldersOpen(false)}
        size={280}
        styles={{ body: { padding: 4 } }}
      >
        {folderNav}
      </Drawer>

      <MailCompose
        open={Boolean(compose)}
        initial={compose}
        onClose={() => setCompose(null)}
        onSend={(values) => saveOutgoing(values, 'sent')}
        onSaveDraft={(values) => saveOutgoing(values, 'drafts')}
      />
    </>
  );
};

export default Mail;
