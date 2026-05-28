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
  { id: 'dashboard', label: 'Home', icon: Activity },
  { id: 'crm', label: 'Customers', icon: UsersRound },
  { id: 'agents', label: 'AI Staff', icon: Bot },
  { id: 'calls', label: 'Call Desk', icon: PhoneCall },
  { id: 'campaigns', label: 'Follow-ups', icon: Megaphone },
  { id: 'analytics', label: 'Reports', icon: BarChart3 },
  { id: 'organization', label: 'Team', icon: Building2 },
  { id: 'settings', label: 'Setup', icon: Settings2 }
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

function notify(message) {
  window.dispatchEvent(new CustomEvent('everyagent:notify', { detail: message }));
}

function Toast({ message }) {
  if (!message) return null;
  return <div className="toast" role="status">{message}</div>;
}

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
      <span>{useFirebase ? 'Cloud save on' : 'Demo save on'}</span>
      <strong>{useFirebase ? 'Your business data is connected to Firebase' : 'Changes are saved on this computer while we set up cloud sync'}</strong>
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
        <button
          aria-label={`Open ${item.title}`}
          onClick={() => notify(`${item.title} workflow opened`)}
          title={`Open ${item.title}`}
          type="button"
        >
          <ChevronRight size={18} />
        </button>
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

const setupSteps = [
  { title: 'Tell us about your business', detail: 'Add services, prices, timings, and common customer questions.', action: 'Add business info', icon: Settings2 },
  { title: 'Choose what AI should handle', detail: 'Calls, customer messages, booking, payment reminders, or support.', action: 'Choose jobs', icon: Bot },
  { title: 'Test with one customer', detail: 'Try a safe demo call or message before going live.', action: 'Start test', icon: PhoneCall }
];

const todayActions = [
  { title: 'New customers waiting', value: '4', detail: 'Reply or let AI follow up', action: 'View customers', target: 'crm', icon: UsersRound },
  { title: 'Follow-ups ready', value: '3', detail: 'Payment, demo, and offer reminders', action: 'Open follow-ups', target: 'campaigns', icon: Megaphone },
  { title: 'AI call test', value: '1 min', detail: 'Enter a number and try the flow', action: 'Try call', target: 'calls', icon: PhoneCall }
];

function SetupGuide({ onNavigate }) {
  return (
    <section className="simple-grid">
      {setupSteps.map((step, index) => {
        const Icon = step.icon;
        return (
          <article className="simple-card" key={step.title}>
            <div className="step-number">{index + 1}</div>
            <div className="simple-icon"><Icon size={22} /></div>
            <h2>{step.title}</h2>
            <p>{step.detail}</p>
            <button className="icon-text" onClick={() => onNavigate(index === 2 ? 'calls' : 'settings')} type="button">
              {step.action}
            </button>
          </article>
        );
      })}
    </section>
  );
}

