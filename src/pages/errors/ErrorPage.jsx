import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from 'antd';
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  CheckOutlined,
  CloudServerOutlined,
  CompassOutlined,
  ExclamationCircleOutlined,
  LockOutlined,
  QuestionCircleOutlined,
  ReloadOutlined,
  SearchOutlined,
  SwapOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import './errors.css';
import { OPEN_COMMAND_PALETTE } from '@/layout/commandPaletteEvent';

/* LayoutHeader listens for this event and opens the command palette. */
const openSearch = () => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE));

const reload = () => window.location.reload();

/**
 * Written copy and actions per status code. `action` is the one extra button
 * that makes sense for that failure, next to "Back to dashboard" and "Go back".
 */
const PRESETS = {
  400: {
    tone: 'amber',
    icon: <WarningOutlined />,
    label: 'Bad request',
    heading: 'That request could not be read',
    text: 'The server did not understand what was sent, usually because a link was cut short or a form sent something unexpected.',
    tips: [
      'Check the address for typos or stray characters.',
      'If you followed a link, it may be out of date.',
      'Reload the page and send the form again.',
    ],
    action: { label: 'Try again', icon: <ReloadOutlined />, onClick: reload },
  },
  403: {
    tone: 'violet',
    icon: <LockOutlined />,
    label: 'Forbidden',
    heading: 'You do not have access to this page',
    text: 'You are signed in, but your role does not include this page. An administrator can grant access from Roles and Permissions.',
    tips: [
      'Make sure you are signed in with the right account.',
      'Ask a workspace admin to give your role access.',
      'Head back to a page you can open.',
    ],
    action: { label: 'Switch account', icon: <SwapOutlined />, to: '/signin' },
  },
  404: {
    tone: 'blue',
    icon: <CompassOutlined />,
    label: 'Not found',
    heading: 'Page not found',
    text: 'The page you are looking for does not exist or has moved. Check the address, or search for the page you need.',
    tips: [
      'Check the address for typos.',
      'Search every page with Ctrl K, or Cmd K on a Mac.',
      'Start again from the dashboard.',
    ],
    action: { label: 'Search pages', icon: <SearchOutlined />, onClick: openSearch },
  },
  500: {
    tone: 'red',
    icon: <CloudServerOutlined />,
    label: 'Server error',
    heading: 'Something went wrong on our side',
    text: 'The server ran into a problem it could not recover from. It is not something you did. Try again in a moment.',
    tips: [
      'Wait a few seconds, then try again.',
      'If it keeps happening, copy the address below for support.',
      'Your other pages still work in the meantime.',
    ],
    action: { label: 'Try again', icon: <ReloadOutlined />, onClick: reload },
  },
};

/* antd's Result used status="warning" for 400; map it so either prop works. */
const STATUS_ALIASES = { warning: 400, error: 500 };

/**
 * An error state inside the dashboard shell, so the sidebar and header stay
 * put and the user always has a way out. App.jsx renders it for the error page
 * gallery and for any unknown /dashboard path.
 *
 *   <ErrorPage status="404" title="404" subTitle="..." />
 *
 * `title` is the status code. Known codes (400, 403, 404, 500) get the copy
 * above; any other code falls back to `subTitle` for its explanation.
 */
const ErrorPage = ({ status, title, subTitle }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const code = String(title ?? status ?? 'Error');
  const preset = PRESETS[code] ||
    PRESETS[status] ||
    PRESETS[STATUS_ALIASES[status]] || {
      tone: 'gray',
      icon: <ExclamationCircleOutlined />,
      label: 'Error',
      heading: 'Something went wrong',
      text: subTitle,
      tips: [],
    };

  // React Router stores the history index; 0 means this is the first page of
  // the session, where "Go back" would leave the app.
  const canGoBack = (window.history.state?.idx ?? 0) > 0;
  const { action } = preset;

  return (
    <section className="errpage" aria-labelledby="errpage-title">
      <div className="errpage__body">
        <p className="errpage__code" aria-hidden="true">
          {code}
        </p>

        <span className={`errpage__pill vd-tone--${preset.tone}`}>
          {preset.icon}
          <span>
            <span className="vd-visually-hidden">Error {code}: </span>
            {preset.label}
          </span>
        </span>

        <h1 id="errpage-title" className="errpage__title">
          {preset.heading}
        </h1>
        <p className="errpage__text">{preset.text || subTitle}</p>

        <div className="errpage__actions">
          <Button
            type="primary"
            icon={<AppstoreOutlined />}
            onClick={() => navigate('/dashboard/home')}
          >
            Back to dashboard
          </Button>
          {canGoBack && (
            <Button
              icon={<ArrowLeftOutlined className="errpage__back" />}
              onClick={() => navigate(-1)}
            >
              Go back
            </Button>
          )}
          {action &&
            (action.to ? (
              <Button icon={action.icon} onClick={() => navigate(action.to)}>
                {action.label}
              </Button>
            ) : (
              <Button icon={action.icon} onClick={action.onClick}>
                {action.label}
              </Button>
            ))}
        </div>

        {preset.tips.length > 0 && (
          <div className="errpage__tips">
            <h2 className="errpage__tips-title">What you can try</h2>
            <ul className="vd-plain-list">
              {preset.tips.map((tip) => (
                <li key={tip}>
                  <CheckOutlined aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="errpage__foot">
          <span className="errpage__path" dir="ltr">
            <span className="errpage__path-code vd-num">{code}</span>
            <code>{pathname}</code>
          </span>
          <Link to="/dashboard/faq" className="errpage__help">
            <QuestionCircleOutlined /> Visit the Help Center
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ErrorPage;
