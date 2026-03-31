# AutoClient Dashboard - Full Stack Setup

A premium SaaS dashboard for managing client leads with a modern UI, built with Next.js (frontend) and Express + MongoDB (backend).

## 📁 Project Structure

```
dashboard/
├── src/
│   ├── app/
│   │   └── page.tsx          # Main dashboard component
│   ├── components/
│   │   └── ui/               # shadcn/ui components
│   └── lib/
│       ├── api.ts            # API calls helper
│       └── utils.ts          # Utility functions
├── server/
│   ├── server.js             # Express backend server
│   └── package.json          # Backend dependencies
├── package.json              # Frontend dependencies
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- MongoDB running locally (`mongod` on port 27017) or update the connection string in `server/server.js`

### 1. Backend Setup (Terminal 1)

```bash
cd server
npm start
# Server runs on http://localhost:5000
```

### 2. Frontend Setup (Terminal 2)

```bash
npm run dev
# Frontend runs on http://localhost:3000
```

## 📊 Features

✅ **Sidebar Navigation** - Dashboard, Leads, Analytics, Settings  
✅ **Metrics Cards** - Total Leads, Bookings, Conversion Rate  
✅ **Pipeline Kanban** - Track leads through New → Qualified → Booked → Done  
✅ **Leads Table** - View, create, update, and delete leads  
✅ **Add Lead Form** - Create new leads with name, service, and budget  
✅ **Status Updates** - Change lead status via dropdown  
✅ **Real-time Sync** - Frontend fetches data from backend API  
✅ **Dark Theme** - Premium dark gradient layout  

## 🔌 API Endpoints

### GET /leads
Fetch all leads
```json
Response: [
  {
    "_id": "...",
    "name": "Juan Dela Cruz",
    "service": "Portrait",
    "budget": 3000,
    "status": "New",
    "createdAt": "2024-..."
  }
]
```

### POST /leads
Create a new lead
```json
Body: {
  "name": "Maria Santos",
  "service": "Logo",
  "budget": 5000,
  "status": "New"
}
```

### PUT /leads/:id
Update lead status
```json
Body: {
  "status": "Booked"
}
```

### DELETE /leads/:id
Delete a lead

## 🧪 Test Your System

### Using Postman or curl

```bash
# Create a lead
curl -X POST http://localhost:5000/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Dela Cruz",
    "service": "Portrait",
    "budget": 3000,
    "status": "New"
  }'

# Get all leads
curl http://localhost:5000/leads

# Update status
curl -X PUT http://localhost:5000/leads/{id} \
  -H "Content-Type: application/json" \
  -d '{"status": "Booked"}'
```

## 📦 Dependencies

### Frontend
- `next` - React framework
- `react` - UI library
- `framer-motion` - Animations
- `lucide-react` - Icons
- `axios` - HTTP client
- `tailwindcss` - Styling

### Backend
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `cors` - Cross-origin handling

## 🎨 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express, MongoDB |
| Database | MongoDB (local) |
| UI Components | Custom + shadcn/ui |

## 💡 Next Steps

- Deploy backend to Railway, Render, or Heroku
- Deploy frontend to Vercel
- Add authentication and user roles
- Implement pagination for leads table
- Add chart visualizations for analytics
- Set up lead automation workflows

## 📝 Notes

- MongoDB connection: `mongodb://127.0.0.1:27017/autoclient`
- Frontend API base URL: `http://localhost:5000`
- Make sure MongoDB is running before starting the backend
- The dashboard auto-syncs metrics based on actual lead data

---

**v1.0 - SaaS Demo** 🚀
