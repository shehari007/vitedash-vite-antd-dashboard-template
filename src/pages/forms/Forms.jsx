import { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  DatePicker,
  TimePicker,
  Switch,
  Radio,
  Checkbox,
  Slider,
  InputNumber,
  Cascader,
  Rate,
  ColorPicker,
  AutoComplete,
  Upload,
  Button,
  Row,
  Col,
  Tabs,
  Steps,
  Result,
  Progress,
  App,
} from 'antd';
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  BellOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  ControlOutlined,
  CrownOutlined,
  DollarOutlined,
  EditOutlined,
  FileTextOutlined,
  FormOutlined,
  InboxOutlined,
  NodeIndexOutlined,
  PaperClipOutlined,
  ProfileOutlined,
  ShopOutlined,
  TeamOutlined,
  UndoOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/PageHeader';
import './forms.css';

const { TextArea } = Input;
const { RangePicker } = DatePicker;

const locationOptions = [
  {
    value: 'usa',
    label: 'United States',
    children: [
      {
        value: 'ca',
        label: 'California',
        children: [
          { value: 'la', label: 'Los Angeles' },
          { value: 'sf', label: 'San Francisco' },
        ],
      },
      {
        value: 'ny',
        label: 'New York',
        children: [{ value: 'nyc', label: 'New York City' }],
      },
    ],
  },
  {
    value: 'pk',
    label: 'Pakistan',
    children: [
      {
        value: 'pb',
        label: 'Punjab',
        children: [{ value: 'lhr', label: 'Lahore' }],
      },
    ],
  },
];

const companySuggestions = ['Acme Corp', 'Globex Inc', 'Initech', 'Umbrella LLC', 'Hooli'].map(
  (name) => ({
    value: name,
  })
);

const CATEGORY_OPTIONS = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'design', label: 'Design' },
  { value: 'marketing', label: 'Marketing' },
];

const PLAN_OPTIONS = [
  { label: 'Starter', value: 'starter' },
  { label: 'Pro', value: 'pro' },
  { label: 'Enterprise', value: 'enterprise' },
];

const TAG_OPTIONS = ['Internal', 'Client-facing', 'High Priority', 'Recurring'];

/** A titled group of fields inside a form card. */
const FormSection = ({ icon, tone = 'blue', title, description, children }) => (
  <section className="forms-section">
    <div className="forms-section__head">
      <span className={`forms-section__tile vd-tone--${tone}`} aria-hidden="true">
        {icon}
      </span>
      <div>
        <h3 className="forms-section__title">{title}</h3>
        {description && <p className="forms-section__desc">{description}</p>}
      </div>
    </div>
    {children}
  </section>
);

const FormFooter = ({ hint, children }) => (
  <div className="forms-footer">
    {hint && <span className="forms-footer__hint">{hint}</span>}
    <div className="forms-footer__actions">{children}</div>
  </div>
);

/* ------------------------------------------------------------------------- */

const PreviewRow = ({ icon, label, children, empty }) => (
  <div className="forms-preview__row">
    <dt>
      {icon}
      {label}
    </dt>
    <dd className={empty ? 'is-empty' : undefined}>{empty ? 'Not set' : children}</dd>
  </div>
);

/** Reads the form as you type with Form.useWatch, the way a real summary panel would. */
const ProjectPreview = ({ form }) => {
  const values = Form.useWatch([], form) || {};
  const category = CATEGORY_OPTIONS.find((option) => option.value === values.category);
  const plan = PLAN_OPTIONS.find((option) => option.value === values.plan);
  const tracked = ['projectName', 'category', 'deadline', 'description', 'tags'];
  const filled = tracked.filter((key) => {
    const value = values[key];
    return Array.isArray(value) ? value.length > 0 : Boolean(value && String(value).trim());
  }).length;
  const percent = Math.round((filled / tracked.length) * 100);

  return (
    <Card title="Live preview" className="forms-preview">
      <h3 className={`forms-preview__name${values.projectName ? '' : ' is-empty'}`}>
        {values.projectName || 'Untitled project'}
      </h3>
      {values.description && <p className="forms-preview__desc">{values.description}</p>}

      <dl className="forms-preview__list">
        <PreviewRow icon={<AppstoreOutlined />} label="Category" empty={!category}>
          <span className="forms-pill vd-tone--blue">{category?.label}</span>
        </PreviewRow>
        <PreviewRow icon={<CalendarOutlined />} label="Deadline" empty={!values.deadline}>
          {values.deadline?.format?.('MMM D, YYYY')}
        </PreviewRow>
        <PreviewRow icon={<CrownOutlined />} label="Plan" empty={!plan}>
          {plan?.label}
        </PreviewRow>
        <PreviewRow icon={<TeamOutlined />} label="Capacity" empty={values.capacity == null}>
          <span className="vd-num">{values.capacity}%</span>
        </PreviewRow>
        <PreviewRow icon={<BellOutlined />} label="Notifications">
          {values.notifications ? 'On' : 'Off'}
        </PreviewRow>
        <PreviewRow icon={<FileTextOutlined />} label="Tags" empty={!values.tags?.length}>
          <span className="forms-pills">
            {values.tags?.map((tag) => (
              <span key={tag} className="forms-pill vd-tone--gray">
                {tag}
              </span>
            ))}
          </span>
        </PreviewRow>
      </dl>

      <div className="forms-preview__progress">
        <div className="forms-preview__progress-label">
          <span>Completeness</span>
          <span className="vd-num">{percent}%</span>
        </div>
        <Progress percent={percent} showInfo={false} size="small" />
      </div>
    </Card>
  );
};

