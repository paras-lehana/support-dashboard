import { CustomerFeedback, FeedbackCategory, FeedbackInsight, FeedbackPriorityRule } from '../types/feedback-types'

/**
 * AI-Powered Customer Feedback Categorization and Prioritization System
 * 
 * This system analyzes customer feedback from multiple sources (email, social media, surveys)
 * and automatically categorizes them by urgency, impact, and sentiment. It provides
 * actionable insights and creates prioritized action lists for product teams.
 * 
 * Features:
 * - Multi-source feedback aggregation
 * - AI-powered sentiment analysis
 * - Automatic urgency and impact scoring
 * - Pain point identification and trending
 * - Priority-based queue management
 * - Weekly insights and recommendations
 * 
 * Integration:
 * - Works with existing email system
 * - Connects to social media APIs
 * - Integrates with survey platforms
 * - Exports to Notion, Slack, and Email
 */
export class FeedbackCategorizationSystem {
  private readonly urgencyKeywords = {
    critical: ['urgent', 'critical', 'emergency', 'broken', 'not working', 'crashed', 'down', 'failing'],
    high: ['important', 'asap', 'priority', 'soon', 'quickly', 'major issue', 'significant'],
    medium: ['moderate', 'sometime', 'eventually', 'minor', 'small issue'],
    low: ['suggestion', 'idea', 'nice to have', 'future', 'enhancement']
  }

  private readonly impactKeywords = {
    high: ['all users', 'everyone', 'company-wide', 'major feature', 'core functionality', 'revenue', 'business critical'],
    medium: ['many users', 'several people', 'common feature', 'frequently used', 'important workflow'],
    low: ['few users', 'edge case', 'specific scenario', 'optional feature', 'nice to have']
  }

  private readonly sentimentIndicators = {
    positive: ['love', 'great', 'awesome', 'excellent', 'fantastic', 'amazing', 'helpful', 'thank you'],
    negative: ['hate', 'terrible', 'awful', 'frustrated', 'angry', 'disappointed', 'broken', 'useless', 'worst'],
    neutral: ['okay', 'fine', 'average', 'normal', 'standard', 'acceptable']
  }

  private readonly categoryKeywords: Record<FeedbackCategory, string[]> = {
    bug_report: ['bug', 'error', 'broken', 'not working', 'issue', 'problem', 'glitch', 'crash'],
    feature_request: ['feature', 'add', 'new', 'enhancement', 'improve', 'would like', 'suggestion'],
    performance_issue: ['slow', 'lag', 'performance', 'loading', 'timeout', 'speed', 'delay'],
    ui_ux_feedback: ['interface', 'design', 'layout', 'confusing', 'hard to use', 'user experience'],
    integration_issue: ['integration', 'api', 'sync', 'connection', 'third party', 'import', 'export'],
    security_concern: ['security', 'privacy', 'safe', 'hack', 'breach', 'vulnerability', 'encrypt'],
    billing_issue: ['billing', 'payment', 'charge', 'invoice', 'subscription', 'refund', 'price'],
    account_access: ['login', 'password', 'access', 'account', 'authentication', 'permission'],
    documentation: ['documentation', 'docs', 'help', 'tutorial', 'guide', 'instructions'],
    support_quality: ['support', 'help', 'service', 'response', 'team', 'assistance'],
    pricing_feedback: ['price', 'cost', 'expensive', 'cheap', 'value', 'plan', 'tier'],
    competitive_analysis: ['competitor', 'alternative', 'vs', 'comparison', 'switch', 'migrate'],
    user_onboarding: ['onboarding', 'setup', 'getting started', 'first time', 'new user'],
    mobile_experience: ['mobile', 'phone', 'app', 'responsive', 'tablet', 'ios', 'android'],
    general_feedback: ['feedback', 'opinion', 'thought', 'comment', 'general']
  }

