import {
  CalendarCheck,
  MessageCircle,
  PhoneCall,
  WalletCards
} from 'lucide-react';

export const agentRoles = [
  { name: 'Receptionist', detail: 'Calls attend, bookings, FAQs, handoff' },
  { name: 'Sales Agent', detail: 'Lead qualify, offers, payment nudges' },
  { name: 'Support Agent', detail: 'Complaints, order status, tickets' },
  { name: 'Campaign Agent', detail: 'Broadcasts, reminders, follow-ups' }
];

export const leads = [
  { name: 'Riya Sharma', source: 'Chat', intent: 'Demo booking', language: 'Hinglish', status: 'Hot', next: 'Call at 5:30 PM' },
  { name: 'Aman Verma', source: 'Missed call', intent: 'Price question', language: 'Hindi', status: 'New', next: 'AI callback queued' },
  { name: 'Nisha Clinic', source: 'Referral', intent: 'Clinic ops', language: 'English', status: 'Warm', next: 'Proposal follow-up' },
  { name: 'Sri Sai Traders', source: 'Message', intent: 'Catalog bot', language: 'Telugu', status: 'Hot', next: 'Send payment link' }
];

export const campaigns = [
  { name: 'Missed lead winback', channel: 'Call + chat + SMS', audience: 'New enquiries', status: 'Running', metric: '38% replies' },
  { name: 'Monthly payment reminder', channel: 'Voice + message', audience: 'Due invoices', status: 'Ready', metric: '124 contacts' },
  { name: 'Festive offer broadcast', channel: 'Chat + email', audience: 'Warm leads', status: 'Draft', metric: '3 languages' }
];

export const organization = [
  { team: 'Sales', agent: 'Lead qualification agent', owner: 'Rahul', handoff: 'High-value leads' },
  { team: 'Front desk', agent: 'Receptionist agent', owner: 'Priya', handoff: 'Bookings and reschedule' },
  { team: 'Support', agent: 'Customer support agent', owner: 'Amit', handoff: 'Complaint escalation' }
];

export const playbooks = [
  { title: 'Missed Call Recovery', description: 'AI calls back in 60 seconds, captures need, and creates a lead.', icon: PhoneCall },
  { title: 'Lead Nurture', description: 'Auto replies across chat channels, qualifies buyers, and nudges for payment.', icon: MessageCircle },
  { title: 'Appointment Booking', description: 'Finds slots, confirms booking, and sends reminder in customer language.', icon: CalendarCheck },
  { title: 'Payment Reminder', description: 'Polite local-language follow-ups with UPI/payment link support.', icon: WalletCards }
];

export const languages = ['Hindi', 'Hinglish', 'Tamil', 'Telugu', 'Bengali', 'Marathi', 'Gujarati', 'Kannada', 'Malayalam', 'Punjabi'];

export const callTranscript = [
  { speaker: 'AI Agent', text: 'Namaste, main aapke business ka AI agent bol raha hoon. Aap booking, price, order ya support ke liye call kar rahe hain?' },
  { speaker: 'Customer', text: 'Mujhe service ke baare mein details aur price chahiye.' },
  { speaker: 'AI Agent', text: 'Bilkul. Main aapki requirement note kar leta hoon, best package suggest karta hoon, aur details aapke preferred channel par bhej deta hoon.' },
  { speaker: 'Customer', text: 'Theek hai, shaam ko call back karna.' },
  { speaker: 'AI Agent', text: 'Done. Follow-up 6 PM ke liye set ho gaya. Team ko CRM mein update mil jayega.' }
];

export const channelTranscript = [
  { speaker: 'Customer', text: 'Product available hai? Price aur delivery bata do.' },
  { speaker: 'AI Agent', text: 'Haan, available hai. Main catalog, price, delivery time aur payment link aapke preferred channel par bhej raha hoon.' },
  { speaker: 'Customer', text: 'Mujhe kal follow-up kar dena.' },
  { speaker: 'AI Agent', text: 'Done. Follow-up kal 11 AM schedule ho gaya aur lead CRM mein save ho gayi.' }
];

export const channelFlow = [
  'Greeting + language detect',
  'Business FAQ answer',
  'Lead qualification',
  'Catalog/service suggestion',
  'Booking or payment link',
  'CRM update + follow-up'
];

export const workflowColumns = [
  {
    id: 'new',
    title: 'New leads',
    cards: [
      { id: 'lead-1', title: 'Missed call callback', detail: 'AI calls new enquiries within 60 seconds', tag: 'Call' },
      { id: 'lead-2', title: 'Website enquiry', detail: 'Ask budget, need, city, and timeline', tag: 'Chat' }
    ]
  },
  {
    id: 'qualified',
    title: 'Qualified',
    cards: [
      { id: 'lead-3', title: 'High-intent buyer', detail: 'Send offer and payment link', tag: 'Sales' }
    ]
  },
  {
    id: 'followup',
    title: 'Follow-up',
    cards: [
      { id: 'lead-4', title: 'Payment reminder', detail: 'Voice + message reminder tomorrow', tag: 'Campaign' }
    ]
  },
  {
    id: 'done',
    title: 'Converted',
    cards: [
      { id: 'lead-5', title: 'Booked appointment', detail: 'Reminder scheduled and owner notified', tag: 'CRM' }
    ]
  }
];
