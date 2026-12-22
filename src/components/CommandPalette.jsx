import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Empty, Input, Modal, Typography, theme } from 'antd';
import {
  BgColorsOutlined,
  BulbOutlined,
  ExportOutlined,
  FileTextOutlined,
  LogoutOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { getSearchablePages } from '@/layout/navConfig';
import { useAuth } from '@/context/useAuth';
import { useThemeMode } from '@/context/useThemeMode';

const { Text } = Typography;

/**
 * Ctrl+K search across every page in the navigation tree, plus a few actions.
 *
 * The page list comes from navConfig, filtered by the current role, so a new
 * entry there is searchable immediately with nothing to register here.
 */
const CommandPalette = ({ open, onClose, onOpenCustomizer }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasRole, signOut } = useAuth();
  const { toggleMode } = useThemeMode();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef(null);

  const {
    token: { colorTextTertiary },
  } = theme.useToken();

  const results = useMemo(() => {
    const pages = getSearchablePages(t, hasRole).map(({ Icon, ...page }) => ({
      ...page,
      kind: 'page',
      icon: Icon ? <Icon /> : <FileTextOutlined />,
    }));
    const actions = [
      {
        key: 'action:theme',
        kind: 'action',
        label: t('command.toggleTheme'),
        group: t('command.actions'),
        icon: <BulbOutlined />,
        run: toggleMode,
      },
      {
        key: 'action:customizer',
        kind: 'action',
        label: t('command.openCustomizer'),
        group: t('command.actions'),
        icon: <BgColorsOutlined />,
        run: onOpenCustomizer,
      },
      {
        key: 'action:signout',
        kind: 'action',
        label: t('command.signOut'),
        group: t('command.actions'),
        icon: <LogoutOutlined />,
        run: async () => {
          await signOut();
          navigate('/signin');
        },
      },
    ];

    const term = query.trim().toLowerCase();
    const matches = (item) =>
      !term || item.label.toLowerCase().includes(term) || item.group.toLowerCase().includes(term);

    return [...pages, ...actions].filter(matches);
  }, [query, t, hasRole, toggleMode, onOpenCustomizer, signOut, navigate]);

  /* Adjusting state during render rather than in an effect. This is React's
     recommended shape for state that has to follow another value, and it avoids
     the extra render pass an effect would cost on every keystroke. */
  const [trackedQuery, setTrackedQuery] = useState(query);
  if (query !== trackedQuery) {
    setTrackedQuery(query);
    setActiveIndex(0);
  }

  // Keep the highlighted row visible while arrowing through a long list.
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  // Clearing on close rather than in an effect keeps the reset in the one place
  // that actually closes the palette.
  const close = () => {
    setQuery('');
    setActiveIndex(0);
    onClose();
  };

  const runItem = (item) => {
    close();
    if (item.kind === 'action') {
      item.run();
      return;
    }
    if (item.external) {
      window.open(item.to, '_blank', 'noopener,noreferrer');
      return;
    }
    navigate(item.to);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      runItem(results[activeIndex]);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={close}
      footer={null}
      closable={false}
      destroyOnHidden
      width={600}
      style={{ top: 88 }}
      title={null}
      aria-label={t('command.title')}
      rootClassName="cmdk"
      styles={{ body: { padding: 0 } }}
    >
      <Input
        /* The rule exists to stop a page stealing focus on load. Moving focus
           into a dialog the user just opened is the opposite: a search dialog
           the user has to click into before typing is the accessibility
           problem. */
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
        size="large"
        variant="borderless"
        className="cmdk__input"
        prefix={<SearchOutlined style={{ color: colorTextTertiary }} />}
        placeholder={t('command.placeholder')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={handleKeyDown}
        aria-label={t('command.placeholder')}
      />

      <div ref={listRef} role="listbox" aria-label={t('command.title')} className="cmdk__list">
        {results.length === 0 && (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('command.empty')} />
        )}

        {results.map((item, index) => {
          const showGroup = index === 0 || results[index - 1].group !== item.group;
          return (
            <div key={item.key}>
              {showGroup && (
                <div className="cmdk__group" aria-hidden="true">
                  {item.group}
                </div>
              )}
              <button
                type="button"
                data-index={index}
                role="option"
                aria-selected={index === activeIndex}
                className="cmdk__item"
                onClick={() => runItem(item)}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <span className="cmdk__icon">{item.icon}</span>
                <span className="cmdk__label">{item.label}</span>
                {item.external && <ExportOutlined className="cmdk__ext" />}
                {index === activeIndex && (
                  <kbd className="cmdk__kbd" aria-hidden="true">
                    ↵
                  </kbd>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="cmdk__foot">
        <span className="cmdk__keys" aria-hidden="true">
          <kbd className="cmdk__kbd">↑</kbd>
          <kbd className="cmdk__kbd">↓</kbd>
          <kbd className="cmdk__kbd">↵</kbd>
          <kbd className="cmdk__kbd">esc</kbd>
        </span>
        <Text type="secondary" className="cmdk__hint">
          {t('command.hint')}
        </Text>
      </div>
    </Modal>
  );
};

export default CommandPalette;
