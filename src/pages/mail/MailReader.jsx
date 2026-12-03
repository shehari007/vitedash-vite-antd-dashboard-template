import { App, Button, Divider, Flex, Popconfirm, Tag, Tooltip, Typography } from 'antd';
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EyeInvisibleOutlined,
  FileOutlined,
  InboxOutlined,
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
import { formatBytes, minutesSince, relativeTime } from '@/utils/format';

const { Title, Text, Paragraph } = Typography;

const LABELS = Object.fromEntries(MAIL_LABELS.map((label) => [label.key, label]));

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
        <EmptyState title="No message selected" description="Choose a message to read it here." />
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
        <Tooltip title="Archive">
          <Button
            type="text"
            icon={<InboxOutlined />}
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
            icon={mail.starred ? <StarFilled style={{ color: '#fadb14' }} /> : <StarOutlined />}
            onClick={onToggleStar}
            aria-pressed={mail.starred}
            aria-label={mail.starred ? 'Unstar' : 'Star'}
          />
        </Tooltip>
      </div>

      <div className="mail-reader__scroll">
        <Title level={4} style={{ marginTop: 0, marginBottom: 8 }}>
          {mail.subject || '(no subject)'}
        </Title>
        <Flex gap={6} wrap style={{ marginBottom: 20 }}>
          {mail.labels.map((key) => (
            <Tag key={key} color={LABELS[key]?.color}>
              {LABELS[key]?.label}
            </Tag>
          ))}
        </Flex>

        <Flex gap={12} align="flex-start">
          <UserAvatar name={sender.name} size={44} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Flex justify="space-between" gap={8} wrap>
              <Text strong>
                {sender.name}{' '}
                <Text type="secondary" style={{ fontWeight: 400 }}>
                  &lt;{sender.email}&gt;
                </Text>
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {dayjs(mail.sentAt).format('ddd, MMM D, HH:mm')} (
                {relativeTime(minutesSince(mail.sentAt))})
              </Text>
            </Flex>
            <Text type="secondary" style={{ fontSize: 13 }}>
              to {fromMe ? (mail.to || []).map((to) => to.name).join(', ') : 'me'}
            </Text>
          </div>
        </Flex>

        <div className="mail-reader__body">
          {mail.body.map((paragraph, index) => (
            <Paragraph key={index} dir="auto">
              {paragraph}
            </Paragraph>
          ))}
        </div>

        {mail.attachments.length > 0 && (
          <>
            <Divider titlePlacement="start" plain>
              {mail.attachments.length} attachment{mail.attachments.length > 1 ? 's' : ''}
            </Divider>
            <Flex gap={12} wrap>
              {mail.attachments.map((file) => (
                <div key={file.name} className="mail-attachment">
                  <FileOutlined className="mail-attachment__icon" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <Text ellipsis style={{ display: 'block', maxWidth: 160 }}>
                      {file.name}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {formatBytes(file.size)}
                    </Text>
                  </div>
                  <Button
                    type="text"
                    size="small"
                    icon={<DownloadOutlined />}
                    aria-label={`Download ${file.name}`}
                    onClick={() =>
                      message.info('Sample attachments have no content behind them in the demo.')
                    }
                  />
                </div>
              ))}
            </Flex>
          </>
        )}

        <Flex gap={8} style={{ marginTop: 28 }} wrap>
          <Button icon={<RollbackOutlined />} onClick={onReply}>
            Reply
          </Button>
          <Button icon={<ShareAltOutlined />} onClick={onForward}>
            Forward
          </Button>
        </Flex>
      </div>
    </article>
  );
};

export default MailReader;