function TodayActions({ onNavigate }) {
  return (
    <section className="panel owner-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Today</span>
          <h2>What needs attention</h2>
        </div>
      </div>
      <div className="owner-actions">
        {todayActions.map((item) => {
          const Icon = item.icon;
          return (
            <button className="owner-action" key={item.title} onClick={() => onNavigate(item.target)} type="button">
              <span><Icon size={20} /></span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </div>
              <b>{item.value}</b>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function PlainLanguageStrip() {
  return (
    <section className="plain-strip">
      <div>
        <strong>No technical setup needed</strong>
        <span>We ask simple business questions and turn them into AI call, chat, and follow-up workflows.</span>
      </div>
      <div>
        <strong>Built for affordable plans</strong>
        <span>Start with basic customer follow-up and add advanced tools only when the business needs them.</span>
      </div>
      <div>
        <strong>Human control stays on</strong>
        <span>AI can handle routine work, but owner approval and team handoff remain visible.</span>
      </div>
    </section>
  );
}

function LeadTable({ full = false }) {
  return (
    <section className="panel lead-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Customers</span>
          <h2>{full ? 'Customer List' : 'New Customers'}</h2>
        </div>
        <button className="icon-text" onClick={() => notify('Customer form opened')} type="button"><UserRoundPlus size={18} /> Add customer</button>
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
          <span className="eyebrow">Your Process</span>
          <h2>Customer Follow-up Board</h2>
        </div>
        <button className="icon-text" onClick={() => notify(syncState)} type="button"><Workflow size={18} /> {syncState}</button>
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
          <span className="eyebrow">Try It</span>
          <h2>See how AI talks</h2>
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
        <button className="primary" onClick={() => notify(`${mode === 'call' ? 'Call' : 'Chat'} demo started`)} type="button"><Mic size={18} /> Try demo</button>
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
          <span className="eyebrow">Business Info</span>
          <h2>What AI should know</h2>
        </div>
        <button className="icon-only" aria-label="Settings" onClick={() => notify('Business brain settings opened')} title="Settings" type="button"><Settings2 size={19} /></button>
      </div>
      <div className="setup-grid">
        <label>
          What kind of business?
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
          What should AI do first?
          <select defaultValue="Receptionist + sales">
            <option>Receptionist + sales</option>
            <option>Warm sales assistant</option>
            <option>Professional receptionist</option>
            <option>Support desk</option>
            <option>Campaign manager</option>
          </select>
        </label>
        <label className="wide">
          Services, prices, timings, common questions
          <textarea defaultValue={'Services: bookings, product questions, support, payments\nPricing: add plans, discounts, delivery rules\nHandoff: send complex leads to owner or team'} />
        </label>
      </div>
      <div className="checklist">
        <div><CheckCircle2 size={18} /> Business answers added</div>
        <div><CheckCircle2 size={18} /> Messages ready for testing</div>
        <div><Clock3 size={18} /> Real calling setup pending</div>
      </div>
    </section>
  );
}

function FlowBuilder() {
  return (
    <section className="panel flow-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Follow-up Flow</span>
          <h2>What AI does step by step</h2>
        </div>
        <button className="icon-text" onClick={() => notify('Test automation queued')} type="button"><Send size={18} /> Test</button>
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
        <button className="icon-text" onClick={() => notify('New campaign draft created')} type="button"><Megaphone size={18} /> New</button>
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
        <button className="icon-text" onClick={() => notify('Invite flow opened')} type="button"><Building2 size={18} /> Invite</button>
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

function DashboardPage({ onNavigate }) {
  return (
    <section className="page">
      <PageHeader
        eyebrow="Start here"
        title="Let AI handle customer calls and follow-ups"
        description="Set up your business once. EveryAgent can answer routine questions, follow up with customers, book appointments, and tell your team when a human should step in."
        action={<button className="primary" onClick={() => onNavigate('settings')} type="button"><BellRing size={18} /> Set up business</button>}
      />
      <SetupGuide onNavigate={onNavigate} />
      <TodayActions onNavigate={onNavigate} />
      <PlainLanguageStrip />
      <section className="stats-grid">
        <StatCard icon={PhoneCall} label="Calls answered" value="1,248" trend="+18% this week" />
        <StatCard icon={MessageCircle} label="Messages replied" value="8,930" trend="92% handled" />
        <StatCard icon={Megaphone} label="Follow-ups sent" value="3,420" trend="38% replied" />
        <StatCard icon={Languages} label="Languages" value="10" trend="For local customers" />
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
        eyebrow="Customers"
        title="See who needs a reply"
        description="Keep customer names, needs, language, and next follow-up in one simple place."
        action={<button className="primary" onClick={() => notify('Customer form opened')} type="button"><UserRoundPlus size={18} /> Add customer</button>}
      />
      <section className="stats-grid">
        {pipeline.map((item) => (
          <section className="stat-card" key={item.label}>
            <div className="stat-icon" style={{ background: item.color, color: '#ffffff' }}><UsersRound size={20} /></div>
            <div>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
              <span>customers</span>
            </div>
          </section>
        ))}
      </section>
      <section className="page-grid crm-grid">
        <LeadTable full />
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Next</span>
              <h2>What to do next</h2>
            </div>
          </div>
          <div className="mini-list">
            <div className="mini-row single"><strong>Call Riya at 5:30 PM</strong><span>AI can do this</span></div>
            <div className="mini-row single"><strong>Send price details to clinic</strong><span>Owner approval useful</span></div>
            <div className="mini-row single"><strong>Payment reminders</strong><span>124 customers ready</span></div>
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
        eyebrow="AI Staff"
        title="Choose what your AI helper should do"
        description="Start with one simple job like answering calls, replying to messages, or sending follow-ups. Add more later."
        action={<button className="primary" onClick={() => notify('New AI helper opened')} type="button"><Bot size={18} /> Add AI helper</button>}
      />
      <section className="agent-grid">
        {agentRoles.map((role) => (
          <article className="panel agent-card" key={role.name}>
            <div className="agent-icon"><Bot size={22} /></div>
            <h2>{role.name}</h2>
            <p>{role.detail}</p>
            <div className="agent-meta">
              <span>Phone</span>
              <span>Messages</span>
              <span>Customers</span>
            </div>
            <button className="icon-text" onClick={() => notify(`${role.name} configuration opened`)} type="button"><SlidersHorizontal size={18} /> Configure</button>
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
        eyebrow="Call Desk"
        title="Test an AI phone call"
        description="Enter a customer number and test the flow safely. Real phone calling will be connected after provider setup."
        action={<button className="primary" onClick={startMockCall} type="button"><PhoneCall size={18} /> Try call</button>}
      />
      <section className="page-grid two-col">
        <AgentSimulator />
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Call Test</span>
              <h2>Who should AI call?</h2>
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
        eyebrow="Follow-ups"
        title="Bring customers back automatically"
        description="Send reminders for payments, missed calls, appointments, offers, and service updates."
        action={<button className="primary" onClick={() => notify('Follow-up builder opened')} type="button"><Megaphone size={18} /> Create follow-up</button>}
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
        eyebrow="Reports"
        title="Know what is working"
        description="See calls answered, replies sent, customers converted, and when a human had to help."
        action={<button className="icon-text" onClick={() => notify('Analytics export prepared')} type="button"><BarChart3 size={18} /> Export</button>}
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
        eyebrow="Ready Work"
        title="Choose a ready-made task"
        description="Pick common business tasks like missed call follow-up, appointment booking, payment reminder, or customer support."
        action={<button className="primary" onClick={() => notify('Task builder opened')} type="button"><Workflow size={18} /> Build task</button>}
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
        eyebrow="Setup"
        title="Tell AI about your business"
        description="Add your services, prices, timings, language, and handoff rules. This is what AI uses when talking to customers."
        action={<button className="primary" onClick={() => notify('Business setup saved')} type="button"><Settings2 size={18} /> Save business info</button>}
      />
      <section className="page-grid two-col">
        <KnowledgeSetup />
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Connections</span>
              <h2>What is connected</h2>
            </div>
          </div>
          <div className="checklist">
            <div><Clock3 size={18} /> Real phone calling</div>
            <div><Clock3 size={18} /> Customer messages</div>
            <div><Clock3 size={18} /> Customer data saving</div>
            <div><Clock3 size={18} /> AI answer engine</div>
          </div>
        </section>
      </section>
    </section>
  );
}

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState('');
  useEffect(() => {
    const onNotify = (event) => {
      setToast(event.detail);
      window.clearTimeout(window.everyagentToastTimer);
      window.everyagentToastTimer = window.setTimeout(() => setToast(''), 2400);
    };
    window.addEventListener('everyagent:notify', onNotify);
    return () => window.removeEventListener('everyagent:notify', onNotify);
  }, []);
  const pages = {
    dashboard: <DashboardPage onNavigate={setActivePage} />,
    crm: <CrmPage />,
    agents: <AgentsPage />,
    calls: <CallsPage />,
    campaigns: <CampaignsPage />,
    analytics: <AnalyticsPage />,
    automations: <AutomationsPage />,
    organization: (
      <section className="page">
        <PageHeader
          eyebrow="Team"
          title="Who should handle what?"
          description="Choose who gets customer updates, who approves important replies, and when AI should ask a human."
          action={<button className="primary" onClick={() => notify('Invite teammate flow opened')} type="button"><Building2 size={18} /> Invite teammate</button>}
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
          <span>EveryAgent AI</span>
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
      <Toast message={toast} />
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
