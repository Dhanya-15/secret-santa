<<<<<<< HEAD
# Christmas Secret Santa (React + Supabase + Cloudflare Pages — all free tiers)

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your Supabase URL + **anon** key.
3. `npm run dev`

## Supabase setup (free plan — no card needed)
- Authentication → URL Configuration: add `http://localhost:5173/reset-password` and your Cloudflare Pages URL + `/reset-password` to Redirect URLs (needed for "Forgot password").
- Authentication → Providers → Email: keep enabled. Turn "Confirm email" off while testing if you like.
- Free-plan built-in email is rate-limited (a few emails/hour) — fine for testing.

## Deploy (Cloudflare Pages Free)
Build command `npm run build`, output directory `dist`. Add the two `VITE_` variables. `public/_redirects` makes React Router work on refresh.

## Artwork
Landing backgrounds: `public/bg-desktop.jpg` (wide screens) and `public/bg-mobile.jpg` (phones, ≤860px). Swap the files to change them.
=======
# 🎄 Secret Santa – Christmas Gift Exchange Platform

**Make Christmas a Little More Magical!**

Secret Santa is a festive, interactive web application designed to make organizing Christmas gift exchanges easier, more exciting and memorable.

The platform allows users to create their own Secret Santa rooms, invite friends and family through unique invitation links, participate in random gift assignments and discover the joy of giving surprises.

With private assignments, anonymous messaging, personalized wishlists and customizable gift budgets, Secret Santa brings the magic of Christmas gift exchanges into one place.

---

## ✨ Features

### 🎅 1. User Registration & Authentication
- Create an account and securely log in.
- Register using your name, email address, password and delivery address.
- Manage personal profile information.
- Access your Secret Santa rooms.

### 🎄 2. Create Secret Santa Rooms
- Create multiple Secret Santa rooms.
- Give each room a unique name.
- Generate a unique invitation link for every room.
- Share invitation links with friends and family.
- Regenerate invitation links when necessary.
- Invalidate previously generated invitation links.

### 👥 3. Room Management
- Support multiple participants in a room.
- Assign room administrators and participants.
- Display a live participant list.
- Allow administrators to manage room settings.
- Track participant registration status.

### 🎁 4. Random Secret Santa Assignment
- Automatically generate random gift assignments.
- Ensure participants cannot be assigned to themselves.
- Keep assignments private.
- Allow only the room administrator to initiate the assignment process.
- Start the assignment process only after the required participants have joined.
- Prevent participants from joining after assignments have started.
- Ensure assignments cannot be generated repeatedly.

### 🔒 5. Private Assignments
- Each participant can view only their assigned recipient.
- Participants cannot see other people's assignments.
- Administrators cannot access private assignments of other participants.
- Maintain confidentiality throughout the gift exchange.

### 💬 6. Anonymous Messaging
- Allow participants to communicate with their assigned recipients anonymously.
- Ask questions without revealing their identity.
- Keep the gift-giving experience mysterious and exciting.

### 💰 7. Gift Budget Management
- Allow room administrators to configure a minimum and maximum gift budget.
- Display the budget range to participants.
- Help everyone maintain a fair and consistent spending limit.

### ❤️ 8. Personal Wishlists
- Allow participants to create personalized wishlists.
- Add multiple gift ideas.
- Edit wishlists until the assignment process begins.
- Let assigned Secret Santas view their recipient's wishlist.

### 📱 9. Responsive Design
- Fully responsive desktop and mobile interfaces.
- Mobile-friendly room management.
- Accessible navigation and interactive components.
- Consistent experience across different screen sizes.

### 🎄 10. Christmas-Themed Experience
- Festive Christmas-inspired interface.
- Evergreen green, red, cream and golden color palette.
- Beautiful Christmas illustrations and 3D visual elements.
- Smooth animations and interactive effects.
- Festive dashboard and landing page.

---

## 🛠️ Technology Stack

The proposed zero-cost technology stack:

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Application logic and interactions |
| Supabase | Backend and database |
| Supabase Auth | User authentication |
| PostgreSQL | Database management |
| Supabase Realtime | Live participant updates and messaging |
| Supabase Edge Functions | Secure server-side operations |
| Row Level Security (RLS) | Database access control |
| Cloudflare Pages | Website hosting |

