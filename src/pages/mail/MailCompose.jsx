import { Button, Flex, Form, Input, Modal, Select } from 'antd';
import { SaveOutlined, SendOutlined } from '@ant-design/icons';
import { MAIL_CONTACTS } from '@/data/mail';
import { isEmail } from './mailModel';

/**
 * The compose dialog. `initial` pre-fills it for a reply or a forward.
 *
 * "To" is a tags select, so a known contact can be picked from the list and
 * any other address typed in, then checked by the validator below.
 */
const MailCompose = ({ open, initial, onSend, onSaveDraft, onClose }) => {
  const [form] = Form.useForm();

  const submit = async () => {
    const values = await form.validateFields();
    onSend(values);
  };

  return (
    <Modal
      title={initial?.title || 'New message'}
      open={open}
      onCancel={onClose}
      width={640}
      destroyOnHidden
      footer={
        <Flex justify="space-between" gap={8} wrap>
          <Button onClick={onClose}>Discard</Button>
          <Flex gap={8}>
            <Button icon={<SaveOutlined />} onClick={() => onSaveDraft(form.getFieldsValue())}>
              Save draft
            </Button>
            <Button type="primary" icon={<SendOutlined />} onClick={submit}>
              Send
            </Button>
          </Flex>
        </Flex>
      }
    >
      <Form
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={{ to: [], subject: '', body: '', ...initial?.values }}
        requiredMark={false}
      >
        <Form.Item
          label="To"
          name="to"
          rules={[
            { required: true, message: 'Add at least one recipient.' },
            {
              validator: (_rule, value = []) =>
                value.every(isEmail)
                  ? Promise.resolve()
                  : Promise.reject(new Error('One of these is not a valid email address.')),
            },
          ]}
        >
          <Select
            mode="tags"
            placeholder="Name or email address"
            tokenSeparators={[',', ' ', ';']}
            options={MAIL_CONTACTS.map((contact) => ({
              value: contact.email,
              label: `${contact.name} <${contact.email}>`,
            }))}
          />
        </Form.Item>
        <Form.Item label="Subject" name="subject">
          <Input placeholder="What is it about?" />
        </Form.Item>
        <Form.Item
          label="Message"
          name="body"
          rules={[{ required: true, message: 'Write something before sending.' }]}
        >
          <Input.TextArea rows={9} placeholder="Write your message" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default MailCompose;
