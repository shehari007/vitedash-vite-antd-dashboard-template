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
  FolderAddOutlined,
  FolderFilled,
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

const KIND = {
  pdf: { icon: <FilePdfOutlined />, color: '#dc2626', label: 'PDF' },
  doc: { icon: <FileTextOutlined />, color: '#1d4ed8', label: 'Document' },
  sheet: { icon: <FileExcelOutlined />, color: '#15803d', label: 'Spreadsheet' },
  image: { icon: <FileImageOutlined />, color: '#0f766e', label: 'Image' },
  design: { icon: <BgColorsOutlined />, color: '#be185d', label: 'Design' },
  video: { icon: <PlaySquareOutlined />, color: '#6d28d9', label: 'Video' },
  audio: { icon: <CustomerServiceOutlined />, color: '#c2410c', label: 'Audio' },
  archive: { icon: <FileZipOutlined />, color: '#a16207', label: 'Archive' },
  file: { icon: <FileOutlined />, color: '#64748b', label: 'File' },
};

/** The storage meter groups the nine kinds into five buckets people recognise. */
const BUCKETS = [
  { key: 'doc', label: 'Documents', kinds: ['pdf', 'doc', 'sheet'], color: '#1d4ed8' },
  { key: 'image', label: 'Images', kinds: ['image', 'design'], color: '#0f766e' },
  { key: 'video', label: 'Video and audio', kinds: ['video', 'audio'], color: '#6d28d9' },
  { key: 'archive', label: 'Archives', kinds: ['archive'], color: '#a16207' },
  { key: 'file', label: 'Other', kinds: ['file'], color: '#64748b' },
];

const hydrate = (files, now = Date.now()) =>
  files.map(({ minutesAgo, ...file }) => ({
    ...file,
    kind: fileKind(file.name),
    modifiedAt: now - minutesAgo * 60000,
  }));

const FileIcon = ({ kind, size = 18 }) => (
  <span className="file-icon" style={{ color: KIND[kind].color, fontSize: size }}>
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
        <Flex align="center" gap={12}>
          <FileIcon kind={file.kind} size={22} />
          <div style={{ minWidth: 0 }}>
            <Text strong style={{ display: 'block' }}>
              {name}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {KIND[file.kind].label}
            </Text>
          </div>
          {file.starred && <StarFilled style={{ color: '#fadb14' }} aria-label="Starred" />}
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
          <FolderFilled style={{ color: folderMap[id]?.color }} />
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
      responsive: ['sm'],
      sorter: (a, b) => a.modifiedAt - b.modifiedAt,
      render: (value) => <Text type="secondary">{relativeTime(minutesSince(value))}</Text>,
    },
    {
      title: 'Size',
      dataIndex: 'size',
      key: 'size',
      align: 'end',
      sorter: (a, b) => a.size - b.size,
      render: (value) => formatBytes(value),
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
          <Card title="Storage" style={{ height: '100%' }}>
            <Flex justify="space-between" align="baseline" style={{ marginBottom: 8 }}>
              <Text style={{ fontSize: 24, fontWeight: 600 }}>{formatBytes(used)}</Text>
              <Text type="secondary">of {formatBytes(STORAGE_QUOTA)}</Text>
            </Flex>
            <div
              className="storage-bar"
              role="img"
              aria-label={`${Math.round((used / STORAGE_QUOTA) * 100)} percent of storage used`}
            >
              {usage.map((bucket) => (
                <span
                  key={bucket.key}
                  style={{
                    width: `${(bucket.bytes / STORAGE_QUOTA) * 100}%`,
                    background: bucket.color,
                  }}
                />
              ))}
            </div>
            <ul className="vd-plain-list" style={{ marginTop: 16 }}>
              {usage.map((bucket) => (
                <li key={bucket.key} className="vd-legend-row">
                  <span className="vd-legend-row__swatch" style={{ background: bucket.color }} />
                  <span className="vd-legend-row__label">{bucket.label}</span>
                  <Text type="secondary">{formatBytes(bucket.bytes)}</Text>
                </li>
              ))}
            </ul>
            <Dragger
              beforeUpload={upload}
              showUploadList={false}
              multiple
              style={{ marginTop: 16, padding: '4px 0' }}
            >
              <p className="ant-upload-drag-icon" style={{ marginBottom: 8 }}>
                <CloudUploadOutlined />
              </p>
              <p className="ant-upload-text" style={{ fontSize: 14 }}>
                Drop files here or click to upload
              </p>
              <p className="ant-upload-hint" style={{ fontSize: 12 }}>
                Files stay in your browser. Nothing is sent anywhere.
              </p>
            </Dragger>
          </Card>
        </Col>

        <Col xs={24} xl={16}>
          <Card
            title="Folders"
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
                    <FolderFilled style={{ color: folder.color, fontSize: 30 }} />
                    <span className="folder-tile__name">{folder.name}</span>
                    <span className="folder-tile__meta">
                      {inFolder.length} files · {formatBytes(size)}
                    </span>
                  </button>
                );
              })}
            </div>

            <Text type="secondary" className="files-section-label">
              Starred
            </Text>
            {starred.length === 0 ? (
              <Text type="secondary">Star a file from its menu and it shows up here.</Text>
            ) : (
              <ul className="vd-plain-list starred-list">
                {starred.map((file) => (
                  <li key={file.id}>
                    <FileIcon kind={file.kind} size={20} />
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
                options={[
                  { value: 'list', icon: <UnorderedListOutlined />, label: 'List' },
                  { value: 'grid', icon: <AppstoreOutlined />, label: 'Grid' },
                ]}
              />
            }
          >
            <Flex gap={8} wrap style={{ marginBottom: 16 }}>
              <Input
                allowClear
                prefix={<SearchOutlined style={{ opacity: 0.5 }} />}
                placeholder="Search files"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                style={{ width: 260 }}
                aria-label="Search files"
              />
              <Select
                allowClear
                placeholder="Any type"
                value={kind}
                onChange={setKind}
                style={{ width: 170 }}
                aria-label="Filter by type"
                options={Object.entries(KIND).map(([key, meta]) => ({
                  value: key,
                  label: meta.label,
                }))}
              />
            </Flex>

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
                columns={columns}
                dataSource={visible}
                pagination={{ pageSize: 8, hideOnSinglePage: true, showSizeChanger: false }}
                scroll={{ x: 'max-content' }}
              />
            ) : (
              <div className="file-grid">
                {visible.map((file) => (
                  <div key={file.id} className="file-card">
                    <div
                      className="file-card__preview"
                      style={{
                        color: KIND[file.kind].color,
                        background: `${KIND[file.kind].color}14`,
                      }}
                    >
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
                    <Flex align="center" gap={6} style={{ marginTop: 8 }}>
                      <span
                        className="vd-dot"
                        style={{
                          background: folderMap[file.folderId]?.color || colorFor(file.name),
                        }}
                      />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {folderMap[file.folderId]?.name}
                      </Text>
                      {file.starred && (
                        <StarFilled
                          style={{ color: '#fadb14', marginInlineStart: 'auto' }}
                          aria-label="Starred"
                        />
                      )}
                    </Flex>
                  </div>
                ))}
              </div>
            )}
            <Text type="secondary" style={{ display: 'block', marginTop: 12, fontSize: 12 }}>
              {visible.length} of {files.length} files
            </Text>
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