  /**
   * Analyze and categorize a piece of customer feedback
   * 
   * @param content The feedback content (text)
   * @param metadata Additional metadata about the feedback
   * @returns Analyzed and categorized feedback object
   */
  async analyzeFeedback(
    content: string,
    metadata: {
      author: any
      source: any
      createdAt: string
      attachments?: any[]
    }
  ): Promise<Partial<CustomerFeedback>> {
    const text = content.toLowerCase()
    
    // Analyze urgency
    const urgency = this.analyzeUrgency(text)
    
    // Analyze impact
    const impact = this.analyzeImpact(text, metadata)
    
    // Analyze sentiment
    const sentiment = this.analyzeSentiment(text)
    
    // Categorize feedback
    const category = this.categorizeFeedback(text)
    
    // Identify pain points
    const painPoints = this.identifyPainPoints(text)
    
    // Extract mentioned features
    const features = this.extractFeatures(text)
    
    // Calculate priority
    const priority = this.calculatePriority(urgency, impact, sentiment)
    
    // Calculate engagement metrics
    const metrics = this.calculateEngagementMetrics(metadata)
    
    // Generate AI analysis
    const aiAnalysis = await this.generateAIAnalysis(content, {
      urgency,
      impact,
      sentiment,
      category,
      painPoints
    })

    return {
      urgency,
      impact,
      sentiment,
      category,
      painPoints,
      features,
      priority,
      metrics,
      aiAnalysis,
      status: 'categorized'
    }
  }

  /**
   * Analyze urgency level based on keywords and context
   */
  private analyzeUrgency(text: string): CustomerFeedback['urgency'] {
    let score = 0
    let level: 'critical' | 'high' | 'medium' | 'low' = 'low'
    const factors: string[] = []
    const keywords: string[] = []

    // Check for urgency keywords
    for (const [urgencyLevel, keywordList] of Object.entries(this.urgencyKeywords)) {
      for (const keyword of keywordList) {
        if (text.includes(keyword)) {
          keywords.push(keyword)
          switch (urgencyLevel) {
            case 'critical':
              score = Math.max(score, 90)
              level = 'critical'
              factors.push(`Critical keyword: "${keyword}"`)
              break
            case 'high':
              score = Math.max(score, 70)
              if (level !== 'critical') level = 'high'
              factors.push(`High urgency keyword: "${keyword}"`)
              break
            case 'medium':
              score = Math.max(score, 50)
              if (!['critical', 'high'].includes(level)) level = 'medium'
              factors.push(`Medium urgency indicator: "${keyword}"`)
              break
            case 'low':
              if (score < 30) score = 30
              factors.push(`Low urgency indicator: "${keyword}"`)
              break
          }
        }
      }
    }

    // Additional urgency indicators
    if (text.includes('!')) {
      score += 10
      factors.push('Exclamation marks indicate urgency')
    }

    if (text.includes('ASAP') || text.includes('immediately')) {
      score = Math.max(score, 80)
      if (level === 'low' || level === 'medium') level = 'high'
      factors.push('Immediate action requested')
    }

    // Default to low if no keywords found
    if (score === 0) {
      score = 20
      level = 'low'
      factors.push('No urgency indicators found')
    }

    return { level, score: Math.min(score, 100), factors, keywords }
  }

  /**
   * Analyze business impact based on scope and affected users
   */
  private analyzeImpact(text: string, metadata: any): CustomerFeedback['impact'] {
    let score = 0
    let level: 'high' | 'medium' | 'low' = 'low'
    let scope: 'individual' | 'feature' | 'product' | 'company' = 'individual'
    let estimatedAffectedUsers = 1

    // Check for impact keywords
    for (const [impactLevel, keywordList] of Object.entries(this.impactKeywords)) {
      for (const keyword of keywordList) {
        if (text.includes(keyword)) {
          switch (impactLevel) {
            case 'high':
              score = Math.max(score, 80)
              level = 'high'
              scope = 'product'
              estimatedAffectedUsers = 1000
              break
            case 'medium':
              score = Math.max(score, 60)
              if (level !== 'high') level = 'medium'
              scope = 'feature'
              estimatedAffectedUsers = 100
              break
            case 'low':
              if (score < 30) score = 30
              estimatedAffectedUsers = 10
              break
          }
        }
      }
    }

    // Adjust based on customer tier
    if (metadata.author?.customerTier === 'platinum') {
      score += 20
      estimatedAffectedUsers *= 2
    } else if (metadata.author?.customerTier === 'gold') {
      score += 10
      estimatedAffectedUsers *= 1.5
    }

    // Adjust based on follower count (for social media)
    if (metadata.author?.followerCount > 10000) {
      score += 15
      estimatedAffectedUsers *= 3
      scope = 'company'
    } else if (metadata.author?.followerCount > 1000) {
      score += 10
      estimatedAffectedUsers *= 2
    }

    // Default scoring
    if (score === 0) {
      score = 25
      level = 'low'
    }

    return {
      level,
      score: Math.min(score, 100),
      scope,
      estimatedAffectedUsers,
      revenueImpact: score > 70 ? 'high' : score > 40 ? 'medium' : 'low'
    }
  }

