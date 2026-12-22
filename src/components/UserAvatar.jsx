import { Avatar, theme } from 'antd';
import { colorFor, initials } from '@/utils/format';
import { photoFor } from '@/data/avatars';

const PRESENCE_LABELS = { online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline' };

/**
 * An avatar that never needs a network request.
 *
 * Earlier versions loaded photos from a third party avatar service, which sent
 * every visitor's IP address somewhere else and broke offline development. The
 * initials and colour are derived from the name, so a person looks the same on
 * the chat, mail, and profile pages without anyone storing a picture.
 *
 *   <UserAvatar name="Emma Wilson" status="online" size={40} />
 *
 * Pass `src` when you do have a real picture, for example from an upload.
 * Without one, the demo team's bundled photos are used (see data/avatars.js),
 * and anyone else gets initials. If a photo fails to load, antd falls back to
 * the initials as well.
 */
const UserAvatar = ({ name, src, size = 36, status, shape = 'circle', style }) => {
  const { token } = theme.useToken();
  const photo = src || photoFor(name);

  const presenceColors = {
    online: token.colorSuccess,
    away: token.colorWarning,
    busy: token.colorError,
    offline: token.colorTextQuaternary,
  };

  const dot = Math.max(8, Math.round(size * 0.26));

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', flexShrink: 0, lineHeight: 0 }}
      title={status ? `${name}, ${PRESENCE_LABELS[status]}` : undefined}
    >
      <Avatar
        size={size}
        src={photo}
        shape={shape}
        alt={photo ? name : undefined}
        draggable={false}
        style={{
          backgroundColor: photo ? undefined : colorFor(name),
          color: '#fff',
          fontWeight: 600,
          fontSize: Math.round(size * 0.38),
          ...style,
        }}
      >
        {initials(name)}
      </Avatar>
      {status && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            insetInlineEnd: 0,
            bottom: 0,
            width: dot,
            height: dot,
            borderRadius: '50%',
            background: presenceColors[status],
            boxShadow: `0 0 0 2px ${token.colorBgContainer}`,
          }}
        />
      )}
    </span>
  );
};

export default UserAvatar;
