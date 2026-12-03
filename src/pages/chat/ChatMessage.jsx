import { App, Button, Dropdown, Popover, Tooltip } from 'antd';
import {
  BgColorsOutlined,
  CheckOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  FileExcelOutlined,
  FileImageOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileZipOutlined,
  MoreOutlined,
  RollbackOutlined,
  SmileOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import UserAvatar from '@/components/UserAvatar';
import { ME, QUICK_REACTIONS } from '@/data/chat';
import { formatBytes } from '@/utils/format';

const KIND_ICONS = {
  pdf: <FilePdfOutlined />,
  image: <FileImageOutlined />,
  archive: <FileZipOutlined />,
  design: <BgColorsOutlined />,
  video: <VideoCameraOutlined />,
  sheet: <FileExcelOutlined />,
  file: <FileOutlined />,
};

/**
 * A file inside a bubble. Files the user attached in this session carry an
 * object URL, so the download is real and images get a genuine preview.
 * Fixture files have no bytes behind them, so they say so instead.
 */
const Attachment = ({ attachment }) => {
  const { message } = App.useApp();

  if (attachment.kind === 'image' && attachment.url) {
    return (
      <a href={attachment.url} target="_blank" rel="noreferrer" className="chat-image">
        <img src={attachment.url} alt={attachment.name} />
      </a>
    );
  }

  return (
    <div className="chat-file">
      <span className={`chat-file__icon chat-file__icon--${attachment.kind}`}>
        {KIND_ICONS[attachment.kind] || KIND_ICONS.file}
      </span>
      <span className="chat-file__meta">
        <span className="chat-file__name">{attachment.name}</span>
        <span className="chat-file__size">{formatBytes(attachment.size)}</span>
      </span>
      {attachment.url ? (
        <Button
          type="text"
          size="small"
          icon={<DownloadOutlined />}
          href={attachment.url}
          download={attachment.name}
          aria-label={`Download ${attachment.name}`}
        />
      ) : (
        <Button
          type="text"
          size="small"
          icon={<DownloadOutlined />}
          aria-label={`Download ${attachment.name}`}
          onClick={() => message.info('Sample files have no content behind them in the demo.')}
        />
      )}
    </div>
  );
};

const Ticks = ({ status }) => (
  <span
    role="img"
    aria-label={status === 'read' ? 'Read' : 'Sent'}
    className={`chat-ticks${status === 'read' ? ' chat-ticks--read' : ''}`}
  >
    <CheckOutlined />
    {status === 'read' && <CheckOutlined />}
  </span>
);

/**
 * One message, with its hover toolbar: react, reply, and a menu for copy,
 * edit, and delete. The toolbar is revealed on hover and on keyboard focus
 * (see .chat-msg in index.css), and stays visible on touch screens, which
 * have no hover.
 */
const ChatMessage = ({
  message,
  sender,
  isGroup,
  runStart,
  quoted,
  quotedSenderName,
  onReact,
  onReply,
  onEdit,
  onDelete,
}) => {
  const { message: toast } = App.useApp();
  const mine = message.senderId === ME;
  const time = dayjs(message.sentAt).format('HH:mm');

  const menuItems = [
    message.text && {
      key: 'copy',
      icon: <CopyOutlined />,
      label: 'Copy text',
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(message.text);
          toast.success('Copied to clipboard');
        } catch {
          toast.error('Clipboard access was blocked by the browser');
        }
      },
    },
    mine &&
      message.text &&
      !message.attachment && {
        key: 'edit',
        icon: <EditOutlined />,
        label: 'Edit',
        onClick: onEdit,
      },
    mine && { type: 'divider' },
    mine && {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete for everyone',
      danger: true,
      onClick: onDelete,
    },
  ].filter(Boolean);

  const classes = ['chat-msg', mine && 'chat-msg--mine', runStart && 'chat-msg--run-start']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      {!mine && (
        <div className="chat-msg__avatar">
          {runStart && sender && <UserAvatar name={sender.name} size={32} />}
        </div>
      )}

      <div className="chat-msg__body">
        {!mine && isGroup && runStart && sender && (
          <div className="chat-msg__sender">{sender.name}</div>
        )}

        <div className="chat-msg__row">
          <div className={`chat-bubble${message.deleted ? ' chat-bubble--deleted' : ''}`}>
            {quoted && (
              <div className="chat-bubble__quote">
                <strong>{quotedSenderName}</strong>
                <span dir="auto">
                  {quoted.deleted ? 'Message deleted' : quoted.text || quoted.attachment?.name}
                </span>
              </div>
            )}

            {message.deleted ? (
              <span className="chat-bubble__text">This message was deleted</span>
            ) : (
              <>
                {message.attachment && <Attachment attachment={message.attachment} />}
                {message.text && (
                  <span className="chat-bubble__text" dir="auto">
                    {message.text}
                  </span>
                )}
              </>
            )}

            <span className="chat-bubble__meta">
              {message.edited && 'edited '}
              <time dateTime={new Date(message.sentAt).toISOString()}>{time}</time>
              {mine && !message.deleted && <Ticks status={message.status} />}
            </span>
          </div>

          {!message.deleted && (
            <div className="chat-msg__actions">
              <Popover
                trigger="click"
                placement="top"
                content={
                  <div className="chat-reaction-picker">
                    {QUICK_REACTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className="chat-emoji-btn"
                        onClick={() => onReact(emoji)}
                        aria-label={`React with ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                }
              >
                <Tooltip title="React">
                  <Button type="text" size="small" icon={<SmileOutlined />} aria-label="React" />
                </Tooltip>
              </Popover>
              <Tooltip title="Reply">
                <Button
                  type="text"
                  size="small"
                  icon={<RollbackOutlined />}
                  onClick={onReply}
                  aria-label="Reply"
                />
              </Tooltip>
              {menuItems.length > 0 && (
                <Dropdown menu={{ items: menuItems }} trigger={['click']}>
                  <Button
                    type="text"
                    size="small"
                    icon={<MoreOutlined />}
                    aria-label="More actions"
                  />
                </Dropdown>
              )}
            </div>
          )}
        </div>

        {message.reactions?.length > 0 && (
          <div className="chat-reactions">
            {message.reactions.map((reaction) => {
              const reacted = reaction.by.includes(ME);
              return (
                <button
                  key={reaction.emoji}
                  type="button"
                  className={`chat-reaction${reacted ? ' chat-reaction--active' : ''}`}
                  aria-pressed={reacted}
                  aria-label={`${reaction.emoji} ${reaction.by.length}, ${reacted ? 'remove your reaction' : 'add your reaction'}`}
                  onClick={() => onReact(reaction.emoji)}
                >
                  <span aria-hidden="true">{reaction.emoji}</span>
                  <span>{reaction.by.length}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
