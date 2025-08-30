# KIFECH - Spin, Save, Win 🎯

A gamified savings app that helps users save money through interactive spinning wheels and micro-savings features. Built for Attijari Bank internship project.

## 🚀 Features

- **Spin Wheel Game**: Gamified savings experience with points and achievements
- **Smart Savings**: Automatic round-up savings and manual transfers
- **Progress Tracking**: Achievements, streaks, and savings goals
- **Transaction History**: Complete transaction tracking with auto-save features
- **Multi-language Support**: English, French, and Tunisian Arabic
- **Real-time Database**: Powered by Supabase with Row Level Security
- **Mobile Ready**: Capacitor integration for Android/iOS builds

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI Framework**: Tailwind CSS, shadcn/ui components
- **Database**: Supabase (PostgreSQL with Row Level Security)
- **Authentication**: Supabase Auth
- **State Management**: React Query (TanStack Query)
- **Animation**: Framer Motion
- **Mobile**: Capacitor for Android/iOS builds

## 📦 Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd spin-save-win-main

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Start development server
npm run dev
```

## 🔧 Environment Setup

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=https://ybptijuvailsfwoeqbqt.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## 🗄️ Database Setup

The application uses Supabase as its backend. The database schema includes:

- **profiles**: User profile information
- **achievements**: User achievements and statistics
- **credit_cards**: User credit card information
- **savings_goals**: User savings goals and targets
- **transfers**: Transaction history
- **daily_suggestions**: Daily saving suggestions

### Row Level Security (RLS)

All tables implement RLS policies to ensure users can only access their own data.

## 🔍 Troubleshooting

### Common Issues

#### 1. Database Connection Issues

**Problem**: "Database connection failed" or authentication errors

**Solutions**:
1. Check your internet connection
2. Verify Supabase URL and API key in `.env` file
3. Use the Database Health Check in Settings to diagnose issues
4. Check browser console for detailed error messages

#### 2. Authentication Problems

**Problem**: Unable to login or signup

**Solutions**:
1. Clear browser localStorage and cookies
2. Check Supabase Auth configuration
3. Verify RLS policies are properly set up

#### 3. Missing User Data

**Problem**: Profile or achievements not loading

**Solutions**:
1. The app automatically creates default profiles and achievements
2. Check browser console for permission errors
3. Use Database Health Check to verify table access

#### 4. Transaction History Empty

**Problem**: No transactions showing in Smart Save screen

**Solutions**:
1. Create some transfers using the Quick Transfer feature
2. Check if you're logged in with the correct user
3. Verify transfers table has proper RLS policies

### Using Database Health Check

1. Navigate to Settings → Database Health Check
2. Click "Run Health Check"
3. Review the results for:
   - Database connectivity
   - User authentication
   - Table access permissions
   - Edge function availability

### Development Tools

```bash
# Check for linting issues
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview

# Build for development
npm run build:dev
```

## 📱 Mobile Development

```bash
# Build for Android
npm run build
npx cap add android
npx cap run android

# Build for iOS
npm run build
npx cap add ios
npx cap run ios
```

## 🎯 Key Components

- **SpinWheelScreen**: Main game interface
- **DashboardScreen**: User overview and quick actions
- **SavingsScreen**: Savings goals management
- **TransactionHistoryScreen**: Complete transaction history with auto-save
- **DatabaseHealthCheck**: Diagnostic tool for troubleshooting

## 🔒 Security Features

- Row Level Security (RLS) on all database tables
- JWT-based authentication
- Secure environment variable handling
- Input validation and sanitization

## 🌍 Internationalization

The app supports multiple languages:
- English (en)
- French (fr)
- Tunisian Arabic (tn)

## 📊 Project Structure

```
src/
├── components/          # React components
├── pages/              # Main page components
├── integrations/       # Supabase integration
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
├── services/           # Business logic services
└── contexts/           # React contexts

supabase/
├── functions/          # Edge functions
├── migrations/         # Database migrations
└── config.toml        # Supabase configuration
```

## 🚀 Deployment

1. Build the project: `npm run build`
2. Deploy to your preferred hosting platform
3. Set up environment variables in production
4. Configure Supabase for production use

## 📝 License

This project is part of an internship program at Attijari Bank.

## 🆘 Getting Help

If you encounter issues:

1. Check this troubleshooting guide
2. Use the built-in Database Health Check
3. Review browser console for error messages
4. Check Supabase dashboard for database issues

**Project URL**: https://lovable.dev/projects/dff43846-f4d5-4c88-ad67-a22a4f2fa66d
