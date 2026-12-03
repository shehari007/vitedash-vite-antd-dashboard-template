import { Card, Typography, Empty, Button, Space } from 'antd';
import { PlusOutlined, FileAddOutlined } from '@ant-design/icons';
import PageHeader from '@/components/PageHeader';

const { Text, Paragraph } = Typography;

const Blank = () => {
  return (
    <div>
      <PageHeader title="Blank Page" subtitle="A starting point for your next screen." />

      <Card>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <Space orientation="vertical" size={8}>
              <Text strong>This is a blank page template</Text>
              <Paragraph type="secondary" style={{ maxWidth: 400, margin: '0 auto' }}>
                Use this page as a starting point for creating new pages in your admin dashboard.
                Add your content, components, and logic here.
              </Paragraph>
            </Space>
          }
        >
          <Space>
            <Button type="primary" icon={<PlusOutlined />}>
              Add Content
            </Button>
            <Button icon={<FileAddOutlined />}>Create Component</Button>
          </Space>
        </Empty>
      </Card>
    </div>
  );
};

export default Blank;
