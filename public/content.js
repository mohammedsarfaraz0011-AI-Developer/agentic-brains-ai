/* content.js: every list, price, link and contact detail on the site.
   Change words here. Nothing in here should be a claim you cannot prove. */
export const CONTENT = {
  contact: { email: 'agenticbrainsai@gmail.com', phone: '8297273130', phoneIntl: '+918297273130', city: 'Hyderabad, India', street: '9-4-51/35/20, IAS Colony, Hakimpet', postcode: '500008', whatsapp: 'https://wa.me/919885640291' },
  // Cloudflare Turnstile site keys (both public). testSiteKey is Cloudflare's own test key, used on localhost only.
  turnstile: { siteKey: '0x4AAAAAAHM6PVE9ZJGKtXTo', testSiteKey: '1x00000000000000000000AA' },
  // Empty links stay hidden. Add Instagram, YouTube and so on when they are ready.
  social: { LinkedIn: 'https://www.linkedin.com/company/138143906/', Instagram: '', YouTube: '', GitHub: '' },

  // Optional Google Flow films for the first screen, for example 'media/start.mp4'.
  // Leave empty to use the painted still with moving water and clouds.
  films: { start: '' },

  // The header, in order: [word, section it opens, dropdown]. A dropdown is 'services', 'industries', 'products' or a list of [name, link].
  menu: [
    ['Home', '#top'],
    ['Services', '#services', 'services'],
    ['Solutions', '#industries', 'industries'],
    ['Products', '#products', 'products'],
    ['AI Production', '#production', [['Content agent', '#p-content'], ['UGC AI ads', '#p-ugc'], ['Marketing agent', '#p-marketing']]],
    ['Work', '#work'],
    ['About', '#about'],
    ['Insights', '#insights', [['Guides', '#insights'], ['What missed messages cost', '#impact'], ['Questions and answers', '#faq']]],
  ],

  products: [
    ['chat', 'WhatsApp AI Assistant', 'Replies, books, reminds and follows up, day and night.', '#p-reception'],
    ['magnet', 'Lead generation agent', 'Collects leads, fills in the gaps and ranks them.', '#p-lead'],
    ['pipeline', 'Sales agent', 'Answers objections, books the call and keeps following up.', '#p-sales'],
    ['pen', 'Content agent', 'Drafts posts, videos and blogs in your own voice.', '#p-content'],
    ['chart', 'Marketing agent', 'Watches campaigns and moves new leads into your CRM.', '#p-marketing'],
    ['book', 'Knowledge assistant', 'Answers from your documents and shows the source.', '#p-know'],
    ['cloche', 'QR restaurant ordering', 'Scan, order and pay from the table. In development.', '#p-qr'],
  ],

  how: [
    ['Pick one job', 'You tell us where time or customers slip away. We choose the job to fix first.'],
    ['Try it yourself', 'We set up a demo with your own business details, so you can message it before you decide.'],
    ['Connect your tools', 'We link it to the calendar, sheet, CRM and WhatsApp number you already use.'],
    ['Go live, then add', 'When the first job runs well, we add the next one.'],
  ],
  rules: [
    ['It never guesses', 'Agents use only information you have approved. If the answer is not there, they say so.'],
    ['A person can step in', 'Anything sensitive or unclear goes to your team.'],
    ['Only the data it needs', 'We design each system with India’s DPDP Act 2023 in mind.'],
  ],

  reads: [
    ['Which job should you automate first?', 'Look for work that happens every day, follows the same steps and hurts when it is late. Replying to enquiries is usually the best start, because a slow reply can lose the customer. Leave rare or unusual jobs for later.'],
    ['What should you prepare?', 'Write down your services, timings, rules and the twenty questions customers ask most. Decide which questions must always go to a person. An agent is only as good as the answers you give it.'],
    ['When is an AI agent the wrong choice?', 'When a simple form or a fixed reminder would do the job, use that. It costs less and has less to go wrong. Agents earn their place when customers ask the same thing in many different ways.'],
  ],

  outcomes: ['Answer every message.', 'Win more leads.', 'Publish every week.', 'Close the follow-ups.'],

  services: [
    ['magnet', 'Lead generation', 'Finds businesses and buyers that fit your customer profile, from ads, forms, listings and outreach.'],
    ['filter', 'Lead qualification and routing', 'Asks the right questions, scores the answer and sends the lead to the right person.'],
    ['id', 'Lead enrichment', 'Fills in missing company, role and contact details before anyone picks up the phone.'],
    ['headset', 'Customer support', 'Answers common questions on WhatsApp and your website, and hands over to your team when needed.'],
    ['receipt', 'Invoice processing', 'Reads invoices, checks the figures, updates your sheet or accounts and sends payment reminders.'],
    ['share', 'Marketing and social media automation', 'Plans, queues and publishes posts, and syncs Meta lead ads to your CRM.'],
    ['pen', 'Content creation', 'Drafts posts, images, videos and blogs in the way your brand already speaks.'],
    ['chart', 'Performance marketing', 'Runs the repetitive side of ad campaigns: reports, budget checks and lead follow-up.'],
    ['camera', 'UGC AI ads', 'Creator-style video ads made with AI: script, presenter, product shots and captions.'],
    ['browser', 'Website development', 'Fast websites with forms, chat and booking wired to your automations from day one.'],
    ['pipeline', 'Sales pipeline automation', 'Moves every deal forward with reminders, follow-ups and a pipeline that updates itself.'],
  ],

  industries: [
    ['Clinics', 'tooth', 'Books, moves and cancels appointments, reminds patients and follows up after the visit.', ['“Is Saturday 11 am free?”', 'Checks the doctor’s calendar', 'Books it and sends a reminder'], ['AI booking for clinics', '/ai-appointment-booking-for-clinics']],
    ['Salons', 'scissors', 'Fills the chair: bookings on WhatsApp, reminders before the visit and a nudge when it is time to return.', ['“Haircut and colour today?”', 'Offers the free slots', 'Confirms the stylist and time'], ['WhatsApp booking for salons', '/whatsapp-booking-for-salons']],
    ['Gyms', 'dumbbell', 'Handles trial requests, membership questions and renewals while trainers stay on the floor.', ['“What are your monthly plans?”', 'Shares plans, offers a trial', 'Books the trial, alerts the trainer']],
    ['Real estate', 'building', 'Replies to every enquiry, asks budget and location, and lines up site visits for your agents.', ['“2 BHK near Gachibowli?”', 'Asks budget and move-in date', 'Books a site visit'], ['Real estate lead automation', '/real-estate-lead-automation']],
    ['Restaurants', 'cloche', 'Takes orders and table bookings, and keeps invoices and payments in order.', ['“Table for six at 8 pm?”', 'Checks the evening’s tables', 'Confirms and notes the birthday']],
    ['Travel', 'plane', 'Collects dates, budget and travellers, then sends your team a ready-to-quote brief.', ['“Goa for four in January?”', 'Collects dates and budget', 'Sends your team the brief']],
    ['Coaching institutes', 'cap', 'Answers course and fee questions from your own documents and books counselling calls.', ['“When does the next batch start?”', 'Answers from your brochure', 'Books a counselling call']],
  ],

  // Real builds by the founder. These are systems, not client results.
  builds: [
    { title: 'AI assistant for a clinic', tags: ['n8n', 'Airtable', 'Google Calendar', 'pgvector'],
      problem: 'Patients message to book, move or cancel. The front desk is busy with the people in front of it.',
      built: 'A set of connected agents that checks the calendar, books, reschedules and cancels, then answers questions from the clinic’s own knowledge base.',
      does: 'Sends reminders and follow-ups on its own schedule and raises a staff enquiry when a person is needed.' },
    { title: 'Lead generation engine', tags: ['n8n', 'Postgres', '11 workflows'],
      problem: 'Finding, checking and writing to leads by hand takes the hours meant for selling.',
      built: 'Eleven linked workflows that source, enrich, score and contact leads for any type of business.',
      does: 'Handles email replies, avoids duplicates and waits for a person’s approval before sensitive messages go out.' },
    { title: 'Multi-agent ordering assistant', tags: ['LangGraph', 'LangChain', 'MCP'],
      problem: 'One request can need three different apps: food, groceries and a table booking.',
      built: 'A lead agent that understands the request and passes it to the right specialist agent. A personal demo project.',
      does: 'Shows how one conversation can run several tools safely, the same pattern used for business agents.' },
  ],
  // Client stories appear here once you have them, with permission:
  // { name:'', role:'', company:'', quote:'', result:'' }
  clientStories: [],

  stack: ['n8n', 'LangGraph', 'LangChain', 'WhatsApp Cloud API', 'Airtable', 'Zoho', 'Google Calendar', 'Google Sheets', 'Razorpay', 'Supabase', 'Postgres', 'Meta Ads', 'IndiaMART', 'JustDial'],

  faq: [
    ['What does Agentic Brains AI do?', 'We build AI agents and automations that take over repeated work in your business: answering messages, booking, following up, finding leads, making content and processing invoices.'],
    ['What is included in the WhatsApp AI Assistant?', 'It replies to customers on WhatsApp, answers questions from information you have approved, books, moves and cancels appointments, sends reminders and follows up afterwards. When it is not sure, it hands the chat to your team.'],
    ['Can I see it working before I decide?', 'Yes. We set up a live demo using your own business details, so you can message it yourself first.'],
    ['What happens when the AI does not know the answer?', 'It says so and connects the customer to your team. It is told to use only the information you have approved.'],
    ['Which languages can it speak?', 'We build for English, Hindi, Telugu and Hinglish. Tell us if your customers use another language.'],
    ['Will it work with the tools I already use?', 'Usually, yes. We connect WhatsApp, Google Calendar, Sheets, Airtable, Zoho, Razorpay and most tools with an API.'],
    ['Do you work outside Hyderabad?', 'Yes. We are based in Hyderabad and take on projects across India, and remotely from the US, UK and Australia.'],
    ['How much does it cost?', 'It depends on how many jobs the agent does and which tools it connects to. Tell us what you want to automate and we reply with a short plan that includes the cost.'],
    ['What about my customers’ data?', 'We collect only what the job needs and design each system with India’s DPDP Act 2023 in mind.'],
  ],

  clocks: [['Hyderabad', 'Asia/Kolkata'], ['London', 'Europe/London'], ['New York', 'America/New_York'], ['Sydney', 'Australia/Sydney']],
};
