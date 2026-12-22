import {
  BgColorsOutlined,
  FileExcelOutlined,
  FileImageOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileZipOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';

/** An icon per file kind, shared by message bubbles and the details panel. */
export const KIND_ICONS = {
  pdf: <FilePdfOutlined />,
  image: <FileImageOutlined />,
  archive: <FileZipOutlined />,
  design: <BgColorsOutlined />,
  video: <VideoCameraOutlined />,
  sheet: <FileExcelOutlined />,
  file: <FileOutlined />,
};

/** A soft tint per file kind, from the shared vd-tone palette. */
export const KIND_TONES = {
  pdf: 'red',
  image: 'cyan',
  archive: 'amber',
  design: 'pink',
  video: 'violet',
  sheet: 'green',
  file: 'gray',
};
