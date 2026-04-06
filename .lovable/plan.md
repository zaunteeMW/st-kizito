## Plan

### 1. Expand Tutorial Videos (~30 per subject)
- Add more YouTube video entries for all 11 subjects (Mathematics, Biology, Chemistry, Physics, English, Agriculture, Geography, Computer Studies, Business Studies, Chichewa, Bible Knowledge)
- Target ~30 videos per subject across Forms 1-4

### 2. Online Class Feature
Since this needs persistent data (class schedules, chat messages), we'll need **Lovable Cloud** for:

**a) Live Video Calls**
- Embed Jitsi Meet (free, no API key needed) for instant video rooms
- Teachers can create a room, students join via link
- Each room tied to a subject

**b) Scheduled Class Links**
- Teachers create scheduled classes with title, subject, date/time, and meeting link (Zoom/Google Meet/Jitsi)
- Students see upcoming classes in a calendar/list view
- Database table: `scheduled_classes`

**c) Chat-Based Classrooms**
- Subject-based chat rooms where teachers and students interact
- Real-time messaging per subject
- Database table: `classroom_messages`

### Tech Stack
- **Jitsi Meet** for free embedded video calls
- **Lovable Cloud** (Supabase) for storing schedules, messages, and user auth
- New page: `/online-class` with tabs for Live Rooms, Schedule, and Chat
