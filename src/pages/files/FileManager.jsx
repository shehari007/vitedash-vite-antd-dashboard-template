import { useEffect, useMemo, useRef, useState } from 'react';
import {
  App,
  Breadcrumb,
  Button,
  Card,
  Col,
  Dropdown,
  Flex,
  Form,
  Grid,
  Input,
  Modal,
  Row,
  Segmented,
  Select,
  Table,
  Tooltip,
  Typography,
  Upload,
} from 'antd';
import {
  AppstoreOutlined,
  BgColorsOutlined,
  CheckCircleFilled,
  CloudServerOutlined,
  CloudUploadOutlined,
  CustomerServiceOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  FileExcelOutlined,
  FileImageOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FileZipOutlined,
  FilterOutlined,
  FolderAddOutlined,
  FolderFilled,
  FolderOpenFilled,
  FolderOutlined,
  LinkOutlined,
  MoreOutlined,
  PlaySquareOutlined,
  SearchOutlined,
  StarFilled,
  StarOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import UserAvatar from '@/components/UserAvatar';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/context/useAuth';
import { FILES, FILE_FOLDERS, STORAGE_QUOTA, UNLISTED_USAGE } from '@/data/files';
import { colorFor, fileKind, formatBytes, minutesSince, relativeTime } from '@/utils/format';
import './files.css';

const { Text } = Typography;
const { Dragger } = Upload;

/* `tone` names a shared vd-tone pair, so icon tiles stay readable in light
   and dark without hand mixed colours. */
const KIND = {
  pdf: { icon: <FilePdfOutlined />, tone: 'red', label: 'PDF' },
  doc: { icon: <FileTextOutlined />, tone: 'blue', label: 'Document' },
  sheet: { icon: <FileExcelOutlined />, tone: 'green', label: 'Spreadsheet' },
  image: { icon: <FileImageOutlined />, tone: 'cyan', label: 'Image' },
  design: { icon: <BgColorsOutlined />, tone: 'pink', label: 'Design' },
  video: { icon: <PlaySquareOutlined />, tone: 'violet', label: 'Video' },
  audio: { icon: <CustomerServiceOutlined />, tone: 'amber', label: 'Audio' },
  archive: { icon: <FileZipOutlined />, tone: 'amber', label: 'Archive' },
  file: { icon: <FileOutlined />, tone: 'gray', label: 'File' },
};

/** The storage meter groups the nine kinds into five buckets people recognise. */
const BUCKETS = [
  { key: 'doc', label: 'Documents', kinds: ['pdf', 'doc', 'sheet'], tone: 'blue' },
  { key: 'image', label: 'Images', kinds: ['image', 'design'], tone: 'cyan' },
  { key: 'video', label: 'Video and audio', kinds: ['video', 'audio'], tone: 'violet' },
  { key: 'archive', label: 'Archives', kinds: ['archive'], tone: 'amber' },
  { key: 'file', label: 'Other', kinds: ['file'], tone: 'gray' },
];

/* Folder tints. Known folders get a fixed tone, new ones a stable pick from
   the name, so a folder keeps its colour between visits. */
const FOLDER_TONES = {
  design: 'pink',
  documents: 'blue',
  marketing: 'amber',
  engineering: 'cyan',
  finance: 'green',
  media: 'violet',
};
const TONE_CYCLE = ['blue', 'green', 'violet', 'cyan', 'pink', 'amber'];
const folderTone = (folder) => {
  if (!folder) return 'gray';
  if (FOLDER_TONES[folder.id]) return FOLDER_TONES[folder.id];
  let hash = 0;
  for (const char of folder.name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONE_CYCLE[hash % TONE_CYCLE.length];
};

const hydrate = (files, now = Date.now()) =>
  files.map(({ minutesAgo, ...file }) => ({
    ...file,
    kind: fileKind(file.name),
    modifiedAt: now - minutesAgo * 60000,
  }));

const FileIcon = ({ kind, size = 36 }) => (
  <span
    className={`file-icon vd-tone--${KIND[kind].tone}`}
    style={{ width: size, height: size, fontSize: Math.round(size * 0.46) }}
    aria-hidden="true"
  >
    {KIND[kind].icon}
  </span>
);

/**
 * A file manager on mock data. Uploads are real in the sense that matters for
 * a demo: the file is read by the browser, listed with its true name, size,
 * and type, and can be downloaded again. Nothing leaves the machine.
 */
const FileManager = () => {
  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const { user } = useAuth();
  const screens = Grid.useBreakpoint();
  const compact = !screens.md;

  const [files, setFiles] = useState(() => hydrate(FILES));
  const [folders, setFolders] = useState(FILE_FOLDERS);
  const [folderId, setFolderId] = useState(null);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState(null);
  const [view, setView] = useState('list');
  const [renaming, setRenaming] = useState(null);
  const [folderModal, setFolderModal] = useState(false);
  const [renameForm] = Form.useForm();
  const [folderForm] = Form.useForm();
  const objectUrls = useRef([]);

  useEffect(() => () => objectUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const folderMap = Object.fromEntries(folders.map((folder) => [folder.id, folder]));
  const activeFolder = folderId ? folderMap[folderId] : null;

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return files
      .filter((file) => !folderId || file.folderId === folderId)
      .filter((file) => !kind || file.kind === kind)
      .filter((file) => !term || file.name.toLowerCase().includes(term))
      .sort((a, b) => b.modifiedAt - a.modifiedAt);
  }, [files, folderId, kind, query]);

  const usage = BUCKETS.map((bucket) => ({
    ...bucket,
    bytes:
      UNLISTED_USAGE[bucket.key] +
      files.filter((file) => bucket.kinds.includes(file.kind)).reduce((s, f) => s + f.size, 0),
  }));
  const used = usage.reduce((total, bucket) => total + bucket.bytes, 0);
  const usedPercent = Math.round((used / STORAGE_QUOTA) * 100);
  const starred = files.filter((file) => file.starred).sort((a, b) => b.modifiedAt - a.modifiedAt);

  const upload = (file) => {
    const url = URL.createObjectURL(file);
    objectUrls.current.push(url);
    setFiles((list) => [
      {
        id: `f-${Date.now()}-${file.name}`,
        name: file.name,
        folderId: folderId || 'documents',
        size: file.size,
        owner: user?.name || 'You',
        modifiedAt: Date.now(),
        starred: false,
        kind: fileKind(file.name),
        url,
      },
      ...list,
    ]);
    message.success(`${file.name} uploaded`);
    // Returning false stops antd from POSTing anywhere.
    return false;
  };

  const download = (file) => {
    if (!file.url) {
      message.info('Sample files have no content behind them. Upload one to try a real download.');
      return;
    }
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    link.click();
  };

  const copyLink = async (file) => {
    const url = `${window.location.origin}/files/${encodeURIComponent(file.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      message.success('Share link copied');
    } catch {
      message.error('Clipboard access was blocked by the browser');
    }
  };

  const remove = (file) =>
    modal.confirm({
      title: `Delete ${file.name}?`,
      content: 'It will be removed for everyone with access.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => {
        setFiles((list) => list.filter((item) => item.id !== file.id));
        message.success('File deleted');
      },
    });

  const toggleStar = (file) =>
    setFiles((list) =>
      list.map((item) => (item.id === file.id ? { ...item, starred: !item.starred } : item))
    );

  const actionsFor = (file) => ({
    items: [
      {
        key: 'download',
        icon: <DownloadOutlined />,
        label: 'Download',
        onClick: () => download(file),
      },
      {
        key: 'rename',
        icon: <EditOutlined />,
        label: 'Rename',
        onClick: () => setRenaming(file),
      },
      {
        key: 'link',
        icon: <LinkOutlined />,
        label: 'Copy share link',
        onClick: () => copyLink(file),
      },
      {
        key: 'star',
        icon: file.starred ? <StarFilled /> : <StarOutlined />,
        label: file.starred ? 'Remove star' : 'Star',
        onClick: () => toggleStar(file),
      },
      { type: 'divider' },
      {
        key: 'delete',
        icon: <DeleteOutlined />,
        label: 'Delete',
        danger: true,
        onClick: () => remove(file),
      },
    ],
  });

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name, file) => (
        <Flex align="center" gap={12} style={{ minWidth: 0 }}>
          <FileIcon kind={file.kind} />
          <div style={{ minWidth: 0 }}>
            <Flex align="center" gap={6} style={{ minWidth: 0 }}>
              <Text strong ellipsis={{ tooltip: name }} style={{ minWidth: 0 }}>
                {name}
              </Text>
              {file.starred && (
                <StarFilled className="files-star" aria-label="Starred" role="img" />
              )}
            </Flex>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {compact
                ? `${formatBytes(file.size)} · ${relativeTime(minutesSince(file.modifiedAt))}`
                : KIND[file.kind].label}
            </Text>
          </div>
        </Flex>
      ),
    },
    {
      title: 'Folder',
      dataIndex: 'folderId',
      key: 'folder',
      responsive: ['lg'],
      render: (id) => (
        <Flex align="center" gap={8}>
          <FolderFilled className={`files-folder-glyph vd-tone--${folderTone(folderMap[id])}`} />
          {folderMap[id]?.name}
        </Flex>
      ),
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      key: 'owner',
      responsive: ['md'],
      render: (owner) => (
        <Flex align="center" gap={8}>
          <UserAvatar name={owner} size={24} />
          <Text>{owner}</Text>
        </Flex>
      ),
    },
    {
      title: 'Modified',
      dataIndex: 'modifiedAt',
      key: 'modifiedAt',
      responsive: ['md'],
      sorter: (a, b) => a.modifiedAt - b.modifiedAt,
      render: (value) => <Text type="secondary">{relativeTime(minutesSince(value))}</Text>,
    },
    {
      title: 'Size',
      dataIndex: 'size',
      key: 'size',
      align: 'end',
      responsive: ['md'],
      sorter: (a, b) => a.size - b.size,
      render: (value) => <span className="vd-num">{formatBytes(value)}</span>,
    },
    {
      title: <span className="vd-visually-hidden">Actions</span>,
      key: 'actions',
      width: 56,
      render: (_, file) => (
        <Dropdown menu={actionsFor(file)} trigger={['click']} placement="bottomRight">
          <Button type="text" icon={<MoreOutlined />} aria-label={`Actions for ${file.name}`} />
        </Dropdown>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t('page.files.title')}
        subtitle={t('page.files.subtitle')}
        extra={
          <>
            <Button icon={<FolderAddOutlined />} onClick={() => setFolderModal(true)}>
              New folder
            </Button>
            <Upload beforeUpload={upload} showUploadList={false} multiple>
              <Button type="primary" icon={<CloudUploadOutlined />}>
                Upload
              </Button>
            </Upload>
          </>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={8}>
          <Card
            title={
              <span className="files-card-title">
                <CloudServerOutlined className="files-card-title__icon" />
                Storage
              </span>
            }
            extra={<span className="files-chip">{usedPercent}% used</span>}
            className="files-storage"
          >
            <div className="storage-head">
              <span className="storage-head__used vd-num">{formatBytes(used)}</span>
              <span className="storage-head__total">used of {formatBytes(STORAGE_QUOTA)}</span>
            </div>
            <div
              className="storage-bar"
              role="img"
              aria-label={`${usedPercent} percent of storage used`}
            >
              {usage.map((bucket) => (
                <span
                  key={bucket.key}
                  style={{
                    width: `${(bucket.bytes / STORAGE_QUOTA) * 100}%`,
                    background: `var(--tone-${bucket.tone})`,
                  }}
                />
              ))}
            </div>
            <ul className="vd-plain-list storage-legend">
              {usage.map((bucket) => (
                <li key={bucket.key} className="vd-legend-row">
                  <span
                    className="vd-legend-row__swatch"
                    style={{ background: `var(--tone-${bucket.tone})` }}
                  />
                  <span className="vd-legend-row__label">{bucket.label}</span>
                  <Text type="secondary" className="vd-num">
                    {formatBytes(bucket.bytes)}
                  </Text>
                </li>
              ))}
            </ul>
            <Dragger beforeUpload={upload} showUploadList={false} multiple className="files-drop">
              <span className="files-drop__icon vd-tone--blue" aria-hidden="true">
                <CloudUploadOutlined />
              </span>
              <span className="files-drop__text">
                <strong>Drop files or click to upload</strong>
                <span>Files stay in your browser. Nothing is sent anywhere.</span>
              </span>
            </Dragger>
          </Card>
        </Col>

        <Col xs={24} xl={16}>
          <Card
            title={
              <span className="files-card-title">
                <FolderOutlined className="files-card-title__icon" />
                Folders
                <span className="files-chip">{folders.length}</span>
              </span>
            }
            style={{ height: '100%' }}
            extra={
              folderId && (
                <Button type="link" onClick={() => setFolderId(null)} style={{ paddingInline: 0 }}>
                  Show all files
                </Button>
              )
            }
          >
            <div className="folder-grid">
              {folders.map((folder) => {
                const inFolder = files.filter((file) => file.folderId === folder.id);
                const size = inFolder.reduce((total, file) => total + file.size, 0);
                const active = folder.id === folderId;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    className={`folder-tile${active ? ' folder-tile--active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setFolderId(active ? null : folder.id)}
                  >
                    <span className="folder-tile__top">
                      <span
                        className={`folder-tile__icon vd-tone--${folderTone(folder)}`}
                        aria-hidden="true"
                      >
                        {active ? <FolderOpenFilled /> : <FolderFilled />}
                      </span>
                      {active && <CheckCircleFilled className="folder-tile__check" />}
                    </span>
                    <span className="folder-tile__name">{folder.name}</span>
                    <span className="folder-tile__meta">
                      {inFolder.length} {inFolder.length === 1 ? 'file' : 'files'} ·{' '}
                      {formatBytes(size)}
                    </span>
                  </button>
                );
              })}
            </div>

            <h3 className="files-section-label">
              <StarOutlined aria-hidden="true" />
              Starred
            </h3>
            {starred.length === 0 ? (
              <Text type="secondary">Star a file from its menu and it shows up here.</Text>
            ) : (
              <ul className="vd-plain-list starred-list">
                {starred.map((file) => (
                  <li key={file.id}>
                    <FileIcon kind={file.kind} size={32} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Text strong ellipsis style={{ display: 'block' }}>
                        {file.name}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {folderMap[file.folderId]?.name} · {formatBytes(file.size)} ·{' '}
                        {relativeTime(minutesSince(file.modifiedAt))}
                      </Text>
                    </div>
                    <Dropdown menu={actionsFor(file)} trigger={['click']} placement="bottomRight">
                      <Button
                        type="text"
                        size="small"
                        icon={<MoreOutlined />}
                        aria-label={`Actions for ${file.name}`}
                      />
                    </Dropdown>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Col>

        <Col span={24}>
          <Card
            title={
              <Breadcrumb
                className="files-breadcrumb"
                items={[
                  folderId
                    ? {
                        title: (
                          <button
                            type="button"
                            className="vd-link-button"
                            onClick={() => setFolderId(null)}
                          >
                            All files
                          </button>
                        ),
                      }
                    : { title: 'All files' },
                  ...(activeFolder ? [{ title: activeFolder.name }] : []),
                ]}
              />
            }
            extra={
              <Segmented
                value={view}
                onChange={setView}
                aria-label="View"
                options={[
                  {
                    value: 'list',
                    icon: <UnorderedListOutlined />,
                    label: compact ? <span className="vd-visually-hidden">List</span> : 'List',
                  },
                  {
                    value: 'grid',
                    icon: <AppstoreOutlined />,
                    label: compact ? <span className="vd-visually-hidden">Grid</span> : 'Grid',
                  },
                ]}
              />
            }
          >
            <div className="files-toolbar">
              <Input
                allowClear
                prefix={<SearchOutlined style={{ color: 'var(--vd-text-3)' }} />}
                placeholder="Search files"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="files-toolbar__search"
                aria-label="Search files"
              />
              <Select
                allowClear
                placeholder="Any type"
                value={kind}
                onChange={setKind}
                className="files-toolbar__select"
                aria-label="Filter by type"
                prefix={<FilterOutlined style={{ color: 'var(--vd-text-3)' }} />}
                options={Object.entries(KIND).map(([key, meta]) => ({
                  value: key,
                  label: meta.label,
                }))}
              />
              <span className="files-toolbar__count vd-num">
                {visible.length} of {files.length} files
              </span>
            </div>

            {visible.length === 0 ? (
              <EmptyState
                title="No files here"
                description={
                  query || kind
                    ? 'Nothing matches these filters.'
                    : 'Upload something to get started.'
                }
                actionLabel={query || kind ? 'Clear filters' : undefined}
                onAction={
                  query || kind
                    ? () => {
                        setQuery('');
                        setKind(null);
                      }
                    : undefined
                }
              />
            ) : view === 'list' ? (
              <Table
                rowKey="id"
                className="files-table"
                columns={columns}
                dataSource={visible}
                pagination={{ pageSize: 8, hideOnSinglePage: true, showSizeChanger: false }}
                // On a phone the table keeps to the card: a fixed layout lets
                // long names truncate instead of pushing the menu off screen.
                tableLayout={compact ? 'fixed' : undefined}
                scroll={compact ? undefined : { x: 'max-content' }}
              />
            ) : (
              <div className="file-grid">
                {visible.map((file) => (
                  <div key={file.id} className="file-card">
                    <div className={`file-card__preview vd-tone--${KIND[file.kind].tone}`}>
                      {file.kind === 'image' && file.url ? (
                        <img src={file.url} alt="" />
                      ) : (
                        KIND[file.kind].icon
                      )}
                    </div>
                    <Flex align="flex-start" gap={4}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <Tooltip title={file.name}>
                          <Text strong ellipsis style={{ display: 'block' }}>
                            {file.name}
                          </Text>
                        </Tooltip>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {formatBytes(file.size)} · {relativeTime(minutesSince(file.modifiedAt))}
                        </Text>
                      </div>
                      <Dropdown menu={actionsFor(file)} trigger={['click']} placement="bottomRight">
                        <Button
                          type="text"
                          size="small"
                          icon={<MoreOutlined />}
                          aria-label={`Actions for ${file.name}`}
                        />
                      </Dropdown>
                    </Flex>
                    <div className="file-card__foot">
                      <FolderFilled
                        className={`files-folder-glyph vd-tone--${folderTone(folderMap[file.folderId])}`}
                        aria-hidden="true"
                      />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {folderMap[file.folderId]?.name}
                      </Text>
                      {file.starred && (
                        <StarFilled
                          className="files-star"
                          style={{ marginInlineStart: 'auto' }}
                          aria-label="Starred"
                          role="img"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        title="Rename file"
        open={Boolean(renaming)}
        onCancel={() => setRenaming(null)}
        okText="Rename"
        onOk={async () => {
          const { name } = await renameForm.validateFields();
          setFiles((list) =>
            list.map((item) =>
              item.id === renaming.id ? { ...item, name, kind: fileKind(name) } : item
            )
          );
          setRenaming(null);
          message.success('File renamed');
        }}
        destroyOnHidden
      >
        <Form
          form={renameForm}
          layout="vertical"
          preserve={false}
          initialValues={{ name: renaming?.name }}
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[
              { required: true, whitespace: true, message: 'A file needs a name.' },
              { pattern: /^[^/\\]+$/, message: 'Slashes are not allowed in a file name.' },
            ]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="New folder"
        open={folderModal}
        onCancel={() => setFolderModal(false)}
        okText="Create"
        onOk={async () => {
          const { name } = await folderForm.validateFields();
          const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
          setFolders((list) => [...list, { id, name: name.trim(), color: colorFor(name) }]);
          setFolderModal(false);
          message.success(`Folder ${name.trim()} created`);
        }}
        destroyOnHidden
      >
        <Form form={folderForm} layout="vertical" preserve={false}>
          <Form.Item
            label="Folder name"
            name="name"
            rules={[
              { required: true, whitespace: true, message: 'Give the folder a name.' },
              {
                validator: (_rule, value) =>
                  folders.some(
                    (folder) => folder.name.toLowerCase() === value?.trim().toLowerCase()
                  )
                    ? Promise.reject(new Error('A folder with that name already exists.'))
                    : Promise.resolve(),
              },
            ]}
          >
            <Input placeholder="For example, Contracts" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default FileManager;