const BasicDetailsForm = () => {
  const { message } = App.useApp();
  const [form] = Form.useForm();

  const handleFinish = (values) => {
    message.success('Form submitted successfully');
    console.log('form values', values);
  };

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} xl={16}>
        <Card className="forms-card">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleFinish}
            initialValues={{ notifications: true, plan: 'pro', capacity: 50 }}
          >
            <FormSection
              icon={<ProfileOutlined />}
              title="Project details"
              description="The basics your team will see first."
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Project name"
                    name="projectName"
                    rules={[
                      { required: true, whitespace: true, message: 'Please enter a project name' },
                      { min: 3, message: 'Use at least 3 characters' },
                    ]}
                  >
                    <Input placeholder="e.g. Customer Portal" maxLength={60} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Category"
                    name="category"
                    rules={[{ required: true, message: 'Please select a category' }]}
                  >
                    <Select placeholder="Select a category" options={CATEGORY_OPTIONS} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item label="Description" name="description">
                    <TextArea
                      rows={4}
                      placeholder="Describe the project scope"
                      showCount
                      maxLength={300}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </FormSection>

            <FormSection
              icon={<CalendarOutlined />}
              tone="violet"
              title="Planning"
              description="When it is due and who is working on it."
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item label="Deadline" name="deadline">
                    <DatePicker style={{ width: '100%' }} format="MMM D, YYYY" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="Plan" name="plan">
                    <Radio.Group options={PLAN_OPTIONS} optionType="button" buttonStyle="solid" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="Team capacity" name="capacity">
                    <Slider min={0} max={100} tooltip={{ formatter: (value) => `${value}%` }} />
                  </Form.Item>
                </Col>
              </Row>
            </FormSection>

            <FormSection
              icon={<BellOutlined />}
              tone="cyan"
              title="Preferences"
              description="Labels and alerts for this project."
            >
              <Form.Item name="tags" label="Tags">
                <Checkbox.Group options={TAG_OPTIONS} />
              </Form.Item>
              <Form.Item label="Email notifications" htmlFor="forms-notifications">
                <div className="forms-inline-switch">
                  <Form.Item name="notifications" valuePropName="checked" noStyle>
                    <Switch id="forms-notifications" />
                  </Form.Item>
                  Send me an email when the status changes
                </div>
              </Form.Item>
            </FormSection>

            <FormFooter hint="Fields marked with * are required.">
              <Button htmlType="button" icon={<UndoOutlined />} onClick={() => form.resetFields()}>
                Reset
              </Button>
              <Button type="primary" htmlType="submit" icon={<CheckOutlined />}>
                Create project
              </Button>
            </FormFooter>
          </Form>
        </Card>
      </Col>
      <Col xs={24} xl={8}>
        <ProjectPreview form={form} />
      </Col>
    </Row>
  );
};

/* ------------------------------------------------------------------------- */

