import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import {
  Accordion,
  AccordionItem,
  Badge,
  Banner,
  BoldIcon,
  Breadcrumb,
  ChipGroup,
  Combobox,
  Delta,
  FileDrop,
  ItalicIcon,
  Kbd,
  QuoteIcon,
  Stat,
  StatGroup,
  StatusIndicator,
  TagInput,
  ToggleButton,
  ToggleChip,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  Button,
  Card,
  Checkbox,
  Container,
  Dialog,
  DialogClose,
  Divider,
  EmptyState,
  Grid,
  IconButton,
  Image,
  Label,
  Link,
  Marker,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MetaLine,
  Pagination,
  Panel,
  PlusIcon,
  Popover,
  Progress,
  RadioGroup,
  Select,
  Sheet,
  Skeleton,
  Spinner,
  Stack,
  Switch,
  Tab,
  Table,
  TabList,
  TabPanel,
  Tabs,
  TextField,
  ToastProvider,
  Tooltip,
  useToast,
} from '../index';
import { placeholderImage } from './placeholderImage';

const meta = {
  title: 'Showcase',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
} satisfies Meta;

export default meta;

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack as="section" gap={24} style={{ paddingBlock: 48 }}>
      <Label as="h2" style={{ margin: 0 }}>
        {label}
      </Label>
      {children}
    </Stack>
  );
}

const order = [
  { item: 'Photo print, 8×10', size: '—', qty: 1, price: '$40.00' },
  { item: 'Shirt', size: 'M', qty: 1, price: '$35.00' },
];

function OrderTable() {
  return (
    <Table
      caption="Your order"
      rowKey="item"
      columns={[
        { key: 'item', header: 'Item' },
        { key: 'size', header: 'Size' },
        { key: 'qty', header: 'Qty', numeric: true },
        { key: 'price', header: 'Price', numeric: true },
      ]}
      rows={order}
      footer={{ item: 'Total', size: '', qty: 2, price: '$75.00' }}
    />
  );
}

