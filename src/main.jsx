import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  BarChart3,
  BellRing,
  Bot,
  BrainCircuit,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Headphones,
  Languages,
  Megaphone,
  MessageCircle,
  Mic,
  PhoneCall,
  Send,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRoundPlus,
  UsersRound,
  Workflow
} from 'lucide-react';
import {
  agentRoles,
  callTranscript,
  campaigns,
  channelFlow,
  channelTranscript,
  languages,
  leads,
  organization,
  playbooks,
  workflowColumns
} from './data/workspace';
import { useFirebase } from './services/firebaseClient';
import { createMockCall } from './services/mockCalls';
import {
  createWorkflowCard,
  deleteWorkflowCard,
  loadWorkflows,
  moveWorkflowCard
} from './services/workflowStore';
import './styles.css';

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: Activity },
  { id: 'crm', label: 'CRM', icon: UsersRound },
  { id: 'agents', label: 'Agents', icon: Bot },
  { id: 'calls', label: 'Calls', icon: PhoneCall },
  { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'organization', label: 'Organization', icon: Building2 },
  { id: 'settings', label: 'Settings', icon: Settings2 }
];

const pipeline = [
  { label: 'New', value: 126, color: '#1d725b' },
  { label: 'Qualified', value: 84, color: '#b5832a' },
  { label: 'Follow-up', value: 57, color: '#c55038' },
  { label: 'Converted', value: 31, color: '#102421' }
];

const analytics = [
  { label: 'Call answer rate', value: 86 },
  { label: 'Automation success', value: 92 },
  { label: 'Lead conversion', value: 38 },
  { label: 'Human handoff', value: 14 }
];