  /**
   * Analyze sentiment using keyword-based approach
   */
  private analyzeSentiment(text: string): CustomerFeedback['sentiment'] {
    let positiveScore = 0
    let negativeScore = 0
    const emotions: string[] = []

    // Count positive indicators
    for (const keyword of this.sentimentIndicators.positive) {
      if (text.includes(keyword)) {
        positiveScore += 1
        emotions.push('positive')
      }
    }

    // Count negative indicators
    for (const keyword of this.sentimentIndicators.negative) {
      if (text.includes(keyword)) {
        negativeScore += 1
        emotions.push('negative')
      }
    }

    // Calculate final sentiment score (-1 to 1)
    const totalIndicators = positiveScore + negativeScore
    let score = 0
    let label: CustomerFeedback['sentiment']['label'] = 'neutral'
    let confidence = 0.5

    if (totalIndicators > 0) {
      score = (positiveScore - negativeScore) / totalIndicators
      confidence = Math.min(totalIndicators * 0.2, 1)

      if (score > 0.6) label = 'very_positive'
      else if (score > 0.2) label = 'positive'
      else if (score < -0.6) label = 'very_negative'
      else if (score < -0.2) label = 'negative'
      else label = 'neutral'
    }

    // Add specific emotion detection
    if (text.includes('frustrated') || text.includes('angry')) emotions.push('frustrated')
    if (text.includes('excited') || text.includes('thrilled')) emotions.push('excited')
    if (text.includes('confused') || text.includes('unclear')) emotions.push('confused')

    return { score, label, confidence, emotions: [...new Set(emotions)] }
  }

  /**
   * Categorize feedback into predefined categories
   */
  private categorizeFeedback(text: string): CustomerFeedback['category'] {
    const categoryScores: Partial<Record<FeedbackCategory, number>> = {}

    // Score each category based on keyword matches
    for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
      let score = 0
      for (const keyword of keywords) {
        if (text.includes(keyword)) {
          score += 1
        }
      }
      if (score > 0) {
        categoryScores[category as FeedbackCategory] = score
      }
    }

    // Find the highest scoring category
    let primaryCategory: FeedbackCategory = 'general_feedback'
    let maxScore = 0
    let confidence = 0

    for (const [category, score] of Object.entries(categoryScores)) {
      if (score > maxScore) {
        maxScore = score
        primaryCategory = category as FeedbackCategory
      }
    }

    if (maxScore > 0) {
      confidence = Math.min(maxScore * 0.3, 1)
    }

    // Generate tags based on keywords found
    const tags: string[] = []
    if (text.includes('mobile')) tags.push('mobile')
    if (text.includes('web')) tags.push('web')
    if (text.includes('api')) tags.push('api')
    if (text.includes('integration')) tags.push('integration')

