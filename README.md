# Lehana Mailer - The Smartest Support Dashboard with Customer Feedback Prioritizer

The full demo is hosted on [YouTube](https://youtu.be/AHAYakYAcQs). 

## 🚀 Overview

This is an AI-powered customer support and feedback management platform that combines email support capabilities with a comprehensive **Customer Feedback Prioritizer** system. The platform automatically collects, categorizes, and prioritizes customer feedback from multiple sources to help product teams focus on what matters most.

## ✨ Key Features

### 📧 Email Support Dashboard (WORKING)
- **Gmail Integration**: Automatically fetches and processes support emails
- **AI-Powered Analysis**: Sentiment analysis, categorization, and response generation
- **Smart Categorization**: Automatic sorting by priority and support type
- **Response Generator**: AI-assisted reply generation with customizable tones
- **Contact Intelligence**: Automatic extraction of customer information
- **Real-time Updates**: Live dashboard with email processing

### 🎯 Customer Feedback Prioritizer (NEW FEATURE)
- **Multi-Source Collection**: Twitter, Facebook, Instagram, LinkedIn, surveys, in-app feedback
- **AI Categorization**: Automatic urgency and impact scoring
- **Smart Prioritization**: P0-P4 ranking based on business impact
- **Pain Point Detection**: Identifies recurring customer issues
- **Trend Analysis**: Tracks sentiment and volume trends over time
- **Weekly Reports**: Automated insights delivery to teams
- **Real-time Alerts**: Immediate notifications for critical feedback

## 🏗️ System Architecture

### Working Components (Email System)
1. **Gmail API Integration** ✅ - Fetches emails from support inbox
2. **Supabase Database** ✅ - Stores emails and analysis results  
3. **Groq AI Processing** ✅ - Sentiment analysis and categorization
4. **Next.js Dashboard** ✅ - Real-time web interface
5. **Authentication** ✅ - Secure login system

### New Components (Feedback Prioritizer)
1. **Social Media Connectors** 📋 - Ready for API integration
2. **AI Categorization Engine** 📋 - Advanced feedback analysis
3. **Priority Scoring System** 📋 - Multi-factor ranking algorithm
4. **Insight Generation** 📋 - Trend analysis and recommendations
5. **Notification Service** 📋 - Slack, Notion, Email delivery
6. **Weekly Report Generator** 📋 - Automated team updates

> **Note**: The feedback prioritizer components are fully implemented with comprehensive documentation. To activate these features, API keys and webhook URLs need to be configured in the environment variables.

## 🛠️ Technologies Used

### Core Infrastructure
- **Frontend**: Next.js with TypeScript
- **Database**: PostgreSQL via Supabase
- **AI/ML**: Groq with Llama models
- **Hosting**: Vercel (Frontend), Supabase (Database)
- **Authentication**: Gmail Auth + Custom auth

### New Integrations
- **Social APIs**: Twitter v2, Facebook Graph, LinkedIn v2
- **Notifications**: Slack Web API, Notion API, SMTP/Email
- **Analytics**: Custom sentiment analysis and trend detection
- **Automation**: Scheduled report generation and alert systems

## 📱 Demo Instructions

### Option 1: Live Web Application (Recommended)

1. Visit the live demo: [Lehana Mailer Web App](https://v0-ai-support-dashboard.vercel.app/)
2. Login with demo credentials:
   - **Username**: `lehana`
   - **Password**: `hackerlehana`
3. Explore the dashboard features:
   - **INBOX Tab**: View and process support emails
   - **ANALYTICS Tab**: See email metrics and trends
   - **AI Tools**: Test categorization and response generation

### Option 2: Local Development

1. Navigate to `frontend/lehana-mailer/`
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`
4. Access at `http://localhost:3000`
5. Use the same login credentials as above

## 🎮 How to Use

### Email Support Features (Working Now)
1. **View Emails**: All support emails appear in the inbox automatically
2. **AI Categorization**: Click "Categorize by AI" to see intelligent sorting
3. **Extract Info**: Use "Extract Information" to get customer details
4. **Generate Replies**: AI suggests responses with different tones
5. **Send Responses**: Reply directly through the dashboard

### Customer Feedback Prioritizer (Ready for Integration)

#### Setup Required
To activate the feedback prioritizer features, add these environment variables:

```bash
# Twitter API
TWITTER_API_KEY=your_twitter_api_key
TWITTER_API_SECRET=your_twitter_api_secret
TWITTER_BEARER_TOKEN=your_twitter_bearer_token
TWITTER_ACCESS_TOKEN=your_twitter_access_token
TWITTER_ACCESS_TOKEN_SECRET=your_twitter_access_token_secret

# Slack Integration
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...

# Notion Integration
NOTION_API_TOKEN=secret_your_notion_integration_token
NOTION_DATABASE_ID=your_notion_database_id

# Email Notifications
EMAIL_USERNAME=your_smtp_username
EMAIL_PASSWORD=your_smtp_password
```

#### Using the Feedback System
1. **Automatic Collection**: System monitors configured social channels
2. **Priority Queue**: View P0-P4 ranked feedback in dashboard
3. **Insights Panel**: See trending pain points and opportunities
4. **Weekly Reports**: Receive automated summaries via email/Slack
5. **Alert System**: Get notified of critical feedback immediately

## 📊 Feedback Prioritization Logic

### Urgency Scoring (40% weight)
- **Critical (90-100)**: System down, security issues, urgent keywords
- **High (70-89)**: Important features broken, customer escalation
- **Medium (50-69)**: Minor issues, moderate impact
- **Low (0-49)**: Feature requests, general feedback

### Impact Assessment (40% weight)
- **High Impact**: Affects many users, core functionality, revenue impact
- **Medium Impact**: Feature-specific issues, workflow disruption
- **Low Impact**: Individual user issues, edge cases

### Sentiment Analysis (20% weight)
- **Very Negative**: Strong dissatisfaction, churn risk
- **Negative**: Frustration, problems reported
- **Neutral**: Balanced feedback
- **Positive**: Satisfaction, praise
- **Very Positive**: Advocacy, excitement

## 📈 Analytics & Insights

### Real-time Metrics
- Total feedback volume and trends
- Sentiment distribution and changes
- Priority breakdown (P0-P4)
- Source performance (email, social, surveys)
- Team assignment and resolution rates

### AI-Generated Insights
- **Pain Point Detection**: Identifies recurring customer issues
- **Trend Analysis**: Tracks sentiment and volume changes
- **Opportunity Mapping**: Highlights feature requests and improvements
- **Risk Assessment**: Flags potential escalation situations

## 📋 Weekly Report Features

### Automated Delivery
- **Slack**: Formatted messages with key metrics
- **Email**: Rich HTML reports with detailed analysis
- **Notion**: Structured database entries with action items
- **Teams**: Adaptive cards with summary data

### Report Contents
- Executive summary with key metrics
- Prioritized action items for teams
- Trend analysis and sentiment tracking
- Platform-specific breakdown
- AI recommendations and insights

## 🚨 Alert System

### Critical Feedback Triggers
- P0 priority items (urgent + high impact)
- Very negative sentiment with high visibility
- Escalation risk score > 80%
- Multiple similar complaints in short time

### Notification Channels
- **Immediate**: Slack alerts to #customer-alerts
- **Email**: Direct notifications to support managers
- **Dashboard**: Red badges and priority indicators

## 🔧 Technical Implementation

### File Structure
```
lib/
├── connectors/
│   ├── twitter-connector.ts      # Twitter API integration
│   └── social-media-config.ts    # API configurations
├── services/
│   ├── feedback-categorization.ts    # AI analysis engine
│   ├── feedback-prioritization.ts    # Priority scoring
│   ├── notification-service.ts       # Multi-channel delivery
│   └── customer-feedback-prioritizer.ts # Main orchestrator
└── types/
    └── feedback-types.ts          # TypeScript definitions
```

### Key Classes
- **TwitterConnector**: Social media data collection
- **FeedbackCategorizationSystem**: AI-powered analysis
- **FeedbackPrioritizationEngine**: Priority scoring and insights
- **NotificationService**: Multi-channel report delivery
- **CustomerFeedbackPrioritizer**: Main orchestration service

## 🎯 Product Team Benefits

### Immediate Impact
- **Focus**: Clear priority queue eliminates guesswork
- **Speed**: Automated categorization saves hours of manual work
- **Visibility**: Real-time dashboard shows what matters most
- **Insights**: AI identifies trends humans might miss

### Strategic Value
- **Data-Driven Decisions**: Objective priority scoring
- **Customer Retention**: Proactive issue identification
- **Product Direction**: Feature request prioritization
- **Team Efficiency**: Automated workflows and reporting

## 🔮 Future Enhancements

### Planned Features
- **Advanced AI Models**: GPT-4 integration for better analysis
- **Custom Workflows**: Configurable routing and assignment rules
- **Integration Expansion**: Zendesk, Intercom, Jira connectors
- **Mobile App**: On-the-go priority queue management
- **Predictive Analytics**: Churn risk and satisfaction forecasting

### Scalability Improvements
- **Real-time Processing**: WebSocket-based live updates
- **Advanced Filters**: Custom views and saved searches
- **Bulk Actions**: Multi-item processing and updates
- **API Access**: External system integration capabilities

## 📞 Support & Testing

### Demo Environment
- **Live Dashboard**: Fully functional email processing
- **Sample Data**: Pre-loaded emails for testing
- **Database Access**: Direct Supabase inspection available
- **Test Email**: Send feedback to paraslehana@zohomail.in

### Development Testing
1. **Database Browser**: Use credentials `pravin@linkenite.com` / `hackerlehana`
2. **Add Test Data**: Insert emails directly in Supabase
3. **Refresh Dashboard**: Click refresh to see new data
4. **Test AI Features**: Try categorization and response generation

---

**Built for modern product teams who want to turn customer feedback into actionable insights and prioritized improvements.** 🚀 