function PageHeader({ eyebrow, title, description, action }) {
  return (
    <header className="topbar compact">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

function WorkspaceMode() {
  return (
    <div className="mode-banner">
      <span>{useFirebase ? 'Firebase connected' : 'Local API mode'}</span>
      <strong>{useFirebase ? 'Auth + Firestore ready' : 'Using local JSON API until .env.local is configured'}</strong>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend }) {
  return (
    <section className="stat-card">
      <div className="stat-icon"><Icon size={20} /></div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{trend}</span>
      </div>
    </section>
  );
}

function PlaybookCard({ item }) {
  const Icon = item.icon;
  return (
    <article className="playbook-card">
      <div className="playbook-top">
        <span><Icon size={20} /></span>
        <button aria-label={`Open ${item.title}`} title={`Open ${item.title}`}><ChevronRight size={18} /></button>
      </div>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
    </article>
  );
}

function RoleStrip() {
  return (
    <section className="role-strip">
      {agentRoles.map((role) => (
        <article className="role-card" key={role.name}>
          <strong>{role.name}</strong>
          <span>{role.detail}</span>
        </article>
      ))}
    </section>
  );
}

function LeadTable({ full = false }) {
  return (
    <section className="panel lead-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">CRM</span>
          <h2>{full ? 'Customer Pipeline' : 'Live Leads'}</h2>
        </div>
        <button className="icon-text"><UserRoundPlus size={18} /> Add lead</button>
      </div>
      <div className="table">
        {leads.map((lead) => (
          <div className="table-row" key={lead.name}>
            <div>
              <strong>{lead.name}</strong>
              <span>{lead.source} / {lead.intent}</span>
            </div>
            <span className="language">{lead.language}</span>
            <span className={`status ${lead.status.toLowerCase()}`}>{lead.status}</span>
            <span>{lead.next}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function CustomWorkflowBoard() {
  const [columns, setColumns] = useState(workflowColumns);
  const [drafts, setDrafts] = useState({});
  const [draggedCard, setDraggedCard] = useState(null);
  const [syncState, setSyncState] = useState('Local demo');

  useEffect(() => {
    loadWorkflows()
      .then((data) => {
        setColumns(data);
        setSyncState(useFirebase ? 'Saved to Firestore' : 'Saved to API');
      })
      .catch(() => setSyncState('Local demo'));
  }, []);

  const addCard = async (columnId) => {
    const title = drafts[columnId]?.trim();
    if (!title) return;
    const fallbackCard = {
      id: `custom-${Date.now()}`,
      title,
      detail: 'Custom workflow item',
      tag: 'Custom'
    };
    let card = fallbackCard;
    try {
      const column = columns.find((item) => item.id === columnId);
      card = await createWorkflowCard(columnId, title, column?.cards.length ?? 0);
      setSyncState(useFirebase ? 'Saved to Firestore' : 'Saved to API');
    } catch {
      setSyncState('Local demo');
    }
    setColumns((current) => current.map((column) => (
      column.id === columnId ? { ...column, cards: [...column.cards, card] } : column
    )));
    setDrafts((current) => ({ ...current, [columnId]: '' }));
  };

  const removeCard = async (columnId, cardId) => {
    setColumns((current) => current.map((column) => (
      column.id === columnId
        ? { ...column, cards: column.cards.filter((card) => card.id !== cardId) }
        : column
    )));
    try {
      await deleteWorkflowCard(columnId, cardId);
      setSyncState(useFirebase ? 'Saved to Firestore' : 'Saved to API');
    } catch {
      setSyncState('Local demo');
    }
  };

  const moveCard = async (targetColumnId) => {
    if (!draggedCard || draggedCard.columnId === targetColumnId) return;
    setColumns((current) => {
      const sourceColumn = current.find((column) => column.id === draggedCard.columnId);
      const card = sourceColumn?.cards.find((item) => item.id === draggedCard.cardId);
      if (!card) return current;
      return current.map((column) => {
        if (column.id === draggedCard.columnId) {
          return { ...column, cards: column.cards.filter((item) => item.id !== draggedCard.cardId) };
        }
        if (column.id === targetColumnId) {
          return { ...column, cards: [...column.cards, card] };
        }
        return column;
      });
    });
    try {
      const targetColumn = columns.find((column) => column.id === targetColumnId);
      const sourceColumn = columns.find((column) => column.id === draggedCard.columnId);
      const card = sourceColumn?.cards.find((item) => item.id === draggedCard.cardId);
      if (card) {
        const serverColumns = await moveWorkflowCard(draggedCard.columnId, targetColumnId, card, targetColumn?.cards.length ?? 0);
        if (serverColumns) setColumns(serverColumns);
        setSyncState(useFirebase ? 'Saved to Firestore' : 'Saved to API');
      }
    } catch {
      setSyncState('Local demo');
    }
    setDraggedCard(null);
  };

  return (
    <section className="panel board-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Personalize</span>
          <h2>Company Workflow Board</h2>
        </div>
        <button className="icon-text"><Workflow size={18} /> {syncState}</button>
      </div>
      <div className="kanban-board">
        {columns.map((column) => (
          <section
            className="kanban-column"
            key={column.id}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => moveCard(column.id)}
          >
            <div className="kanban-heading">
              <strong>{column.title}</strong>
              <span>{column.cards.length}</span>
            </div>
            <div className="kanban-cards">
              {column.cards.map((card) => (
                <article
                  className="kanban-card"
                  draggable
                  key={card.id}
                  onDragStart={() => setDraggedCard({ columnId: column.id, cardId: card.id })}
                >
                  <div>
                    <strong>{card.title}</strong>
                    <span>{card.detail}</span>
                  </div>
                  <div className="kanban-actions">
                    <span className="pill">{card.tag}</span>
                    <button aria-label={`Remove ${card.title}`} onClick={() => removeCard(column.id, card.id)} type="button">Remove</button>
                  </div>
                </article>
              ))}
            </div>
            <div className="add-card">
              <input
                placeholder="Add item"
                value={drafts[column.id] ?? ''}
                onChange={(event) => setDrafts((current) => ({ ...current, [column.id]: event.target.value }))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') addCard(column.id);
                }}
              />
              <button onClick={() => addCard(column.id)} type="button">Add</button>
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function AgentSimulator() {
  const [mode, setMode] = useState('call');
  const [language, setLanguage] = useState('Hinglish');
  const script = useMemo(() => mode === 'chat' ? channelTranscript : callTranscript, [mode]);

  return (
    <section className="panel simulator">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">AI Agent</span>
          <h2>Call and Chat Simulator</h2>
        </div>
        <div className="segmented" aria-label="Channel selector">
          <button className={mode === 'call' ? 'active' : ''} onClick={() => setMode('call')}><PhoneCall size={16} /> Call</button>
          <button className={mode === 'chat' ? 'active' : ''} onClick={() => setMode('chat')}><MessageCircle size={16} /> Chat</button>
        </div>
      </div>
      <div className="simulator-controls">
        <label>
          <Languages size={17} />
          <select value={language} onChange={(event) => setLanguage(event.target.value)}>
            {languages.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <button className="primary"><Mic size={18} /> Start demo</button>
      </div>
      <div className="phone-shell">
        <div className="call-header">
          <span className="pulse-dot" />
          <div>
            <strong>{mode === 'call' ? 'Live AI call' : 'Live AI chat'}</strong>
            <p>{language} / any business demo</p>
          </div>
        </div>
        <div className="transcript">
          {script.map((line, index) => (
            <div className={line.speaker === 'AI Agent' ? 'bubble ai' : 'bubble user'} key={`${line.speaker}-${index}`}>
              <span>{line.speaker}</span>
              <p>{line.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function KnowledgeSetup() {
  return (
    <section className="panel setup-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">No-code setup</span>
          <h2>Business Brain</h2>
        </div>
        <button className="icon-only" aria-label="Settings" title="Settings"><Settings2 size={19} /></button>
      </div>
      <div className="setup-grid">
        <label>
          Business type
          <select defaultValue="Any local business">
            <option>Any local business</option>
            <option>Clinic</option>
            <option>Coaching center</option>
            <option>Real estate</option>
            <option>Retail shop</option>
            <option>Service agency</option>
          </select>
        </label>
        <label>
          Agent role
          <select defaultValue="Receptionist + sales">
            <option>Receptionist + sales</option>
            <option>Warm sales assistant</option>
            <option>Professional receptionist</option>
            <option>Support desk</option>
            <option>Campaign manager</option>
          </select>
        </label>
        <label className="wide">
          Business knowledge
          <textarea defaultValue={'Services: bookings, product questions, support, payments\nPricing: add plans, discounts, delivery rules\nHandoff: send complex leads to owner or team'} />
        </label>
      </div>
      <div className="checklist">
        <div><CheckCircle2 size={18} /> FAQs trained</div>
        <div><CheckCircle2 size={18} /> Messaging channels connected</div>
        <div><Clock3 size={18} /> Call provider integration pending</div>
      </div>
    </section>
  );
}

function FlowBuilder() {
  return (
    <section className="panel flow-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Automation</span>
          <h2>Omnichannel Flow</h2>
        </div>
        <button className="icon-text"><Send size={18} /> Test</button>
      </div>
      <div className="flow-list">
        {channelFlow.map((step, index) => (
          <div className="flow-step" key={step}>
            <span>{index + 1}</span>
            <p>{step}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CampaignsPanel() {
  return (
    <section className="panel campaign-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Campaigns</span>
          <h2>Outbound Automation</h2>
        </div>
        <button className="icon-text"><Megaphone size={18} /> New</button>
      </div>
      <div className="mini-list">
        {campaigns.map((campaign) => (
          <div className="mini-row" key={campaign.name}>
            <div>
              <strong>{campaign.name}</strong>
              <span>{campaign.channel} / {campaign.audience}</span>
            </div>
            <span className="pill">{campaign.status}</span>
            <span>{campaign.metric}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function OrganizationPanel() {
  return (
    <section className="panel organization-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Organization</span>
          <h2>Teams and Handoffs</h2>
        </div>
        <button className="icon-text"><Building2 size={18} /> Invite</button>
      </div>
      <div className="mini-list">
        {organization.map((item) => (
          <div className="mini-row org-row" key={item.team}>
            <div>
              <strong>{item.team}</strong>
              <span>{item.agent}</span>
            </div>
            <span>{item.owner}</span>
            <span>{item.handoff}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function DashboardPage() {
  return (
    <section className="page">
      <PageHeader
        eyebrow="India-first multilingual workspace"
        title="AI staff for every customer conversation"
        description="Run calls, chat, support, sales follow-ups, campaigns, operations, and organization handoffs from one dashboard."
        action={<button className="primary"><BellRing size={18} /> Launch AI workspace</button>}
      />
      <RoleStrip />
      <section className="stats-grid">
        <StatCard icon={PhoneCall} label="Calls handled" value="1,248" trend="+18% this week" />
        <StatCard icon={MessageCircle} label="Messages handled" value="8,930" trend="92% automated" />
        <StatCard icon={Megaphone} label="Campaign touches" value="3,420" trend="38% response rate" />
        <StatCard icon={Languages} label="Languages" value="10" trend="Indic-first" />
      </section>
      <section className="page-grid two-col">
        <AgentSimulator />
        <KnowledgeSetup />
        <FlowBuilder />
        <CampaignsPanel />
      </section>
    </section>
  );
}

function CrmPage() {
  return (
    <section className="page">
      <PageHeader
        eyebrow="CRM"
        title="Leads, customers, follow-ups, and handoffs"
        description="Track every customer from first message or call to conversion, with owner, language, next action, and status."
        action={<button className="primary"><UserRoundPlus size={18} /> Add customer</button>}
      />
      <section className="stats-grid">
        {pipeline.map((item) => (
          <section className="stat-card" key={item.label}>
            <div className="stat-icon" style={{ background: item.color, color: '#ffffff' }}><UsersRound size={20} /></div>
            <div>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
              <span>pipeline contacts</span>
            </div>
          </section>
        ))}
      </section>
      <section className="page-grid crm-grid">
        <LeadTable full />
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Tasks</span>
              <h2>Next Actions</h2>
            </div>
          </div>
          <div className="mini-list">
            <div className="mini-row single"><strong>Call hot lead at 5:30 PM</strong><span>Assigned to AI agent</span></div>
            <div className="mini-row single"><strong>Send proposal to clinic</strong><span>Human approval needed</span></div>
            <div className="mini-row single"><strong>Payment reminder batch</strong><span>124 contacts ready</span></div>
          </div>
        </section>
      </section>
      <CustomWorkflowBoard />
    </section>
  );
}

function AgentsPage() {
  return (
    <section className="page">
      <PageHeader
        eyebrow="Agents"
        title="Create AI staff for every department"
        description="Configure role, language, channel, business knowledge, escalation rules, and what each agent is allowed to do."
        action={<button className="primary"><Bot size={18} /> New agent</button>}
      />
      <section className="agent-grid">
        {agentRoles.map((role) => (
          <article className="panel agent-card" key={role.name}>
            <div className="agent-icon"><Bot size={22} /></div>
            <h2>{role.name}</h2>
            <p>{role.detail}</p>
            <div className="agent-meta">
              <span>Voice</span>
              <span>Chat</span>
              <span>CRM</span>
            </div>
            <button className="icon-text"><SlidersHorizontal size={18} /> Configure</button>
          </article>
        ))}
      </section>
      <section className="page-grid two-col">
        <KnowledgeSetup />
        <FlowBuilder />
      </section>
    </section>
  );
}

function CallsPage() {
  const [callForm, setCallForm] = useState({
    number: '',
    agent: 'Receptionist',
    language: 'Hinglish'
  });
  const [callStatus, setCallStatus] = useState('Mock calling ready');

  const startMockCall = async () => {
    if (!callForm.number.trim()) {
      setCallStatus('Enter a number first');
      return;
    }

    try {
      const call = await createMockCall(callForm);
      setCallStatus(`Queued ${call.agent} call for ${call.number}`);
    } catch {
      setCallStatus('API not running. Start npm run api');
    }
  };

  return (
    <section className="page">
      <PageHeader
        eyebrow="Calls"
        title="AI calling console"
        description="Prototype incoming and outgoing call flows. Real calling will connect through Exotel, Twilio, Plivo, Airtel IQ, or SIP."
        action={<button className="primary" onClick={startMockCall}><PhoneCall size={18} /> Start call</button>}
      />
      <section className="page-grid two-col">
        <AgentSimulator />
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Call setup</span>
              <h2>Number and Routing</h2>
            </div>
          </div>
          <div className="setup-grid single-col">
            <label>
              Customer number
              <input
                placeholder="+91 98765 43210"
                value={callForm.number}
                onChange={(event) => setCallForm((current) => ({ ...current, number: event.target.value }))}
              />
            </label>
            <label>
              Agent
              <select value={callForm.agent} onChange={(event) => setCallForm((current) => ({ ...current, agent: event.target.value }))}>
                <option>Receptionist</option>
                <option>Sales Agent</option>
                <option>Support Agent</option>
              </select>
            </label>
            <label>
              Language
              <select value={callForm.language} onChange={(event) => setCallForm((current) => ({ ...current, language: event.target.value }))}>
                <option>Hinglish</option>
                <option>Hindi</option>
                <option>English</option>
                <option>Tamil</option>
              </select>
            </label>
          </div>
          <div className="checklist">
            <div><CheckCircle2 size={18} /> {callStatus}</div>
            <div><Clock3 size={18} /> Mock call mode active</div>
            <div><ShieldCheck size={18} /> Consent and recording rules pending</div>
          </div>
        </section>
      </section>
    </section>
  );
}

function CampaignsPage() {
  return (
    <section className="page">
      <PageHeader
        eyebrow="Campaigns"
        title="Automated follow-up campaigns"
        description="Run lead recovery, payment reminders, broadcasts, reactivation, and service updates across voice and messaging channels."
        action={<button className="primary"><Megaphone size={18} /> Create campaign</button>}
      />
      <section className="page-grid two-col">
        <CampaignsPanel />
        <FlowBuilder />
      </section>
      <CustomWorkflowBoard />
    </section>
  );
}

function AnalyticsPage() {
  return (
    <section className="page">
      <PageHeader
        eyebrow="Analytics"
        title="Understand performance across calls, messages, agents, and campaigns"
        description="See what is working, where customers drop, how often humans are needed, and which languages convert best."
        action={<button className="icon-text"><BarChart3 size={18} /> Export</button>}
      />
      <section className="stats-grid">
        <StatCard icon={BarChart3} label="Conversion rate" value="38%" trend="+6% vs last week" />
        <StatCard icon={Headphones} label="Avg response time" value="14s" trend="voice + chat" />
        <StatCard icon={BrainCircuit} label="AI resolution" value="78%" trend="no human needed" />
        <StatCard icon={Languages} label="Top language" value="Hindi" trend="42% volume" />
      </section>
      <section className="panel analytics-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Performance</span>
            <h2>Channel and Agent Health</h2>
          </div>
        </div>
        <div className="bar-list">
          {analytics.map((item) => (
            <div className="bar-row" key={item.label}>
              <span>{item.label}</span>
              <div><i style={{ width: `${item.value}%` }} /></div>
              <strong>{item.value}%</strong>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

function AutomationsPage() {
  return (
    <section className="page">
      <PageHeader
        eyebrow="Automations"
        title="Ready workflows for local businesses"
        description="Use proven workflows for missed calls, lead nurture, booking, payment reminders, support, and customer reactivation."
        action={<button className="primary"><Workflow size={18} /> Build flow</button>}
      />
      <section className="playbook-grid">
        {playbooks.map((item) => <PlaybookCard item={item} key={item.title} />)}
      </section>
      <CustomWorkflowBoard />
    </section>
  );
}

function SettingsPage() {
  return (
    <section className="page">
      <PageHeader
        eyebrow="Settings"
        title="Workspace setup"
        description="Connect channels, AI models, call providers, billing, compliance, and business data sources."
        action={<button className="primary"><Settings2 size={18} /> Save setup</button>}
      />
      <section className="page-grid two-col">
        <KnowledgeSetup />
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Integrations</span>
              <h2>Connectors</h2>
            </div>
          </div>
          <div className="checklist">
            <div><Clock3 size={18} /> Call provider</div>
            <div><Clock3 size={18} /> Messaging channel</div>
            <div><Clock3 size={18} /> Database and CRM</div>
            <div><Clock3 size={18} /> AI model provider</div>
          </div>
        </section>
      </section>
    </section>
  );
}

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const pages = {
    dashboard: <DashboardPage />,
    crm: <CrmPage />,
    agents: <AgentsPage />,
    calls: <CallsPage />,
    campaigns: <CampaignsPage />,
    analytics: <AnalyticsPage />,
    automations: <AutomationsPage />,
    organization: (
      <section className="page">
        <PageHeader
          eyebrow="Organization"
          title="Teams, permissions, and handoffs"
          description="Define which team owns each customer type, when AI should escalate, and who gets notified."
          action={<button className="primary"><Building2 size={18} /> Invite teammate</button>}
        />
        <OrganizationPanel />
      </section>
    ),
    settings: <SettingsPage />
  };

  return (
    <main className="app">
      <aside className="sidebar">
        <div className="brand">
          <div><Bot size={24} /></div>
          <span>BhashaAgent AI</span>
        </div>
        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={activePage === item.id ? 'active' : ''}
                key={item.id}
                onClick={() => setActivePage(item.id)}
                type="button"
              >
                <Icon size={18} /> {item.label}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-card">
          <Sparkles size={20} />
          <strong>No-code MVP</strong>
          <p>Business owner sets knowledge, channels, campaigns, and team handoff rules.</p>
        </div>
      </aside>

      <section className="content">
        <WorkspaceMode />
        {pages[activePage]}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
