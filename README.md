# FinFlow - AI-Powered Life Manager 🌊✨

![FinFlow Logo](./finflow_app_logo.png)

**FinFlow** is an intelligent personal finance, task management, and life planning application powered by AI. It understands natural language commands and helps you manage your expenses, tasks, diary entries, budgets, and plans effortlessly.

## 🎯 Key Features

### 🤖 AI-Powered Voice & Text Commands
- **Natural Language Understanding**: Just speak or type naturally - no need to follow strict patterns
- **Context-Aware Parsing**: Intelligently understands what you mean based on context
- **Multi-Entity Extraction**: Automatically extracts amounts, categories, dates, priorities, and moods
- **Fuzzy Matching**: Recognizes categories even with typos or variations

### 💰 Financial Management
- Track expenses and income with automatic category detection
- Set and monitor budgets with smart alerts
- Multi-account support (Cash, Bank, Credit Card, etc.)
- Offline-first with IndexedDB storage

### ✅ Task Management
- Create tasks with natural language (e.g., "I need to finish the report by tomorrow")
- Automatic priority and deadline detection
- Categorize tasks (work, personal, health, etc.)
- Track task status and completion

### 📔 Personal Diary
- Record your thoughts and feelings
- Automatic mood detection from your writing
- Date-based organization
- Tag and search entries

### 🎯 Life Planning
- Plan trips, events, projects, and goals
- Budget tracking for plans
- Checklist and itinerary management
- Holiday/leave tracking

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Android Studio (for Android builds)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd expense-tracker-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run in development mode**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

5. **Build Android APK**
   ```bash
   # Build the web app
   npm run build
   
   # Sync with Capacitor
   npx cap sync android
   
   # Open in Android Studio
   npx cap open android
   
   # Build APK in Android Studio: Build > Build Bundle(s) / APK(s) > Build APK(s)
   ```

## 💬 Using AI Commands

### Voice Commands
1. Click the "More" tab in the bottom navigation
2. Select "Voice Command"
3. Click "Start Listening" and speak naturally

### Text Commands
1. Click the "More" tab
2. Select "Voice Command"
3. Switch to "Text" mode
4. Type your command naturally

### Example Commands

#### 📋 Tasks
- "I need to finish the report by tomorrow"
- "Remind me to call mom"
- "Complete the project with high priority"
- "Task is to buy groceries today"

#### 💰 Expenses
- "Spent 500 on lunch"
- "Paid 2000 for groceries"
- "Bought a shirt for 1500 rupees"
- "Taxi cost 300"

#### 💵 Income
- "Got 50000 salary today"
- "Received 5000 from freelance project"
- "Earned 2000 from investment"

#### 📔 Diary
- "Feeling great today, had an amazing meeting"
- "Today was difficult but I managed"
- "I feel happy about the new project"

#### 📊 Budget
- "Set 10000 budget for food"
- "Limit 5000 for entertainment this month"
- "Budget 3000 for transport"

#### 🎯 Plans
- "Planning a trip to Goa next month"
- "Start gym from Monday"
- "Project deadline in 2 weeks"

## 🧠 How the AI Works

### Natural Language Processing
The app uses an intelligent NLP parser that:

1. **Detects Command Type**: Analyzes keywords and context to determine if you're adding a task, expense, income, diary entry, budget, or plan

2. **Extracts Entities**:
   - **Amounts**: Recognizes numbers with various currency formats (₹500, 500 rupees, $100, etc.)
   - **Categories**: Fuzzy matches to predefined categories (food, transport, entertainment, etc.)
   - **Dates**: Understands natural language dates (today, tomorrow, next week, Monday, in 3 days, etc.)
   - **Priority**: Detects urgency keywords (urgent, important, low priority, etc.)
   - **Mood**: Identifies emotional keywords (great, happy, sad, terrible, etc.)