function Page() {
  const { toast } = useToast();
  const [sending, setSending] = useState(false);
  const [page, setPage] = useState(1);
  const [tags, setTags] = useState(['design systems', 'film']);

  const sayHi = () => {
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast({ title: 'message received :)', status: 'success' });
    }, 1500);
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Container as="header">
        <Stack direction="row" justify="space-between" align="center" wrap gap={16} style={{ paddingBlock: 'var(--jr-space-header)' }}>
          <span className="jr-type-logo">Abhi Velaga</span>
          <Stack as="nav" direction="row" align="center" gap="nav-gap" wrap>
            <Link variant="nav" href="#">
              About
            </Link>
            <Link variant="nav" href="#" current>
              Merch
            </Link>
            <Link variant="nav" href="#">
              Say hi
            </Link>
            <Sheet
              trigger={<Button>Cart (2)</Button>}
              title="Cart"
              description="Prints and shirts ship within a week of a drop."
              actions={
                <>
                  <DialogClose asChild>
                    <Button>Keep browsing</Button>
                  </DialogClose>
                  <Button variant="primary">Check out</Button>
                </>
              }
            >
              <Stack gap={24}>
                <OrderTable />
                <Dialog
                  trigger={<Button>Remove the shirt</Button>}
                  title="Remove from cart?"
                  description="The shirt goes back on the shelf. You can add it again any time."
                  actions={
                    <>
                      <DialogClose asChild>
                        <Button>Keep it</Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button variant="primary">Remove</Button>
                      </DialogClose>
                    </>
                  }
                />
              </Stack>
            </Sheet>
          </Stack>
        </Stack>
      </Container>

      <Container as="main">
        <Breadcrumb
          items={[
            { label: 'Portfolio', href: '#' },
            { label: 'Merch', href: '#' },
            { label: 'Say hi' },
          ]}
        />

        <Stack as="section" gap={24} align="start" style={{ paddingBlock: '48px' }}>
          <h1 className="jr-type-display-xl" style={{ margin: 0 }}>
            say hi to me in realtime
          </h1>
          <p className="jr-type-lede" style={{ margin: 0, maxWidth: 620 }}>
            hi, welcome to my site. clicking this button runs an animation on the led strip at my desk
          </p>
          <Stack direction="row" gap={16} align="center" wrap>
            <Button variant="primary" size="large" pending={sending} onClick={sayHi}>
              {sending ? 'sending...' : 'HELLO'}
            </Button>
            {sending && <Spinner label="Sending" showLabel />}
          </Stack>
        </Stack>

        <Section label="Featured work">
          <Grid minItem="320px" gap={24}>
            <Card
              title="Biorce Design System"
              href="#"
              meta={<MetaLine>Software{'2025–now'}</MetaLine>}
              media={<Image src={placeholderImage(1)} alt="" />}
              link={{ label: 'Read the write-up', href: '#' }}
            >
              Before it, each product drifted its own way.
            </Card>
            <Card
              title="Miami Vice Fever Dream"
              href="#"
              meta={<MetaLine>Photo{'2018–19'}</MetaLine>}
              media={<Image src={placeholderImage(3)} alt="" />}
            >
              A photo series.
            </Card>
            <Card title="Track Dog Racing" href="#" meta={<Marker>Client</Marker>} media={<Skeleton ratio="3 / 2" label="Site in progress" />}>
              Coming when the site ships.
            </Card>
          </Grid>
          <Pagination page={page} pageCount={8} onPageChange={setPage} />
        </Section>

        <Section label="Write-up">
          <Tabs defaultValue="overview">
            <TabList aria-label="Write-up">
              <Tab value="overview">Overview</Tab>
              <Tab value="decisions">Decisions</Tab>
              <Tab value="credits">Credits</Tab>
            </TabList>
            <TabPanel value="overview">
              <Grid minItem="280px" gap="panel-x" style={{ alignItems: 'start' }}>
                <Panel flush>
                  <p className="jr-type-body-long" style={{ margin: 0, color: 'var(--jr-color-text-body)', maxWidth: 720 }}>
                    I built the system from scratch. Colours are roles that hold a light and a dark value, and every component is
                    documented for agents too, in the{' '}
                    <Link href="#" external>
                      Storybook
                    </Link>
                    . The tokens live in <Link href="#">one file</Link>.
                  </p>
                </Panel>
                <Panel outlined style={{ paddingBlock: 6 }}>
                  {[
                    ['Role', 'Design and build'],
                    ['Stack', 'React, Storybook'],
                    ['Years', '2025–now'],
                  ].map(([k, v], i) => (
                    <div key={k}>
                      {i > 0 && <Divider strength="soft" />}
                      <Stack direction="row" justify="space-between" gap={16} style={{ padding: '10px 0' }}>
                        <Label>{k}</Label>
                        <span>{v}</span>
                      </Stack>
                    </div>
                  ))}
                </Panel>
              </Grid>
            </TabPanel>
            <TabPanel value="decisions">
              <p className="jr-type-body-long" style={{ margin: 0, color: 'var(--jr-color-text-body)', maxWidth: 720 }}>
                Roles over raw values, so light and dark come from one set of names. Docs written for agents, so the system is
                used the way it was meant.
              </p>
            </TabPanel>
            <TabPanel value="credits">
              <p className="jr-type-body-long" style={{ margin: 0, color: 'var(--jr-color-text-muted)' }}>
                Design and engineering: Abhi Velaga.
              </p>
            </TabPanel>
          </Tabs>
        </Section>

        <Section label="Merch">
          <Grid minItem="320px" gap={48} style={{ alignItems: 'start' }}>
            <Image src={placeholderImage(5, 1200, 1500)} alt="" ratio="4 / 5" />
            <Stack gap={24}>
              <Stack direction="row" gap={8} wrap>
                <Badge variant="solid">New drop</Badge>
                <Badge tone="warning">Few left</Badge>
              </Stack>
              <h3 className="jr-type-display-lg" style={{ margin: 0 }}>
                Shirt
              </h3>
              <RadioGroup
                label="Size"
                variant="segmented"
                defaultValue="m"
                hint="XL is sold out."
                options={[
                  { value: 's', label: 'S' },
                  { value: 'm', label: 'M' },
                  { value: 'l', label: 'L' },
                  { value: 'xl', label: 'XL', disabled: true },
                ]}
              />
              <Select
                label="Ship to"
                placeholder="Choose a country"
                options={[
                  { value: 'us', label: 'United States' },
                  { value: 'ca', label: 'Canada' },
                  { value: 'gb', label: 'United Kingdom' },
                  { value: 'jp', label: 'Japan' },
                ]}
              />
              <RadioGroup
                label="Shipping"
                defaultValue="standard"
                options={[
                  { value: 'standard', label: 'Standard', hint: '5–8 business days' },
                  { value: 'express', label: 'Express', hint: '2–3 business days' },
                ]}
              />
              <Checkbox label="Email me when the next drop ships" hint="One email, no newsletter." />
              <Stack direction="row" gap={8} wrap>
                <Button variant="primary">Add to cart</Button>
                <Tooltip content="Add one more">
                  <IconButton label="Add one more">
                    <PlusIcon />
                  </IconButton>
                </Tooltip>
                <Popover trigger={<Button>Size guide</Button>} title="Size guide">
                  <p style={{ margin: 0, maxWidth: 260 }}>Shirts run true to size. Between sizes, size up.</p>
                </Popover>
                <Menu trigger={<Button>Share</Button>}>
                  <MenuLabel>Share</MenuLabel>
                  <MenuItem>Copy link</MenuItem>
                  <MenuItem>Email</MenuItem>
                  <MenuSeparator />
                  <MenuItem disabled>Print</MenuItem>
                </Menu>
              </Stack>
              <Accordion type="single" collapsible>
                <AccordionItem value="shipping" title="Shipping">
                  Orders ship within a week of a drop, tracked.
                </AccordionItem>
                <AccordionItem value="returns" title="Returns">
                  Unworn items can come back within 30 days.
                </AccordionItem>
              </Accordion>
            </Stack>
          </Grid>
        </Section>

        <Section label="Loading and empty">
          <Grid minItem="280px" gap={24} style={{ alignItems: 'start' }}>
            <Progress label="Uploading" value={7} max={12} valueLabel="7 of 12 photos" />
            <Progress label="Processing" />
            <Spinner label="Loading the gallery" showLabel />
          </Grid>
          <EmptyState
            outlined
            title="Your cart is empty"
            description="Prints and shirts ship within a week of a drop."
            action={<Button href="#">Shop merch</Button>}
          />
        </Section>

        <Section label="Tools">
          <Banner tone="warning" title="Changes not deployed">
            Two posts changed since the last build. Rebuild to put them live.
          </Banner>
          <Stack direction="row" gap={24} wrap align="center">
            <StatusIndicator tone="info" pulse progress="3/40">
              Categorizing
            </StatusIndicator>
            <StatusIndicator tone="success">Live</StatusIndicator>
            <StatusIndicator tone="danger">Build failed</StatusIndicator>
          </Stack>
          <StatGroup>
            <Stat label="Spent" value="$2,140" delta={<Delta current={2140} previous={1982} invert comparedTo="last month" />} sub="May 2026" />
            <Stat label="Saved" value="$1,310" delta={<Delta current={1310} previous={1205} comparedTo="last month" />} />
            <Stat label="Savings rate" value="38%" delta={<Delta current={38} previous={37.6} mode="abs" threshold={1} comparedTo="last month" />} />
          </StatGroup>
          <ChipGroup label="Film" collapse onClear={() => undefined}>
            {['Portra 400', 'Portra 160', 'HP5', 'Tri-X', 'Ektar 100', 'Gold 200', 'CineStill 800T', 'Delta 3200'].map((f, i) => (
              <ToggleChip key={f} count={[412, 96, 230, 88, 140, 61, 52, 19][i]} defaultPressed={i === 0}>
                {f}
              </ToggleChip>
            ))}
          </ChipGroup>
          <Grid minItem="280px" gap={24} style={{ alignItems: 'start' }}>
            <TagInput label="Tags" value={tags} onChange={setTags} suggestions={['design systems', 'film', 'tools', 'notes']} />
            <Combobox
              label="Category"
              placeholder="Search categories"
              options={[
                { value: 'groceries', label: 'Groceries', group: 'Food' },
                { value: 'dining', label: 'Dining out', group: 'Food' },
                { value: 'flights', label: 'Flights', group: 'Travel' },
                { value: 'rent', label: 'Rent', group: 'Home' },
              ]}
            />
          </Grid>
          <Toolbar aria-label="Formatting">
            <ToolbarGroup>
              <ToggleButton label="Bold">
                <BoldIcon />
              </ToggleButton>
              <ToggleButton label="Italic">
                <ItalicIcon />
              </ToggleButton>
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarGroup>
              <ToggleButton label="Heading 2">H2</ToggleButton>
              <ToggleButton label="Quote">
                <QuoteIcon />
              </ToggleButton>
            </ToolbarGroup>
          </Toolbar>
          <Table
            caption="Transactions"
            rowKey="id"
            selectable
            defaultSort={{ key: 'amount', direction: 'desc' }}
            columns={[
              { key: 'merchant', header: 'Merchant', sortable: true },
              { key: 'category', header: 'Category' },
              { key: 'amount', header: 'Amount', numeric: true, sortable: true },
            ]}
            rows={[
              { id: '1', merchant: 'Grocery store', category: 'Groceries', amount: 84.12 },
              { id: '2', merchant: 'Coffee shop', category: 'Coffee', amount: 6.5 },
              { id: '3', merchant: 'Airline', category: 'Flights', amount: 342 },
            ]}
          />
          <FileDrop accept="application/pdf" multiple onFiles={() => undefined} hint="Statements stay on this computer." />
          <p className="jr-type-body" style={{ margin: 0, color: 'var(--jr-color-text-muted)' }}>
            Step through photos with <Kbd keys={['←']} /> <Kbd keys={['→']} />, close with <Kbd keys={['Esc']} />.
          </p>
        </Section>

        <Section label="Settings">
          <Stack gap={16}>
            <Switch label="Autoplay video" defaultChecked hint="Clips play muted until you turn sound on." />
            <Switch label="Show the dot grid" />
          </Stack>
        </Section>

        <Section label="Contact">
          <form onSubmit={(e) => e.preventDefault()} style={{ display: 'grid', gap: 20, maxWidth: 460 }}>
            <TextField label="Email" type="email" defaultValue="abhi@" error="That address is missing its domain, like gmail.com." />
            <TextField label="Message" multiline rows={4} placeholder="What are you making?" hint="A sentence or two is plenty." />
            <div>
              <Button type="submit" variant="primary">
                Send
              </Button>
            </div>
          </form>
        </Section>
      </Container>

      <Container as="footer" style={{ paddingBlock: '24px 36px' }}>
        <Divider />
        <Stack direction="row" justify="center" wrap gap="8px 32px" style={{ paddingTop: 24 }}>
          {['YouTube', 'Instagram', 'Spotify', 'Resume', 'This site'].map((l) => (
            <Link key={l} variant="footer" href="#">
              {l}
            </Link>
          ))}
        </Stack>
      </Container>
    </div>
  );
}

/** Every component on one page, composed the way abhi.work uses them. Click HELLO, open the cart, hover a card title. */
export const Showcase: StoryObj = {
  render: () => (
    <ToastProvider>
      <Page />
    </ToastProvider>
  ),
};