const AdvancedFieldsForm = () => {
  const { message } = App.useApp();
  const [form] = Form.useForm();

  const handleFinish = (values) => {
    message.success('Advanced form submitted successfully');
    console.log('advanced form values', values);
  };

  return (
    <Card className="forms-card">
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{ color: '#3e63dd' }}
      >
        <FormSection
          icon={<DollarOutlined />}
          tone="green"
          title="Budget and schedule"
          description="Number inputs with a prefix, and time and date ranges."
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item label="Budget" name="budget">
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  step={100}
                  prefix="$"
                  placeholder="0"
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Working hours" name="workingHours">
                <TimePicker.RangePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Project window" name="projectWindow">
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <FormSection
          icon={<ShopOutlined />}
          tone="violet"
          title="Company"
          description="Suggestions as you type, nested choices, and a colour picker."
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item label="Company" name="company">
                <AutoComplete
                  options={companySuggestions}
                  placeholder="Start typing a company name"
                  filterOption={(inputValue, option) =>
                    option.value.toLowerCase().includes(inputValue.toLowerCase())
                  }
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Location" name="location">
                <Cascader options={locationOptions} placeholder="Select a location" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Brand colour" name="color">
                <ColorPicker showText />
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <FormSection
          icon={<PaperClipOutlined />}
          tone="amber"
          title="Rating and files"
          description="A star rating and a drag and drop upload that stays in the browser."
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item label="Priority rating" name="rating">
                <Rate />
              </Form.Item>
            </Col>
            <Col xs={24} md={16}>
              <Form.Item
                label="Attachments"
                name="attachments"
                valuePropName="fileList"
                getValueFromEvent={(e) => e?.fileList}
              >
                <Upload.Dragger beforeUpload={() => false} multiple>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag files here</p>
                  <p className="ant-upload-hint">Nothing leaves your browser in this demo.</p>
                </Upload.Dragger>
              </Form.Item>
            </Col>
          </Row>
        </FormSection>

        <FormFooter hint="All fields here are optional.">
          <Button htmlType="button" icon={<UndoOutlined />} onClick={() => form.resetFields()}>
            Reset
          </Button>
          <Button type="primary" htmlType="submit" icon={<CheckOutlined />}>
            Submit
          </Button>
        </FormFooter>
      </Form>
    </Card>
  );
};

/* ------------------------------------------------------------------------- */

const wizardSteps = [
  {
    title: 'Account',
    content: 'Who you are',
    heading: 'Create your account',
    intro: 'You will use these details to sign in.',
  },
  {
    title: 'Company',
    content: 'Where you work',
    heading: 'Tell us about your company',
    intro: 'This helps us tailor the workspace to your team.',
  },
  {
    title: 'Review',
    content: 'Check and finish',
    heading: 'Review your details',
    intro: 'Edit anything that does not look right, then finish.',
  },
];

const TEAM_SIZE_OPTIONS = [
  { value: '1-10', label: '1 to 10 employees' },
  { value: '11-50', label: '11 to 50 employees' },
  { value: '51-200', label: '51 to 200 employees' },
  { value: '200+', label: '200+ employees' },
];

const INDUSTRY_OPTIONS = [
  { value: 'saas', label: 'SaaS' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'finance', label: 'Finance' },
  { value: 'other', label: 'Other' },
];

const labelOf = (options, value) => options.find((option) => option.value === value)?.label;