*The stack can be updated to match the actual implementation.*

---

## 🔄 How It Works

1. **Create a Room:** A user creates a Secret Santa room and becomes its administrator.
2. **Invite Friends:** The administrator shares a unique invitation link with participants.
3. **Join the Celebration:** Participants register, provide their details and add their wishlists.
4. **Set the Budget:** The administrator configures the gift budget.
5. **Start the Exchange:** Once everyone has joined, the administrator starts the random assignment.
6. **Discover Your Match:** Each participant privately discovers their assigned recipient.
7. **Spread the Joy:** Participants can communicate anonymously and prepare their gifts.

---

## 🔐 Security & Privacy

Privacy is an essential part of the Secret Santa experience.

- Secure user authentication.
- Protected participant information.
- Private gift assignments.
- Role-based access control.
- Database-level access restrictions using Row Level Security.
- Secure server-side assignment generation.
- Invitation link validation.
- Protection against unauthorized assignment access.

Sensitive operations must be performed securely on the backend rather than relying on frontend restrictions.

**Important:** Supabase service-role keys must never be exposed in frontend code.

---

## 💸 Hosting & Cost

The project is designed to operate using free-tier services without requiring paid backend subscriptions or automatic payments.

Proposed services:

- Supabase Free Plan – Authentication, database and backend functionality.
- Cloudflare Pages – Free website hosting.

The application should remain within the available free-tier usage limits. Actual costs depend on service usage and provider pricing.

No paid subscription or autopay setup is intended.

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser.
- A code editor such as Visual Studio Code.
- A Supabase account.
- A Cloudflare account for deployment.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/secret-santa.git
```

**2. Navigate to the project directory**

```bash
cd secret-santa
```

**3. Configure environment variables**

Create a `.env` file and add your Supabase project credentials.

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

Never add your Supabase service-role key to frontend environment variables.

**4. Configure the Supabase backend**

- Create the required PostgreSQL tables.
- Configure authentication.
- Set up Row Level Security policies.
- Configure Realtime functionality.
- Implement secure server-side assignment logic.

**5. Run the application**

For a simple static HTML/CSS/JavaScript implementation, you can use the VS Code Live Server extension or another local development server.

**6. Deploy**

Deploy the frontend using Cloudflare Pages and configure the required environment variables.

---

## 📂 Project Structure

Example project organization:

```text
secret-santa/
│
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── create-room.html
├── room.html
├── wishlist.html
├── assignment.html
│
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── animations.css
│
├── js/
│   ├── supabase.js
│   ├── auth.js
│   ├── dashboard.js
│   ├── room.js
│   ├── assignment.js
│   └── wishlist.js
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── animations/
│
├── supabase/
│   ├── migrations/
│   └── functions/
│
├── .env.example
├── .gitignore
└── README.md
```

*This is a suggested structure; adapt it to the actual application.*

---

## 🎯 Project Goals

- Simplify organizing Secret Santa gift exchanges.
- Make random gift assignments fair and private.
- Create an enjoyable experience for participants.
- Encourage anonymous communication and thoughtful gifting.
- Provide flexible room management for different groups.
- Deliver a beautiful, responsive Christmas-themed experience.
- Build and operate the platform without requiring paid backend services.

---

## 🌟 Future Enhancements

- Christmas countdown timer.
- Animated gift-opening experience.
- Gift delivery status tracking.
- Room activity notifications.
- More customization options for gift exchange rooms.
- Enhanced participant management.

---

## ❤️ Made for the Joy of Giving

Secret Santa is built around one simple idea:

**The best part of Christmas isn't just receiving gifts. It's making someone else smile.**

🎅 Create a room. Invite your loved ones. Discover the magic of giving!

---

**Project:** Secret Santa – Christmas Gift Exchange Platform  
**Category:** Web Application  
**Theme:** Christmas / Gift Exchange  
**License:** To be determined
>>>>>>> ffe1cfbf3b166062843945b6aca5b35432ec253d
