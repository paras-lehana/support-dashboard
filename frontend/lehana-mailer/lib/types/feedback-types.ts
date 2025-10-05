// Types for Customer Feedback Prioritizer System

export interface FeedbackSource {
  platform: 'email' | 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'reddit' | 'survey' | 'in_app' | 'google_reviews' | 'trustpilot'
  sourceId: string
  url?: string
  accountHandle?: string
}

export interface CustomerFeedback {
  id: string
  content: string
  title?: string
  author: {
    id: string
    name: string
    email?: string
    handle?: string
    avatar?: string
    platform: string
    isVerified?: boolean
    followerCount?: number
    customerTier?: 'bronze' | 'silver' | 'gold' | 'platinum'
  }
  source: FeedbackSource
  createdAt: string
  updatedAt: string
  
  // AI-powered categorization
  urgency: {
    level: 'critical' | 'high' | 'medium' | 'low'
    score: number // 0-100
    factors: string[] // reasons for urgency level
    keywords: string[] // urgent keywords found
  }
  
  impact: {
    level: 'high' | 'medium' | 'low'
    score: number // 0-100
    scope: 'individual' | 'feature' | 'product' | 'company'
    estimatedAffectedUsers: number
    revenueImpact?: 'high' | 'medium' | 'low'
  }
  
  sentiment: {
    score: number // -1 to 1
    label: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive'
    confidence: number // 0-1
    emotions: string[] // frustrated, excited, confused, etc.
  }
  
  category: {
    primary: FeedbackCategory
    secondary?: FeedbackCategory
    confidence: number
    tags: string[]
  }
  
  // Pain point analysis
  painPoints: {
    identified: string[]
    severity: 'critical' | 'major' | 'minor'
    frequency: number // how often this pain point appears
    trend: 'increasing' | 'stable' | 'decreasing'
  }
  
  // Product features mentioned
  features: {
    mentioned: string[]
    requestType: 'bug' | 'enhancement' | 'new_feature' | 'removal'
    complexity: 'low' | 'medium' | 'high'
  }
  
  // Priority scoring
  priority: {
    finalScore: number // 0-100 (weighted combination of urgency, impact, sentiment)
    rank: 'p0' | 'p1' | 'p2' | 'p3' | 'p4'
    reasoning: string
    dueDate?: string // when this should be addressed
  }
  
  // Metrics and engagement
  metrics: {
    engagementScore: number // likes, shares, replies, etc.
    visibility: number // reach/impressions
    viralPotential: 'high' | 'medium' | 'low'
    escalationRisk: number // 0-100
  }
  
  // Processing status
  status: 'new' | 'analyzing' | 'categorized' | 'assigned' | 'in_progress' | 'resolved' | 'closed'
  assignedTo?: string
  teamCategory?: 'product' | 'engineering' | 'support' | 'marketing' | 'sales'
  
  // AI analysis
  aiAnalysis: {
    summary: string
    actionableInsights: string[]
    suggestedResponse?: string
    similarFeedback: string[] // IDs of similar feedback
    confidence: number
    processingTime: number // ms
  }
  
  // Attachments and media
  attachments: Array<{
    type: 'image' | 'video' | 'document' | 'link'
    url: string
    description?: string
  }>
  
  // Follow-up information
  followUp: {
    isRequired: boolean
    scheduledDate?: string
    notes?: string
    method: 'email' | 'social_reply' | 'direct_message' | 'call'
  }
}

export type FeedbackCategory = 
  | 'bug_report'
  | 'feature_request'
  | 'performance_issue'
  | 'ui_ux_feedback'
  | 'integration_issue'
  | 'security_concern'
  | 'billing_issue'
  | 'account_access'
  | 'documentation'
  | 'support_quality'
  | 'pricing_feedback'
  | 'competitive_analysis'
  | 'user_onboarding'
  | 'mobile_experience'
  | 'general_feedback'

export interface FeedbackPriorityRule {
  id: string
  name: string
  description: string
  conditions: {
    urgencyMin?: number
    impactMin?: number
    sentimentMax?: number
    categories?: FeedbackCategory[]
    sources?: string[]
    keywords?: string[]
    customerTier?: string[]
  }
  actions: {
    priority: 'p0' | 'p1' | 'p2' | 'p3' | 'p4'
    assignTo?: string
    escalate?: boolean
    autoRespond?: boolean
    dueInHours?: number
  }
  weight: number // 0-100, higher = more important rule
  isActive: boolean
}