    return {
      primary: primaryCategory,
      confidence,
      tags
    }
  }

  /**
   * Identify specific pain points mentioned in feedback
   */
  private identifyPainPoints(text: string): CustomerFeedback['painPoints'] {
    const painPoints: string[] = []
    let severity: 'critical' | 'major' | 'minor' = 'minor'

    // Common pain point patterns
    const painPointPatterns = [
      { pattern: /can't (.*)/g, severity: 'major' },
      { pattern: /unable to (.*)/g, severity: 'major' },
      { pattern: /difficult to (.*)/g, severity: 'minor' },
      { pattern: /hard to (.*)/g, severity: 'minor' },
      { pattern: /impossible to (.*)/g, severity: 'critical' },
      { pattern: /doesn't work (.*)/g, severity: 'major' },
      { pattern: /confusing (.*)/g, severity: 'minor' }
    ]

    for (const { pattern, severity: patternSeverity } of painPointPatterns) {
      const matches = text.match(pattern)
      if (matches) {
        painPoints.push(...matches)
        if (patternSeverity === 'critical') severity = 'critical'
        else if (patternSeverity === 'major' && severity !== 'critical') severity = 'major'
      }
    }

    return {
      identified: painPoints,
      severity,
      frequency: 1, // This would be calculated from historical data
      trend: 'stable' // This would be calculated from trending analysis
    }
  }

  /**
   * Extract product features mentioned in feedback
   */
  private extractFeatures(text: string): CustomerFeedback['features'] {
    const commonFeatures = [
      'dashboard', 'api', 'mobile app', 'notifications', 'search', 'reports',
      'integration', 'authentication', 'billing', 'analytics', 'chat', 'email'
    ]

    const mentioned = commonFeatures.filter(feature => 
      text.includes(feature.toLowerCase())
    )

    let requestType: 'bug' | 'enhancement' | 'new_feature' | 'removal' = 'enhancement'
    if (text.includes('bug') || text.includes('broken')) requestType = 'bug'
    else if (text.includes('new') || text.includes('add')) requestType = 'new_feature'
    else if (text.includes('remove') || text.includes('delete')) requestType = 'removal'

    const complexity = mentioned.length > 2 ? 'high' : mentioned.length > 0 ? 'medium' : 'low'

    return { mentioned, requestType, complexity }
  }

  /**
   * Calculate overall priority score and ranking
   */
  private calculatePriority(
    urgency: CustomerFeedback['urgency'],
    impact: CustomerFeedback['impact'],
    sentiment: CustomerFeedback['sentiment']
  ): CustomerFeedback['priority'] {
    // Weighted scoring: urgency (40%), impact (40%), sentiment (20%)
    const urgencyWeight = 0.4
    const impactWeight = 0.4
    const sentimentWeight = 0.2

    // Invert sentiment for priority (negative sentiment = higher priority)
    const sentimentScore = sentiment.score < 0 ? (Math.abs(sentiment.score) * 100) : 0

    const finalScore = (
      urgency.score * urgencyWeight +
      impact.score * impactWeight +
      sentimentScore * sentimentWeight
    )

    let rank: 'p0' | 'p1' | 'p2' | 'p3' | 'p4'
    let dueDate: string | undefined

    if (finalScore >= 85) {
      rank = 'p0'
      dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 1 day
    } else if (finalScore >= 70) {
      rank = 'p1'
      dueDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days
    } else if (finalScore >= 50) {
      rank = 'p2'
      dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 1 week
    } else if (finalScore >= 30) {
      rank = 'p3'
      dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() // 2 weeks
    } else {
      rank = 'p4'
      dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 1 month
    }

    const reasoning = `Priority ${rank} assigned based on: Urgency (${urgency.level}), Impact (${impact.level}), Sentiment (${sentiment.label})`

    return { finalScore, rank, reasoning, dueDate }
  }

  /**
   * Calculate engagement metrics for social media feedback
   */
  private calculateEngagementMetrics(metadata: any): CustomerFeedback['metrics'] {
    const baseScore = metadata.source?.platform === 'email' ? 10 : 
                     metadata.author?.followerCount || 1

    return {
      engagementScore: baseScore,
      visibility: metadata.author?.followerCount || 1,
      viralPotential: baseScore > 1000 ? 'high' : baseScore > 100 ? 'medium' : 'low',
      escalationRisk: metadata.source?.platform === 'twitter' ? 75 : 25
    }
  }

  /**
   * Generate AI-powered analysis and insights
   */
  private async generateAIAnalysis(
    content: string,
    analysis: any
  ): Promise<CustomerFeedback['aiAnalysis']> {
    const startTime = Date.now()
    
    // Simulate AI processing (in real implementation, this would call your AI service)
    const summary = this.generateSummary(content, analysis)
    const actionableInsights = this.generateActionableInsights(analysis)
    const suggestedResponse = this.generateSuggestedResponse(content, analysis)
    
    const processingTime = Date.now() - startTime

    return {
      summary,
      actionableInsights,
      suggestedResponse,
      similarFeedback: [], // Would be populated by similarity search
      confidence: 0.85,
      processingTime
    }
  }

  /**
   * Generate a concise summary of the feedback
   */
  private generateSummary(content: string, analysis: any): string {
    const { urgency, impact, category, sentiment } = analysis
    return `${urgency.level.toUpperCase()} ${category.primary.replace('_', ' ')} with ${sentiment.label} sentiment. ` +
           `Estimated impact: ${impact.level}. Key issues: ${analysis.painPoints.identified.slice(0, 2).join(', ')}`
  }

  /**
   * Generate actionable insights based on analysis
   */
  private generateActionableInsights(analysis: any): string[] {
    const insights: string[] = []
    
    if (analysis.urgency.level === 'critical') {
      insights.push('Immediate escalation required - assign to senior team member')
    }
    
    if (analysis.sentiment.score < -0.5) {
      insights.push('Negative sentiment detected - prioritize customer retention response')
    }
    
    if (analysis.impact.estimatedAffectedUsers > 100) {
      insights.push('High user impact - consider product team involvement')
    }
    
    if (analysis.category.primary === 'feature_request' && analysis.painPoints.severity === 'major') {
      insights.push('Feature gap identified - add to product roadmap discussion')
    }

    return insights
  }

  /**
   * Generate a suggested response template
   */
  private generateSuggestedResponse(content: string, analysis: any): string {
    const customerName = 'Customer' // Would extract from metadata
    const urgency = analysis.urgency.level
    
    if (urgency === 'critical') {
      return `Hi ${customerName}, thank you for bringing this critical issue to our attention. ` +
             `We understand the urgency and have escalated this to our senior team. ` +
             `We'll provide an update within 2 hours.`
    } else if (analysis.sentiment.label.includes('negative')) {
      return `Hi ${customerName}, we sincerely apologize for the frustration this has caused. ` +
             `Your feedback is valuable to us and we're committed to resolving this. ` +
             `Let me connect you with our specialist team.`
    } else {
      return `Hi ${customerName}, thank you for your feedback! ` +
             `We appreciate you taking the time to share your thoughts with us. ` +
             `We'll review this carefully and get back to you soon.`
    }
  }

  /**
   * Apply custom priority rules to override default scoring
   */
  applyPriorityRules(feedback: CustomerFeedback, rules: FeedbackPriorityRule[]): CustomerFeedback {
    const applicableRules = rules
      .filter(rule => rule.isActive)
      .filter(rule => this.ruleMatches(feedback, rule))
      .sort((a, b) => b.weight - a.weight)

    if (applicableRules.length > 0) {
      const topRule = applicableRules[0]
      feedback.priority.rank = topRule.actions.priority
      feedback.priority.reasoning += ` | Applied rule: ${topRule.name}`
      
      if (topRule.actions.assignTo) {
        feedback.assignedTo = topRule.actions.assignTo
      }
      
      if (topRule.actions.dueInHours) {
        feedback.priority.dueDate = new Date(
          Date.now() + topRule.actions.dueInHours * 60 * 60 * 1000
        ).toISOString()
      }
    }

    return feedback
  }

  /**
   * Check if a priority rule matches the given feedback
   */
  private ruleMatches(feedback: CustomerFeedback, rule: FeedbackPriorityRule): boolean {
    const { conditions } = rule

    if (conditions.urgencyMin && feedback.urgency.score < conditions.urgencyMin) return false
    if (conditions.impactMin && feedback.impact.score < conditions.impactMin) return false
    if (conditions.sentimentMax && feedback.sentiment.score > conditions.sentimentMax) return false
    
    if (conditions.categories && !conditions.categories.includes(feedback.category.primary)) return false
    if (conditions.sources && !conditions.sources.includes(feedback.source.platform)) return false
    
    if (conditions.keywords) {
      const hasKeyword = conditions.keywords.some(keyword => 
        feedback.content.toLowerCase().includes(keyword.toLowerCase())
      )
      if (!hasKeyword) return false
    }
    
    if (conditions.customerTier) {
      const tier = feedback.author.customerTier
      if (!tier || !conditions.customerTier.includes(tier)) return false
    }

    return true
  }
}

// Export singleton instance
export const feedbackCategorizationSystem = new FeedbackCategorizationSystem()