3. **Context-Aware**: Uses negative keywords to avoid misclassification (e.g., won't confuse "I feel great about spending" with a diary entry)

4. **Confidence Scoring**: Assigns confidence scores to ensure accurate command execution

### Supported Patterns

The AI understands various ways to express the same command:

**Expenses:**
- "Spent 500 on lunch"
- "Paid 500 for lunch"
- "Bought lunch for 500"
- "Lunch cost 500 rupees"

**Tasks:**
- "I need to finish the report"
- "Task is to finish the report"
- "Must complete the report"
- "Remind me to finish the report"

## 🎨 Branding

### App Name: FinFlow
The name "FinFlow" represents:
- **Fin**: Finance and financial management
- **Flow**: The smooth flow of money, tasks, and life planning

### Logo
The logo features:
- Circular gradient from purple (#8b5cf6) to teal (#14b8a6)
- Abstract flowing lines representing money flow and life management
- Modern, clean, and professional design

### Color Scheme
- **Primary**: Purple (#8b5cf6) - Represents creativity and wisdom
- **Secondary**: Teal (#14b8a6) - Represents growth and prosperity
- **Accent**: Various vibrant colors for categories

## 📱 Technology Stack

- **Frontend**: React 19 + TypeScript
- **UI Framework**: Custom CSS with modern design patterns
- **Database**: Dexie.js (IndexedDB wrapper) for offline storage
- **Mobile**: Capacitor for native Android/iOS builds
- **Charts**: Chart.js & Recharts for analytics
- **Icons**: Lucide React
- **Build Tool**: Vite

## 🏗️ Project Structure

```
expense-tracker-app/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── VoiceCommand.tsx   # AI voice/text command interface
│   │   ├── TransactionModal.tsx
│   │   ├── Analytics.tsx
│   │   └── ...
│   ├── pages/             # Main app pages
│   │   ├── Home.tsx
│   │   ├── Tasks.tsx
│   │   ├── Plans.tsx
│   │   ├── Diary.tsx
│   │   └── ...
│   ├── context/           # React context for state management
│   ├── db/                # Database schema and initialization
│   ├── utils/             # Utility functions
│   │   └── nlpParser.ts   # AI NLP parser
│   └── ...
├── android/               # Android native project
├── public/                # Static assets
└── ...
```

## 🔒 Privacy & Data

- **100% Offline**: All data is stored locally on your device using IndexedDB
- **No Cloud Sync**: Your data never leaves your device
- **No Analytics**: No tracking or analytics
- **Open Source**: Fully transparent codebase

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Building for Android

1. Ensure Android Studio is installed
2. Build the web app: `npm run build`
3. Sync with Capacitor: `npx cap sync android`
4. Open in Android Studio: `npx cap open android`
5. Build APK: Build > Build Bundle(s) / APK(s) > Build APK(s)

## 📝 Changelog

### Version 2.0.0 - AI-Powered Update

#### 🎉 New Features
- **AI-Powered Command Processing**: Natural language understanding for voice and text commands
- **Context-Aware Parsing**: Intelligent detection of command intent
- **Enhanced Entity Extraction**: Automatic detection of amounts, categories, dates, priorities, and moods
- **Plan Management**: New feature to create and manage life plans
- **Rebranding**: New name "FinFlow" with modern logo

#### 🔧 Improvements
- Better category matching with fuzzy logic
- Improved date parsing (natural language dates)
- Enhanced success messages with detected entities
- Updated UI with AI indicators

#### 🐛 Bug Fixes
- Fixed Gradle build issues with Capacitor
- Resolved missing cordova.variables.gradle file
- Fixed TypeScript compilation errors

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Icons by [Lucide](https://lucide.dev/)
- Fonts by [Google Fonts](https://fonts.google.com/)
- Built with [React](https://react.dev/), [Vite](https://vitejs.dev/), and [Capacitor](https://capacitorjs.com/)

---

**Made with ❤️ for better financial and life management**
