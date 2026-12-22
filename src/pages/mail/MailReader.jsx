import { App, Button, Flex, Popconfirm, Tooltip, Typography } from 'antd';
import {
  ArrowLeftOutlined,
  BgColorsOutlined,
  ContainerOutlined,
  CustomerServiceOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EyeInvisibleOutlined,
  FileExcelOutlined,
  FileImageOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FileZipOutlined,
  MailOutlined,
  PaperClipOutlined,
  PlaySquareOutlined,
  RollbackOutlined,
  ShareAltOutlined,
  StarFilled,
  StarOutlined,
  StopOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import UserAvatar from '@/components/UserAvatar';
import EmptyState from '@/components/EmptyState';
import { MAIL_LABELS } from '@/data/mail';
import { fileKind, formatBytes, minutesSince, relativeTime } from '@/utils/format';
import { labelTone } from './mailTones';

const { Title, Paragraph, Text } = Typography;

const LABELS = Object.fromEntries(MAIL_LABELS.map((label) => [label.key, label]));

/** Icon and tint per attachment kind, so a PDF reads as a PDF at a glance. */
const KINDS = {
  pdf: { icon: <FilePdfOutlined />, tone: 'red' },
  doc: { icon: <FileTextOutlined />, tone: 'blue' },
  sheet: { icon: <FileExcelOutlined />, tone: 'green' },
  image: { icon: <FileImageOutlined />, tone: 'cyan' },
  design: { icon: <BgColorsOutlined />, tone: 'pink' },
  video: { icon: <PlaySquareOutlined />, tone: 'violet' },
  audio: { icon: <CustomerServiceOutlined />, tone: 'amber' },
  archive: { icon: <FileZipOutlined />, tone: 'amber' },
  file: { icon: <FileOutlined />, tone: 'gray' },
};

/** The reading pane on the right, or the whole screen on a phone. */
const MailReader = ({
  mail,
  me,
  showBack,
  onBack,
  onToggleStar,
  onMove,
  onMarkUnread,
  onReply,
  onForward,
}) => {
  const { message } = App.useApp();

  if (!mail) {
    return (
      <Flex align="center" justify="center" style={{ height: '100%' }}>
        <EmptyState
          image={
            <span className="mail-empty-icon vd-tone--blue">
              <MailOutlined />
            </span>
          }
          title="No message selected"
          description="Choose a message from the list to read it here."
        />
      </Flex>
    );
  }

  const fromMe = mail.from.email === 'me';
  const sender = fromMe ? { name: me.name, email: me.email } : mail.from;
  const inTrash = mail.folder === 'trash';

  return (
    <article className="mail-reader" aria-label={mail.subject}>
      <div className="mail-reader__toolbar">
        {showBack && (
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} aria-label="Back" />
        )}
        {showBack && <span className="mail-reader__sep" aria-hidden="true" />}
        <Tooltip title="Archive">
          <Button
            type="text"
            icon={<ContainerOutlined />}
            onClick={() => onMove('archive')}
            disabled={mail.folder === 'archive'}
            aria-label="Archive"
          />
        </Tooltip>
        <Tooltip title="Report spam">
          <Button
            type="text"
            icon={<StopOutlined />}
            onClick={() => onMove('spam')}
            disabled={mail.folder === 'spam'}
            aria-label="Report spam"
          />
        </Tooltip>
        {inTrash ? (
          <Popconfirm
            title="Delete forever?"
            description="This cannot be undone."
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={() => onMove('delete')}
          >
            <Button type="text" danger icon={<DeleteOutlined />} aria-label="Delete forever" />
          </Popconfirm>
        ) : (
          <Tooltip title="Move to trash">
            <Button
              type="text"
              icon={<DeleteOutlined />}
              onClick={() => onMove('trash')}
              aria-label="Move to trash"
            />
          </Tooltip>
        )}
        <span className="mail-reader__sep" aria-hidden="true" />
        <Tooltip title="Mark as unread">
          <Button
            type="text"
            icon={<EyeInvisibleOutlined />}
            onClick={onMarkUnread}
            aria-label="Mark as unread"
          />
        </Tooltip>
        <span style={{ flex: 1 }} />
        <Tooltip title={mail.starred ? 'Unstar' : 'Star'}>
          <Button
            type="text"
            icon={mail.starred ? <StarFilled style={{ color: '#e2b33c' }} /> : <StarOutlined />}
            onClick={onToggleStar}
            aria-pressed={mail.starred}
            aria-label={mail.starred ? 'Unstar' : 'Star'}
          />
        </Tooltip>
      </div>

      <div className="mail-reader__scroll">
        <Title level={2} className="mail-reader__subject">
          {mail.subject || '(no subject)'}
        </Title>
        {mail.labels.length > 0 && (
          <Flex gap={6} wrap>
            {mail.labels.map((key) => (
              <span key={key} className={`mail-pill vd-tone--${labelTone(key)}`}>
                {LABELS[key]?.label}
              </span>
            ))}
          </Flex>
        )}

        <div className="mail-reader__sender">
          <UserAvatar name={sender.name} size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Flex justify="space-between" gap={8} wrap>
              <span style={{ minWidth: 0 }}>
                <span className="mail-reader__sender-name">{sender.name}</span>{' '}
                <span className="mail-reader__sender-email">&lt;{sender.email}&gt;</span>
              </span>
              <time className="mail-reader__date" dateTime={new Date(mail.sentAt).toISOString()}>
                {dayjs(mail.sentAt).format('ddd, MMM D, HH:mm')} (
                {relativeTime(minutesSince(mail.sentAt))})
              </time>
            </Flex>
            <span className="mail-reader__sender-email">
              to {fromMe ? (mail.to || []).map((to) => to.name).join(', ') : 'me'}
            </span>
          </div>
        </div>

        <div className="mail-reader__body">
          {mail.body.map((paragraph, index) => (
            <Paragraph key={index} dir="auto">
              {paragraph}
            </Paragraph>
          ))}
        </div>

        {mail.attachments.length > 0 && (
          <>
            <div className="mail-reader__section-title">
              <PaperClipOutlined aria-hidden="true" />
              {mail.attachments.length} attachment{mail.attachments.length > 1 ? 's' : ''}
            </div>
            <div className="mail-attachments">
              {mail.attachments.map((file) => {
                const kind = KINDS[fileKind(file.name)] || KINDS.file;
                return (
                  <div key={file.name} className="mail-attachment">
                    <span className={`mail-attachment__icon vd-tone--${kind.tone}`}>
                      {kind.icon}
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <Text ellipsis style={{ display: 'block', fontWeight: 500 }}>
                        {file.name}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {formatBytes(file.size)}
                      </Text>
                    </div>
                    <Tooltip title="Download">
                      <Button
                        type="text"
                        size="small"
                        icon={<DownloadOutlined />}
                        aria-label={`Download ${file.name}`}
                        onClick={() =>
                          message.info(
                            'Sample attachments have no content behind them in the demo.'
                          )
                        }
                      />
                    </Tooltip>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="mail-reader__actions">
          <Button icon={<RollbackOutlined />} onClick={onReply}>
            Reply
          </Button>
          <Button icon={<ShareAltOutlined />} onClick={onForward}>
            Forward
          </Button>
        </div>
      </div>
    </article>
  );
};

export default MailReader;
