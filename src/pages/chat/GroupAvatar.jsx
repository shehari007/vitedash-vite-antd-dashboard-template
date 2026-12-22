import UserAvatar from '@/components/UserAvatar';

/**
 * Two member avatars stacked in one square, the way most chat apps show a
 * group. Reads better than initials of the channel name, and with the demo's
 * photos it tells you at a glance who is in the room.
 *
 *   <GroupAvatar names={['Emma Wilson', 'Liam Carter']} size={42} />
 */
const GroupAvatar = ({ names = [], size = 42 }) => {
  const [first, second] = names;
  const inner = Math.round(size * 0.68);

  if (!second) return <UserAvatar name={first || ''} size={size} />;

  return (
    <span className="chat-gavatar" style={{ width: size, height: size }} aria-hidden="true">
      <span className="chat-gavatar__back">
        <UserAvatar name={first} size={inner} />
      </span>
      <span className="chat-gavatar__front">
        <UserAvatar name={second} size={inner} />
      </span>
    </span>
  );
};

export default GroupAvatar;
