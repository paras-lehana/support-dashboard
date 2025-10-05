# Customer Feedback Prioritizer - Technical Documentation

## Overview

The Customer Feedback Prioritizer is an advanced AI-powered system that extends the existing email support dashboard to handle feedback from multiple sources including social media, surveys, and in-app feedback. It automatically categorizes, prioritizes, and generates actionable insights for product teams.

## Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Dashboard                       │
│                     (Next.js + React)                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                 Main Orchestrator                          │
│           (CustomerFeedbackPrioritizer)                    │
└─────────┬───────────┬──────────────┬─────────────┬─────────┘
          │           │              │             │
┌─────────┴─┐ ┌───────┴────┐ ┌───────┴─────┐ ┌─────┴─────────┐
│ Data      │ │ AI Analysis│ │ Priority    │ │ Notification  │
│ Collectors│ │ Engine     │ │ Engine      │ │ Service       │
└───────────┘ └────────────┘ └─────────────┘ └───────────────┘
```

### Data Flow

1. **Collection**: Multiple connectors gather feedback from various sources
2. **Analysis**: AI categorization engine processes content for sentiment, urgency, and impact
3. **Prioritization**: Scoring algorithm assigns P0-P4 rankings based on business impact
4. **Insights**: Trend analysis and pain point detection generate actionable recommendations
5. **Delivery**: Automated reports and alerts sent via Slack, Email, and Notion

## Core Services

### 1. Data Collection Layer

#### TwitterConnector (`lib/connectors/twitter-connector.ts`)

**Purpose**: Collects brand mentions, hashtag discussions, and customer feedback from Twitter

**Key Features**:
- Rate-limited API calls (300 requests per 15-minute window)
- Real-time mention monitoring
- Hashtag tracking for product discussions
- Conversation thread analysis
- Author metadata enrichment

**Configuration Required**:
```bash
TWITTER_API_KEY=your_api_key
TWITTER_API_SECRET=your_api_secret  
TWITTER_BEARER_TOKEN=your_bearer_token
TWITTER_ACCESS_TOKEN=your_access_token
TWITTER_ACCESS_TOKEN_SECRET=your_access_secret
```

**Usage Example**:
```typescript
import { twitterConnector } from './lib/connectors/twitter-connector'

// Monitor brand mentions
const mentions = await twitterConnector.getBrandMentions(
  ['your-brand', 'your-product'], 
  ['spam', 'promotion']
)

// Track specific hashtags
const hashtags = await twitterConnector.getHashtagMentions(
  ['yourhashtag', 'customerservice']
)
```

#### Social Media Configuration (`lib/social-media-config.ts`)

Centralized configuration for all social media platforms including:
- Twitter API v2
- Facebook Graph API
- Instagram Business API
- LinkedIn API v2
- Reddit API
- Google Reviews
- Survey platforms (Typeform, SurveyMonkey)

### 2. AI Analysis Engine

#### FeedbackCategorizationSystem (`lib/services/feedback-categorization.ts`)

**Purpose**: AI-powered analysis that transforms raw feedback into structured, actionable data

**Analysis Components**:

1. **Urgency Detection**
   - Keyword-based scoring (critical, high, medium, low)
   - Context analysis for time-sensitive issues
   - Escalation indicators (exclamation marks, urgency words)

2. **Impact Assessment**
   - User scope estimation (individual vs. company-wide)
   - Revenue impact calculation
   - Customer tier weighting
   - Social media reach multiplication

3. **Sentiment Analysis**
   - Multi-level sentiment scoring (-1 to +1)
   - Emotion detection (frustrated, excited, confused)
   - Confidence scoring for sentiment accuracy

4. **Category Classification**
   - 15 predefined categories (bug_report, feature_request, etc.)
   - Confidence scoring for category assignment
   - Tag generation for enhanced filtering

**Algorithm Example**:
```typescript
// Urgency calculation
const urgencyScore = 
  keywordWeight * urgencyKeywords.score +
  contextWeight * urgencyContext.score +
  indicatorWeight * urgencyIndicators.score

// Priority calculation  
const finalScore = 
  urgencyScore * 0.4 +
  impactScore * 0.4 +
  sentimentScore * 0.2