export interface FeedbackInsight {
  id: string
  title: string
  description: string
  type: 'trend' | 'pain_point' | 'opportunity' | 'risk'
  priority: 'high' | 'medium' | 'low'
  confidence: number
  feedbackIds: string[]
  metrics: {
    affectedFeedback: number
    trendDirection: 'up' | 'down' | 'stable'
    timeToResolve?: number
    businessImpact: string
  }
  recommendedActions: Array<{
    action: string
    effort: 'low' | 'medium' | 'high'
    impact: 'low' | 'medium' | 'high'
    owner: string
    timeline: string
  }>
  createdAt: string
  updatedAt: string
}

export interface WeeklyFeedbackReport {
  id: string
  reportDate: string
  period: {
    startDate: string
    endDate: string
  }
  
  summary: {
    totalFeedback: number
    newFeedback: number
    resolvedFeedback: number
    avgResolutionTime: number
    topPainPoints: string[]
    overallSentiment: number
    urgentItems: number
  }
  
  topInsights: FeedbackInsight[]
  
  prioritizedActions: Array<{
    title: string
    description: string
    priority: 'p0' | 'p1' | 'p2' | 'p3' | 'p4'
    effort: 'low' | 'medium' | 'high'
    impact: 'low' | 'medium' | 'high'
    owner: string
    dueDate: string
    relatedFeedback: string[]
  }>
  
  trendAnalysis: {
    sentimentTrend: Array<{ date: string; sentiment: number }>
    volumeTrend: Array<{ date: string; count: number }>
    categoryTrends: Array<{ category: string; change: number; trend: 'up' | 'down' | 'stable' }>
    topKeywords: Array<{ keyword: string; frequency: number; sentiment: number }>
  }
  
  platformBreakdown: Array<{
    platform: string
    count: number
    avgSentiment: number
    topCategories: string[]
    urgentCount: number
  }>
  
  teamAssignments: Array<{
    team: string
    assignedCount: number
    completedCount: number
    avgResolutionTime: number
    overdueTasks: number
  }>
  
  recommendations: {
    immediate: string[]
    shortTerm: string[]
    longTerm: string[]
    resourceNeeds: string[]
  }
  
  // Delivery preferences
  deliverySettings: {
    channels: Array<'email' | 'slack' | 'notion' | 'teams'>
    recipients: string[]
    format: 'summary' | 'detailed' | 'dashboard_link'
    frequency: 'weekly' | 'biweekly' | 'monthly'
  }
}

export interface FeedbackDashboardData {
  recentFeedback: CustomerFeedback[]
  prioritizedQueue: CustomerFeedback[]
  insights: FeedbackInsight[]
  stats: {
    totalFeedback: number
    urgentItems: number
    avgResolutionTime: number
    sentimentTrend: number
    topPainPoints: Array<{ text: string; count: number }>
    categoryDistribution: Array<{ category: string; count: number; percentage: number }>
    sourceBreakdown: Array<{ source: string; count: number; sentiment: number }>
  }
  aiRecommendations: Array<{
    type: 'action' | 'trend' | 'alert'
    title: string
    description: string
    priority: 'high' | 'medium' | 'low'
    suggestedAction: string
  }>
}

// Configuration for feedback collection and processing
export interface FeedbackProcessingConfig {
  collection: {
    sources: string[]
    keywords: string[]
    excludeKeywords: string[]
    collectionInterval: number // minutes
    maxItemsPerSource: number
  }
  
  analysis: {
    enableSentimentAnalysis: boolean
    enableCategoryClassification: boolean
    enablePriorityScoring: boolean
    enablePainPointDetection: boolean
    confidenceThreshold: number
  }
  
  prioritization: {
    urgencyWeight: number // 0-1
    impactWeight: number // 0-1
    sentimentWeight: number // 0-1
    engagementWeight: number // 0-1
    customRules: FeedbackPriorityRule[]
  }
  
  notifications: {
    realTimeAlerts: boolean
    escalationThreshold: number
    alertChannels: string[]
    weeklyReports: boolean
    reportRecipients: string[]
  }
  
  integration: {
    crm: {
      enabled: boolean
      platform: string
      syncFrequency: number
    }
    projectManagement: {
      enabled: boolean
      platform: string
      autoCreateTasks: boolean
    }
    analytics: {
      enabled: boolean
      customEvents: boolean
      exportData: boolean
    }
  }
}