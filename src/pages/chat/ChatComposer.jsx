import { useEffect, useRef, useState } from 'react';
import { Button, Input, Popover, Tooltip, Upload } from 'antd';
import {
  CheckOutlined,
  CloseOutlined,
  EditOutlined,
  PaperClipOutlined,
  RollbackOutlined,
  SendOutlined,
  SmileOutlined,
} from '@ant-design/icons';
import { EMOJI_SET } from '@/data/chat';

/**
 * The message box.
 *
 * Enter sends and Shift+Enter starts a new line, which is what every chat app
 * has taught people to expect. The `isComposing` check matters for Chinese,
 * Japanese, and Korean input: there, Enter confirms a character, and sending
 * at that moment would post half a word.
 */
const ChatComposer = ({
  placeholder,
  replyTo,
  editing,
  onSend,
  onAttach,
  onSaveEdit,
  onCancel,
}) => {
  const [draft, setDraft] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const inputRef = useRef(null);

  /* Starting an edit loads the message into the box, and finishing one clears
     it. Adjusted during render rather than in an effect, so the text is there
     on the first frame instead of flashing empty. */
  const editId = editing?.id ?? null;
  const [trackedEditId, setTrackedEditId] = useState(editId);
  if (editId !== trackedEditId) {
    setTrackedEditId(editId);
    setDraft(editing ? editing.text : '');
  }

  // Replying or editing is a request to type, so put the caret in the box.
  // Keyed on ids, not objects, so a parent re-render does not steal focus.
  const replyId = replyTo?.message.id ?? null;
  useEffect(() => {
    if (replyId || editId) inputRef.current?.focus();
  }, [replyId, editId]);

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    if (editing) onSaveEdit(text);
    else onSend(text);
    setDraft('');
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
    if (event.key === 'Escape' && (replyTo || editing)) {
      event.preventDefault();
      onCancel();
    }
  };

  const insertEmoji = (emoji) => {
    setDraft((value) => `${value}${emoji}`);
    setEmojiOpen(false);
    inputRef.current?.focus();
  };

  const banner = editing
    ? { icon: <EditOutlined />, title: 'Editing message', body: editing.text }
    : replyTo
      ? {
          icon: <RollbackOutlined />,
          title: `Replying to ${replyTo.senderName}`,
          body: replyTo.message.text || replyTo.message.attachment?.name,
        }
      : null;

  return (
    <div className="chat-composer">
      {banner && (
        <div className="chat-composer__banner">
          <span className="chat-composer__banner-icon">{banner.icon}</span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="chat-composer__banner-title">{banner.title}</div>
            <div className="chat-composer__banner-body">{banner.body}</div>
          </div>
          <Button
            type="text"
            size="small"
            icon={<CloseOutlined />}
            onClick={onCancel}
            aria-label="Cancel"
          />
        </div>
      )}

      <div className="chat-composer__box">
        <Input.TextArea
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoSize={{ minRows: 1, maxRows: 6 }}
          variant="borderless"
          aria-label="Message"
        />

        <div className="chat-composer__bar">
          <Upload
            showUploadList={false}
            beforeUpload={(file) => {
              onAttach(file);
              // Returning false keeps antd from POSTing the file anywhere.
              return false;
            }}
          >
            <Tooltip title="Attach a file">
              <Button
                type="text"
                size="small"
                icon={<PaperClipOutlined />}
                aria-label="Attach a file"
              />
            </Tooltip>
          </Upload>

          <Popover
            open={emojiOpen}
            onOpenChange={setEmojiOpen}
            trigger="click"
            placement="topLeft"
            content={
              <div className="chat-emoji-grid">
                {EMOJI_SET.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className="chat-emoji-btn"
                    onClick={() => insertEmoji(emoji)}
                    aria-label={`Insert ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            }
          >
            <Tooltip title="Emoji">
              <Button type="text" size="small" icon={<SmileOutlined />} aria-label="Insert emoji" />
            </Tooltip>
          </Popover>

          <span className="chat-composer__spacer" />
          <span className="chat-composer__hint" aria-hidden="true">
            <b>Enter</b> to send, <b>Shift + Enter</b> for a new line
          </span>

          <Button
            type="primary"
            size="small"
            icon={editing ? <CheckOutlined /> : <SendOutlined />}
            onClick={submit}
            disabled={!draft.trim()}
            aria-label={editing ? 'Save edit' : 'Send message'}
          >
            {editing ? 'Save' : 'Send'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatComposer;