```

### 3. Prioritization Engine

#### FeedbackPrioritizationEngine (`lib/services/feedback-prioritization.ts`)

**Purpose**: Manages priority queues, generates insights, and creates weekly reports

**Key Functions**:

1. **Priority Queue Management**
   - P0-P4 ranking system
   - Due date assignment based on priority
   - Team-based filtering and assignment

2. **Insight Generation**
   - Pain point trend analysis
   - Sentiment trend tracking
   - Feature request aggregation
   - Risk assessment for escalation

3. **Weekly Report Creation**
   - Automated summary generation
   - Prioritized action item creation
   - Platform performance breakdown
   - Team assignment analysis

**Priority Levels**:
- **P0** (Score 85-100): Critical issues requiring immediate attention (24 hours)
- **P1** (Score 70-84): High priority issues (3 days)
- **P2** (Score 50-69): Medium priority (1 week)
- **P3** (Score 30-49): Low priority (2 weeks)
- **P4** (Score 0-29): Backlog items (1 month)

### 4. Notification Service

#### NotificationService (`lib/services/notification-service.ts`)

**Purpose**: Multi-channel delivery of reports and alerts

**Supported Platforms**:

1. **Slack Integration**
   - Rich message formatting with attachments
   - Channel-specific routing (#alerts, #reports, #general)
   - Interactive buttons and actions
   - Daily summary automation

2. **Email Integration**
   - HTML-formatted weekly reports
   - Critical alert notifications
   - SMTP configuration support
   - Recipient list management

3. **Notion Integration**
   - Structured database entries
   - Rich content blocks
   - Action item tracking
   - Team collaboration features

4. **Microsoft Teams**
   - Adaptive card formatting
   - Webhook integration
   - Team-specific channels

**Configuration Example**:
```typescript
const notificationConfig = {
  slack: {
    webhookUrl: process.env.SLACK_WEBHOOK_URL,
    channels: {
      alerts: '#customer-alerts',
      reports: '#weekly-reports',
      general: '#feedback-updates'
    }
  },
  notion: {
    token: process.env.NOTION_API_TOKEN,
    databaseId: process.env.NOTION_DATABASE_ID
  }
}
```

## Data Models

### CustomerFeedback Interface

Core data structure representing a single piece of customer feedback:

```typescript
interface CustomerFeedback {
  id: string
  content: string
  author: {
    id: string
    name: string
    email?: string
    handle?: string
    platform: string
    customerTier?: 'bronze' | 'silver' | 'gold' | 'platinum'
  }
  source: {
    platform: 'email' | 'twitter' | 'facebook' | 'survey' | ...
    sourceId: string
    url?: string
  }
  urgency: {
    level: 'critical' | 'high' | 'medium' | 'low'
    score: number // 0-100
    factors: string[]
    keywords: string[]
  }
  impact: {
    level: 'high' | 'medium' | 'low'
    score: number // 0-100
    scope: 'individual' | 'feature' | 'product' | 'company'
    estimatedAffectedUsers: number
  }
  sentiment: {
    score: number // -1 to 1
    label: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive'
    confidence: number // 0-1
    emotions: string[]
  }
  priority: {
    finalScore: number // 0-100
    rank: 'p0' | 'p1' | 'p2' | 'p3' | 'p4'
    reasoning: string
    dueDate?: string
  }
  // ... additional fields
}
```

### Weekly Report Structure

```typescript
interface WeeklyFeedbackReport {
  id: string
  reportDate: string
  period: { startDate: string; endDate: string }
  summary: {
    totalFeedback: number
    urgentItems: number
    avgResolutionTime: number
    topPainPoints: string[]
    overallSentiment: number
  }
  prioritizedActions: Array<{
    title: string
    priority: 'p0' | 'p1' | 'p2' | 'p3' | 'p4'
    owner: string
    dueDate: string
    relatedFeedback: string[]
  }>
  recommendations: {
    immediate: string[]
    shortTerm: string[]
    longTerm: string[]
  }
}
```

## Setup Instructions

### 1. Environment Configuration

Create a `.env.local` file with the following variables:

```bash
# Social Media APIs
TWITTER_API_KEY=your_twitter_api_key
TWITTER_API_SECRET=your_twitter_api_secret
TWITTER_BEARER_TOKEN=your_twitter_bearer_token
TWITTER_ACCESS_TOKEN=your_twitter_access_token
TWITTER_ACCESS_TOKEN_SECRET=your_twitter_access_token_secret

FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
FACEBOOK_ACCESS_TOKEN=your_facebook_access_token

# Notification Services
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...

