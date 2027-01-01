// scripts/pages.js: the words on the search pages. Run `npm run build:pages` after a change.
// Same rules as content.js: no invented clients, results or numbers, and no prices.
// A section is { h, p: [paragraphs], list: [items], steps: [[title, text]], table: { head, rows } }.
// `related` lists the slugs to link from the page text, with a reason to read each one.
export const UPDATED = '2027-01-02'; // change this when the words change: it goes into sitemap.xml

export const PAGES = [
  {
    slug: 'whatsapp-ai-assistant', related: [['ai-appointment-booking-for-clinics','How a clinic uses it, and what should always go to staff'],['whatsapp-booking-for-salons','How a salon uses it for bookings and repeat visits'],['n8n-automation-agency','The workflow tool we often build it with']],
    nav: 'WhatsApp AI Assistant', service: 'WhatsApp AI Assistant',
    title: 'WhatsApp AI Assistant for Indian Businesses | Agentic Brains AI',
    description: 'An AI assistant on WhatsApp that replies, books, reminds and follows up in English, Hindi, Telugu and Hinglish. Built in Hyderabad. Try a live demo first.',
    h1: 'WhatsApp AI Assistant for appointment-based businesses',
    answer: 'A WhatsApp AI Assistant, also called an AI receptionist, answers your customers on WhatsApp, checks your calendar, books the slot, sends reminders and follows up afterwards. Agentic Brains AI builds them in Hyderabad for clinics, salons, gyms, real estate teams and travel businesses. It hands over to your team when it is not sure.',
    sections: [
      { h: 'What does a WhatsApp AI Assistant do?', p: ['It covers the front-desk work that repeats all day, at any hour:'], list: [
        'Answers questions about your services, timings and rules, using only information you have approved.',
        'Checks the calendar before it offers a time, so customers only see slots that are free.',
        'Books, moves and cancels appointments inside the chat.',
        'Sends a reminder before the visit and a follow-up after it.',
        'Saves the customer’s name, need and preferences to your customer list.',
        'Brings in a person when a message is sensitive, unclear or outside what it knows.'] },
      { h: 'How is it different from a menu chatbot?', p: ['A menu chatbot makes the customer choose from fixed buttons. An AI assistant reads a normal message, such as “Saturday 11 free hai kya?”, and acts on it. If your customers only ever need two or three fixed options, a menu is simpler and is the better choice.'],
        table: { head: ['', 'Menu chatbot', 'AI assistant'], rows: [
          ['Customer writes', 'Picks a button', 'Types normally, in their own words'],
          ['Booking', 'Often sends a link or a form', 'Checks the calendar and books in the chat'],
          ['Unknown question', 'Repeats the menu', 'Says it does not know and calls your team'],
          ['Good fit', 'A few fixed options', 'Many ways of asking the same thing']] } },
      { h: 'Which tools does it connect to?', p: ['We build on the WhatsApp Cloud API and connect it to the tools you already use, such as Google Calendar, Google Sheets, Airtable, Zoho and Razorpay. Most other tools with an API can be connected too.'] },
      { h: 'How does setup work?', steps: [
        ['Pick one job', 'Usually replying and booking. We write down the rules with you.'],
        ['Try it yourself', 'We set up a demo with your own business details, and you message it like a customer would.'],
        ['Connect your tools', 'We link your calendar, sheet or CRM and your WhatsApp number.'],
        ['Go live, then add', 'Reminders, follow-up and other jobs come once the first one runs well.']] },
    ],
    faq: [
      ['Which languages can the AI assistant speak?', 'We build for English, Hindi, Telugu and Hinglish. Tell us if your customers use another language.'],
      ['Does it replace my front desk?', 'No. It takes the repeated messages and the after-hours ones. Your team steps in for the conversations that need a person.'],
      ['What should I prepare before starting?', 'Your services, timings and rules, and the twenty questions customers ask most. Decide which questions must always go to a person.'],
      ['How much does a WhatsApp AI Assistant cost?', 'It depends on how many jobs it does and which tools it connects to. Send us your details and we reply with a short plan that includes the cost.'],
    ],
  },
  {
    slug: 'ai-appointment-booking-for-clinics', related: [['whatsapp-ai-assistant','Everything the assistant does, and how it differs from a menu chatbot'],['n8n-automation-agency','How the workflows behind it are built and kept reliable']],
    nav: 'AI booking for clinics', service: 'AI appointment booking for clinics',
    title: 'AI Appointment Booking for Clinics in Hyderabad',
    description: 'WhatsApp appointment booking for dental and medical clinics. Patients book, move or cancel by message, and reminders go out on time. Built in Hyderabad.',
    h1: 'AI appointment booking on WhatsApp for clinics',
    answer: 'AI appointment booking lets a patient book, move or cancel a visit by sending a normal WhatsApp message. The agent checks the doctor’s calendar, offers free slots, confirms the booking and sends a reminder. Agentic Brains AI, based in Hyderabad, has built a working clinic system that does this and alerts staff when a person is needed.',
    sections: [
      { h: 'What problem does it solve for a clinic?', p: ['Patients message to book, move or cancel while the front desk is busy with the people in front of it. Messages sent at night or on a Sunday wait until morning. By then the patient may have booked somewhere else.'] },
      { h: 'What happens when a patient sends a message?', steps: [
        ['The patient asks', '“Is the dentist free this Saturday?”'],
        ['The agent checks', 'It looks at the doctor’s calendar and offers the slots that are free.'],
        ['It books', 'The patient picks a time, and the visit goes into the calendar.'],
        ['It follows up', 'A reminder goes out before the visit and a message after it.']] },
      { h: 'What have you already built for clinics?', p: ['We built an AI assistant for a clinic as a set of connected agents, using n8n, Airtable, Google Calendar and pgvector. It checks the calendar, books, reschedules and cancels, and answers questions from the clinic’s own knowledge base. It sends reminders and follow-ups on its own schedule, and raises a staff enquiry when a person is needed.', 'This is a working system we can show you, not a client result.'] },
      { h: 'What should always go to a person?', p: ['We suggest sending these straight to your staff, and we agree the list with you before anything goes live:'], list: [
        'Symptoms, diagnosis, medicines and anything that needs a clinician.', 'Emergencies.', 'Complaints and refunds.', 'Any question your approved information does not answer.'] },
      { h: 'How is patient information handled?', p: ['The agent collects only what a booking needs. We design each system with India’s Digital Personal Data Protection (DPDP) Act 2023 in mind. Your clinic decides what is stored and who can see it.'] },
    ],
    faq: [
      ['Can patients reschedule or cancel on WhatsApp?', 'Yes. They send a message, and the agent moves or cancels the booking and updates the calendar.'],
      ['Does it work for a dental clinic?', 'Yes. It suits any clinic that works by appointment, including dental, skin and physiotherapy clinics.'],
      ['Will it give medical advice?', 'It is set up to handle bookings and the clinic information you have approved. We recommend sending medical questions to your staff.'],
      ['Can I test it before my patients use it?', 'Yes. We set up a demo with your clinic’s own details, so you can message it yourself first.'],
    ],
  },
  {
    slug: 'whatsapp-booking-for-salons', related: [['whatsapp-ai-assistant', 'Everything the assistant does, and how it differs from a menu chatbot'], ['ai-appointment-booking-for-clinics', 'The same idea for dental, skin and medical clinics']],
    nav: 'WhatsApp booking for salons', service: 'WhatsApp booking for salons',
    title: 'WhatsApp Booking for Salons in India | Agentic Brains AI',
    description: 'An AI assistant that books salon appointments on WhatsApp, matches the stylist and the time, sends reminders and invites customers back. Built in Hyderabad.',
    h1: 'WhatsApp appointment booking for salons',
    answer: 'WhatsApp booking for salons lets a customer ask for a service in a normal message and get a confirmed time with the right stylist. An AI assistant checks the calendar, books the slot, sends a reminder and invites the customer back later. Agentic Brains AI builds it in Hyderabad for salons across India.',
    sections: [
      { h: 'Why do salons lose bookings on WhatsApp?', p: ['Messages come in while every stylist is with a customer, and in the evening after closing. “Haircut and colour today?” is a question with a short life. If nobody replies, the customer asks the next salon.'] },
      { h: 'What happens when a customer sends a message?', steps: [
        ['The customer asks', '“Haircut and colour today?”'],
        ['The assistant checks', 'It works out how long the services take and looks for a stylist who is free.'],
        ['It books', 'The customer picks a time, and the stylist and slot are confirmed in the chat.'],
        ['It follows up', 'A reminder goes out before the visit, and a nudge when it is time to return.']] },
      { h: 'What does the assistant need to know about your salon?', p: ['We collect this with you before the demo:'], list: [
        'Your services, and how long each one takes.', 'Which stylist does which service, and their working days.', 'Your opening hours, holidays and rules for late arrivals and cancellations.', 'How many weeks after each service a customer usually comes back.', 'Which questions should always go to a person, such as skin reactions, complaints and bridal packages.'] },
      { h: 'Is a booking app or an assistant better for a salon?', p: ['If your customers already book happily through an app or a link, keep it. An assistant helps when most of them prefer to write on WhatsApp, ask questions first, or change their mind about the time.'],
        table: { head: ['', 'Booking app or link', 'WhatsApp assistant'], rows: [
          ['Customer does', 'Opens a page and picks from a list', 'Sends a normal message'],
          ['Questions before booking', 'Calls or messages you separately', 'Answered in the same chat'],
          ['Changing the time', 'Finds the booking and edits it', 'Writes “Can I come at 5?”'],
          ['Good fit', 'Customers who like to self-serve', 'Customers who already message you']] } },
    ],
    faq: [
      ['Can customers ask for a particular stylist?', 'Yes. The assistant checks that stylist’s calendar and offers the times that are free, or suggests someone else if the customer is happy with that.'],
      ['Can it remind customers to come back?', 'Yes. You decide how long after each service the message goes out. Customers should agree to these messages first, and can ask to stop at any time.'],
      ['Does it work in Telugu and Hindi?', 'Yes. We build for English, Hindi, Telugu and Hinglish.'],
      ['Can I keep my current WhatsApp number?', 'Often, yes. It depends on how the number is registered today, so we check that with you before the setup.'],
    ],
  },
  {
    slug: 'real-estate-lead-automation', related: [['whatsapp-ai-assistant','How the assistant replies and books on WhatsApp'],['n8n-automation-agency','The lead generation engine we built, and how it avoids duplicates']],
    nav: 'Real estate lead automation', service: 'Real estate lead automation',
    title: 'Real Estate Lead Automation on WhatsApp | Agentic Brains AI',
    description: 'AI agents that reply to property enquiries, ask budget and location, rank buyers and book site visits. For real estate teams in Hyderabad and across India.',
    h1: 'Real estate lead automation, from enquiry to site visit',
    answer: 'Real estate lead automation uses an AI agent to reply to every property enquiry, ask for budget, location and move-in date, rank the buyer and book a site visit. Agentic Brains AI builds it for property teams in Hyderabad and across India, so your agents spend their time with buyers who are ready to talk.',
    sections: [
      { h: 'Why do property leads go cold?', p: ['Enquiries arrive from ads, listing sites, forms and calls, and end up in different phones and sheets. Nobody is sure who replied or what comes next. Buyers often contact several agents at once, so a slow reply can lose them.'] },
      { h: 'What does the agent do with each lead?', steps: [
        ['Captures it', 'Leads from Meta ads, forms and listings land in one place.'],
        ['Asks the right questions', '“2 BHK near Gachibowli?” leads to budget, location and move-in date.'],
        ['Ranks it', 'Buyers who fit and are ready soon go to the top.'],
        ['Books the visit', 'It sets the site visit and tells your agent.']] },
      { h: 'Which lead sources and tools can it use?', p: ['We work with Meta lead ads, website forms, WhatsApp and listing sources, and with CRMs and sheets such as Zoho, Airtable and Google Sheets. What each source allows is different, so we check yours before we plan the build.'] },
      { h: 'Can you help with the ads as well?', p: ['Yes, as an add-on for real estate teams. We automate posting your listings to Facebook and Instagram, and sync lead ads to your CRM so follow-up starts straight away.'] },
    ],
    faq: [
      ['Will buyers know they are talking to an AI?', 'We recommend telling them, and we can write the first message to say so. A person from your team can take over at any point.'],
      ['Can it stop two agents contacting the same buyer?', 'Yes. Each lead gets one owner, a next step and a date, and duplicates are checked.'],
      ['Does it work in Telugu and Hindi?', 'Yes. We build for English, Hindi, Telugu and Hinglish.'],
      ['Does it replace my sales agents?', 'No. It does the first reply, the questions and the follow-up. Your agents do the visits and close the sale.'],
    ],
  },
  {
    slug: 'n8n-automation-agency', related: [['whatsapp-ai-assistant','A WhatsApp assistant that replies, books and follows up'],['real-estate-lead-automation','Lead capture, ranking and site visits for property teams']],
    nav: 'n8n automation', service: 'n8n workflow automation',
    title: 'n8n Automation Agency in India | Agentic Brains AI',
    description: 'n8n workflows and AI agents for lead generation, booking, support, invoices and reporting. Based in Hyderabad, working across India and remotely overseas.',
    h1: 'n8n automation agency in Hyderabad, India',
    answer: 'Agentic Brains AI is an n8n automation agency in Hyderabad, India. We design and build n8n workflows and AI agents for lead generation, appointment booking, customer support, invoice processing and reporting. We take on projects across India, and remotely from the US, UK and Australia.',
    sections: [
      { h: 'What can you automate with n8n?', p: ['n8n is a workflow tool that links your apps and AI models, so a job can run from start to finish without copying and pasting. Good first jobs:'], list: [
        'Lead capture, enrichment, scoring and routing into your CRM.', 'WhatsApp replies, booking, reminders and follow-up.', 'Reading invoices, checking the figures and updating your sheet or accounts.', 'Customer support answered from your own documents.', 'Regular ad and sales reports sent to your team.'] },
      { h: 'What n8n systems have you built?', p: ['An eleven-workflow lead generation engine, using n8n and Postgres, that sources, enriches, scores and contacts leads. It handles email replies, avoids duplicates and waits for a person’s approval before sensitive messages go out.', 'A clinic assistant, using n8n, Airtable, Google Calendar and pgvector, that books, reschedules, cancels and sends reminders. Both are working systems we built, not client results.'] },
      { h: 'What makes an n8n workflow reliable?', p: ['A demo is easy. A workflow your business depends on needs more, and this is what we plan for:'], list: [
        'Running twice must not send twice: repeated events are caught.', 'Errors are caught and reported, not lost.', 'A person approves sensitive messages.', 'The AI uses approved information and says so when it does not know.', 'Keys stay in n8n credentials, never inside the workflow.'] },
      { h: 'When is n8n the wrong choice?', p: ['If a built-in feature of your CRM, a simple form or a fixed reminder already does the job, use that. It costs less and has less to go wrong. n8n earns its place when several apps are involved, or when the steps change with each case.'] },
    ],
    faq: [
      ['Which tools do you connect with n8n?', 'WhatsApp Cloud API, Airtable, Zoho, Google Calendar, Google Sheets, Razorpay, Supabase, Postgres and Meta Ads, along with most tools that have an API.'],
      ['Do you work with clients outside India?', 'Yes. n8n work is done remotely, so we take on projects from the US, UK and Australia as well as across India.'],
      ['Do you only use n8n?', 'No. We also build agents in Python with LangGraph and LangChain when a job needs more control than a workflow tool gives.'],
      ['How do we start?', 'Tell us the one job that costs you the most time. We reply with a short plan: what to automate first, what it needs and what it costs.'],
    ],
  },
  {
    slug: 'about', nav: 'About and facts', type: 'AboutPage',
    title: 'About Agentic Brains AI | AI Automation Agency, Hyderabad',
    description: 'The facts about Agentic Brains AI: what we build, who we work with, where we are based, the languages and tools we support, and how to reach us.',
    h1: 'About Agentic Brains AI',
    answer: 'Agentic Brains AI is an AI automation agency in Hyderabad, India. It builds AI agents that answer customers, book appointments, follow up with leads, create content and process invoices. Its main product is a WhatsApp AI Assistant for clinics, salons, gyms, real estate and travel businesses.',
    sections: [
      { h: 'Key facts', table: { head: ['Fact', 'Detail'], rows: [
        ['Name', 'Agentic Brains AI'], ['What it is', 'AI automation agency'], ['Based in', 'Hyderabad, Telangana, India'], ['Address', '9-4-51/35/20, IAS Colony, Hakimpet, Hyderabad, Telangana 500008'],
        ['Works with', 'Businesses across India, and remote projects from the US, UK and Australia'],
        ['Main product', 'WhatsApp AI Assistant: replies, booking, reminders and follow-up'],
        ['Other agents', 'Lead generation, sales, content, marketing and knowledge agents'],
        ['In development', 'QR restaurant ordering'],
        ['Languages', 'English, Hindi, Telugu and Hinglish'],
        ['Builds with', 'n8n, LangGraph, LangChain, WhatsApp Cloud API, Supabase and Postgres'],
        ['Phone', '+91 82972 73130'], ['Email', 'agenticbrainsai@gmail.com']] } },
      { h: 'What do you hold to?', list: [
        'It never guesses. Agents use only information you have approved, and say so when the answer is not there.',
        'A person can step in. Anything sensitive or unclear goes to your team.',
        'Only the data it needs. We design each system with India’s DPDP Act 2023 in mind.',
        'Plain claims. We show working systems and call them that. Client stories will join them as projects finish.'] },
      { h: 'Who is it a good fit for?', p: ['Businesses that lose customers to slow replies or lose hours to repeated work. If a simple form or a fixed reminder would do the job, we will tell you to use that.'] },
    ],
    faq: [],
  },
];