const MultiStepWizard = () => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [current, setCurrent] = useState(0);
  const [completed, setCompleted] = useState(false);

  const stepFields = {
    0: ['fullName', 'email', 'password'],
    1: ['companyName', 'teamSize', 'industry'],
  };

  const next = async () => {
    try {
      await form.validateFields(stepFields[current]);
      setCurrent((step) => step + 1);
    } catch {
      // validation errors are shown inline by the Form
    }
  };

  const back = () => setCurrent((step) => step - 1);

  const handleFinish = (values) => {
    message.success('Onboarding complete');
    console.log('wizard values', values);
    setCompleted(true);
  };

  const startOver = () => {
    form.resetFields();
    setCurrent(0);
    setCompleted(false);
  };

  if (completed) {
    return (
      <Card className="forms-wizard">
        <Result
          status="success"
          icon={<CheckCircleOutlined />}
          title="You're all set"
          subTitle="This is where you would redirect to the dashboard or call a real API."
          extra={
            <Button type="primary" icon={<UndoOutlined />} onClick={startOver}>
              Start over
            </Button>
          }
        />
      </Card>
    );
  }

  const step = wizardSteps[current];
  const isLast = current === wizardSteps.length - 1;

  return (
    <Card className="forms-card forms-wizard">
      <div className="forms-wizard__steps">
        <Steps
          current={current}
          size="small"
          items={wizardSteps.map(({ title, content }) => ({ title, content }))}
        />
      </div>

      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <div className="forms-wizard__body">
          <div className="forms-wizard__intro">
            <h3>{step.heading}</h3>
            <p>{step.intro}</p>
          </div>

          <div style={{ display: current === 0 ? 'block' : 'none' }}>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Full name"
                  name="fullName"
                  rules={[{ required: true, whitespace: true, message: 'Please enter your name' }]}
                >
                  <Input placeholder="Jane Doe" autoComplete="name" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Email"
                  name="email"
                  rules={[
                    { required: true, message: 'Please enter your email' },
                    { type: 'email', message: 'Please enter a valid email' },
                  ]}
                >
                  <Input placeholder="you@example.com" autoComplete="email" />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item
              label="Password"
              name="password"
              extra="At least 8 characters."
              rules={[
                { required: true, message: 'Please create a password' },
                { min: 8, message: 'Use at least 8 characters' },
              ]}
            >
              <Input.Password placeholder="Create a password" autoComplete="new-password" />
            </Form.Item>
          </div>

          <div style={{ display: current === 1 ? 'block' : 'none' }}>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Company name"
                  name="companyName"
                  rules={[
                    { required: true, whitespace: true, message: 'Please enter your company name' },
                  ]}
                >
                  <Input placeholder="Acme Corp" autoComplete="organization" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Team size"
                  name="teamSize"
                  rules={[{ required: true, message: 'Please select a team size' }]}
                >
                  <Select placeholder="Select team size" options={TEAM_SIZE_OPTIONS} />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item
              label="Industry"
              name="industry"
              rules={[{ required: true, message: 'Please select an industry' }]}
            >
              <Select placeholder="Select an industry" options={INDUSTRY_OPTIONS} />
            </Form.Item>
          </div>

          {current === 2 && (
            <Form.Item shouldUpdate noStyle>
              {() => (
                <dl className="forms-review">
                  <div className="forms-review__group">
                    <div className="forms-review__head">
                      Account
                      <Button
                        type="link"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => setCurrent(0)}
                        aria-label="Edit account details"
                      >
                        Edit
                      </Button>
                    </div>
                    <div className="forms-review__row">
                      <dt>Full name</dt>
                      <dd>{form.getFieldValue('fullName')}</dd>
                    </div>
                    <div className="forms-review__row">
                      <dt>Email</dt>
                      <dd>{form.getFieldValue('email')}</dd>
                    </div>
                  </div>
                  <div className="forms-review__group">
                    <div className="forms-review__head">
                      Company
                      <Button
                        type="link"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => setCurrent(1)}
                        aria-label="Edit company details"
                      >
                        Edit
                      </Button>
                    </div>
                    <div className="forms-review__row">
                      <dt>Company</dt>
                      <dd>{form.getFieldValue('companyName')}</dd>
                    </div>
                    <div className="forms-review__row">
                      <dt>Team size</dt>
                      <dd>{labelOf(TEAM_SIZE_OPTIONS, form.getFieldValue('teamSize'))}</dd>
                    </div>
                    <div className="forms-review__row">
                      <dt>Industry</dt>
                      <dd>{labelOf(INDUSTRY_OPTIONS, form.getFieldValue('industry'))}</dd>
                    </div>
                  </div>
                </dl>
              )}
            </Form.Item>
          )}
        </div>

        <FormFooter hint={`Step ${current + 1} of ${wizardSteps.length}`}>
          {current > 0 && (
            <Button icon={<ArrowLeftOutlined />} onClick={back}>
              Back
            </Button>
          )}
          {!isLast && (
            <Button type="primary" onClick={next}>
              Continue <ArrowRightOutlined />
            </Button>
          )}
          {isLast && (
            <Button type="primary" htmlType="submit" icon={<CheckOutlined />}>
              Finish
            </Button>
          )}
        </FormFooter>
      </Form>
    </Card>
  );
};

const Forms = () => {
  return (
    <div>
      <PageHeader
        title="Forms"
        subtitle="A range of form patterns built entirely with Ant Design."
      />

      <Tabs
        className="forms-tabs"
        defaultActiveKey="basic"
        items={[
          {
            key: 'basic',
            label: 'Basic details',
            icon: <FormOutlined />,
            children: <BasicDetailsForm />,
          },
          {
            key: 'advanced',
            label: 'Advanced fields',
            icon: <ControlOutlined />,
            children: <AdvancedFieldsForm />,
          },
          {
            key: 'wizard',
            label: 'Multi step wizard',
            icon: <NodeIndexOutlined />,
            children: <MultiStepWizard />,
          },
        ]}
      />
    </div>
  );
};

export default Forms;