NOTION_API_TOKEN=secret_your_notion_integration_token
NOTION_DATABASE_ID=your_notion_database_id

EMAIL_USERNAME=your_smtp_username
EMAIL_PASSWORD=your_smtp_password

TEAMS_WEBHOOK_URL=https://outlook.office.com/webhook/...
```

### 2. API Setup Instructions

#### Twitter API Setup
1. Create a Twitter Developer Account
2. Create a new App with appropriate permissions
3. Generate API keys and bearer token
4. Configure webhook URLs for real-time events

#### Slack Integration Setup
1. Create a Slack App in your workspace
2. Enable incoming webhooks
3. Create webhook URLs for different channels
4. Install the app to your workspace

#### Notion Integration Setup
1. Create a Notion integration
2. Generate an integration token
3. Create a database for feedback reports
4. Share the database with your integration

### 3. Usage Examples

#### Initialize the System
```typescript
import { customerFeedbackPrioritizer } from './lib/services/customer-feedback-prioritizer'

// Initialize with custom configuration
await customerFeedbackPrioritizer.initialize()

// Start collecting feedback
await customerFeedbackPrioritizer.collectFeedback()
```

#### Add Manual Feedback
```typescript
const feedback = await customerFeedbackPrioritizer.addFeedback(
  "The new feature is confusing and hard to use",
  {
    id: 'user123',
    name: 'John Doe',
    email: 'john@example.com',
    customerTier: 'gold'
  },
  {
    platform: 'email',
    sourceId: 'email-456'
  }
)
```

#### Generate Reports
```typescript
// Generate weekly report
const result = await customerFeedbackPrioritizer.generateWeeklyReport()

// Get priority queue
const queue = customerFeedbackPrioritizer.getPriorityQueue(20, 'product')

// Get dashboard data
const dashboardData = customerFeedbackPrioritizer.getDashboardData()
```

## Performance Considerations

### Rate Limiting
- Twitter: 300 requests per 15-minute window
- Facebook: 200 requests per hour
- Built-in rate limiting with automatic backoff

### Data Storage
- Feedback items stored in Supabase PostgreSQL
- Indexed by priority score, creation date, and source
- Automatic cleanup of resolved items after 90 days

### Caching Strategy
- In-memory caching for frequently accessed data
- Redis integration for production environments
- Cache invalidation on new feedback arrival

## Monitoring and Analytics

### Health Checks
- API connectivity validation
- Service response time monitoring
- Error rate tracking and alerting

### Metrics Collection
- Feedback volume by source
- Processing time per item
- Alert response times
- User engagement with recommendations

### Dashboards
- Real-time feedback queue status
- Team performance metrics
- Trend analysis visualizations
- Custom alert configurations

## Security Considerations

### API Security
- Secure token storage in environment variables
- Rate limiting to prevent abuse
- Input validation and sanitization

### Data Privacy
- PII detection and masking
- GDPR compliance for EU users
- Data retention policies
- Secure API endpoints with authentication

## Troubleshooting

### Common Issues

1. **Twitter API Rate Limiting**
   - Solution: Implement exponential backoff
   - Monitor: Request count and timing

2. **Slack Webhook Failures**
   - Solution: Retry mechanism with dead letter queue
   - Monitor: Webhook response codes

3. **Missing Environment Variables**
   - Solution: Comprehensive configuration validation
   - Monitor: Service initialization logs

### Debugging Tools

```typescript
// Enable debug logging
process.env.DEBUG = 'feedback-prioritizer:*'

// Test specific components
await twitterConnector.isConnected()
await notificationService.sendDailySummary({...})
```

## Future Enhancements

### Planned Features
1. **Advanced AI Models**: GPT-4 integration for improved analysis
2. **Real-time Processing**: WebSocket connections for live updates
3. **Custom Workflows**: Configurable routing and assignment rules
4. **Mobile App**: Native mobile application for priority queue management
5. **Predictive Analytics**: Churn risk and satisfaction forecasting

### Integration Roadmap
1. **CRM Integration**: Salesforce, HubSpot connectivity
2. **Project Management**: Jira, Asana, Linear integration
3. **Analytics Platforms**: Mixpanel, Amplitude event tracking
4. **Communication Tools**: Discord, Microsoft Teams expansion

---

This documentation provides a comprehensive guide for implementing and maintaining the Customer Feedback Prioritizer system. For specific implementation questions or customization needs, refer to the individual service documentation within each file.