import { twitterConnector } from './connectors/twitter-connector'
import { feedbackCategorizationSystem } from './feedback-categorization'
import { feedbackPrioritizationEngine } from './feedback-prioritization'
import { notificationService } from './notification-service'
import { CustomerFeedback, FeedbackSource, FeedbackProcessingConfig } from '../types/feedback-types'

/**
 * Customer Feedback Prioritizer - Main Orchestrator
 * 
 * This is the main service that orchestrates the entire customer feedback
 * prioritization system. It collects feedback from multiple sources,
 * processes it through AI categorization, prioritizes it, and delivers
 * insights to product teams.
 * 
 * Key Features:
 * - Multi-source feedback collection (email, social media, surveys)
 * - AI-powered sentiment analysis and categorization
 * - Intelligent priority scoring and queue management
 * - Automated insight generation and trend analysis
 * - Weekly report generation and delivery
 * - Real-time alert system for critical feedback
 * 
 * Usage:
 * ```typescript
 * import { customerFeedbackPrioritizer } from './customer-feedback-prioritizer'
 * 
 * // Start the system
 * await customerFeedbackPrioritizer.initialize()
 * 
 * // Get prioritized feedback queue
 * const queue = customerFeedbackPrioritizer.getPriorityQueue()
 * 
 * // Generate weekly report
 * const report = await customerFeedbackPrioritizer.generateWeeklyReport()
 * ```
 */
export class CustomerFeedbackPrioritizer {
  private isInitialized = false
  private collectionIntervalId?: NodeJS.Timeout
  private config: FeedbackProcessingConfig

  constructor(config?: Partial<FeedbackProcessingConfig>) {
    this.config = {
      collection: {
        sources: ['email', 'twitter', 'facebook', 'surveys'],
        keywords: ['feedback', 'issue', 'problem', 'suggestion', 'bug', 'feature'],
        excludeKeywords: ['spam', 'promotion', 'advertisement'],
        collectionInterval: 30, // minutes
        maxItemsPerSource: 100,
        ...config?.collection
      },
      analysis: {
        enableSentimentAnalysis: true,
        enableCategoryClassification: true,
        enablePriorityScoring: true,
        enablePainPointDetection: true,
        confidenceThreshold: 0.7,
        ...config?.analysis
      },
      prioritization: {
        urgencyWeight: 0.4,
        impactWeight: 0.4,
        sentimentWeight: 0.2,
        engagementWeight: 0.1,
        customRules: [],
        ...config?.prioritization
      },
      notifications: {
        realTimeAlerts: true,
        escalationThreshold: 85,
        alertChannels: ['slack', 'email'],
        weeklyReports: true,
        reportRecipients: ['product@company.com', 'support@company.com'],
        ...config?.notifications
      },
      integration: {
        crm: {
          enabled: false,
          platform: 'salesforce',
          syncFrequency: 60
        },
        projectManagement: {
          enabled: false,
          platform: 'jira',
          autoCreateTasks: false
        },
        analytics: {
          enabled: true,
          customEvents: true,
          exportData: true
        },
        ...config?.integration
      }
    }
  }

  /**
   * Initialize the feedback prioritizer system
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('Customer Feedback Prioritizer is already initialized')
      return
    }

    try {
      console.log('🚀 Initializing Customer Feedback Prioritizer...')

      // Test connections to external services
      await this.testConnections()

      // Start periodic feedback collection
      if (this.config.collection.collectionInterval > 0) {
        this.startPeriodicCollection()
      }

      // Schedule weekly reports
      if (this.config.notifications.weeklyReports) {
        this.scheduleWeeklyReports()
      }

      this.isInitialized = true
      console.log('✅ Customer Feedback Prioritizer initialized successfully')
    } catch (error) {
      console.error('❌ Failed to initialize Customer Feedback Prioritizer:', error)
      throw error
    }
  }

  /**
   * Stop the feedback prioritizer system
   */
  stop(): void {
    if (this.collectionIntervalId) {
      clearInterval(this.collectionIntervalId)
      this.collectionIntervalId = undefined
    }
    
    this.isInitialized = false
    console.log('⏹️ Customer Feedback Prioritizer stopped')
  }

  /**
   * Manually trigger feedback collection from all sources
   */
  async collectFeedback(): Promise<{ collected: number; processed: number; errors: string[] }> {
    console.log('📥 Starting feedback collection...')
    
    const results = {
      collected: 0,
      processed: 0,
      errors: [] as string[]
    }

    try {
      // Collect from email (existing system)
      const emailFeedback = await this.collectEmailFeedback()
      results.collected += emailFeedback.length

      // Collect from social media
      if (this.config.collection.sources.includes('twitter')) {
        try {
          const twitterFeedback = await this.collectTwitterFeedback()
          results.collected += twitterFeedback.length
        } catch (error) {
          results.errors.push(`Twitter collection failed: ${error}`)
        }
      }

      // Collect from surveys (if configured)
      if (this.config.collection.sources.includes('surveys')) {
        try {
          const surveyFeedback = await this.collectSurveyFeedback()
          results.collected += surveyFeedback.length
        } catch (error) {
          results.errors.push(`Survey collection failed: ${error}`)
        }
      }

      console.log(`📊 Collected ${results.collected} feedback items from ${this.config.collection.sources.length} sources`)
      
      return results
    } catch (error) {
      console.error('❌ Error during feedback collection:', error)
      results.errors.push(`Collection error: ${error}`)
      return results
    }
  }

  /**
   * Get the current priority queue for the dashboard
   */
  getPriorityQueue(limit: number = 50, team?: string): CustomerFeedback[] {
    return feedbackPrioritizationEngine.getPrioritizedQueue(limit, team)
  }

  /**
   * Get dashboard data for real-time monitoring
   */
  getDashboardData() {
    return feedbackPrioritizationEngine.getDashboardData()
  }

  /**
   * Generate and deliver weekly report
   */
  async generateWeeklyReport(
    startDate?: string,
    endDate?: string
  ): Promise<{ success: boolean; deliveryResults: { [key: string]: boolean } }> {
    try {
      const end = endDate || new Date().toISOString()
      const start = startDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

      console.log('📋 Generating weekly feedback report...')
      
      // Generate the report
      const report = await feedbackPrioritizationEngine.generateWeeklyReport(start, end)
      
      // Deliver to all configured channels
      const deliveryResults = await notificationService.deliverWeeklyReport(
        report,
        this.config.notifications.reportRecipients
      )

      const successfulDeliveries = Object.values(deliveryResults).filter(Boolean).length
      const totalChannels = Object.keys(deliveryResults).length

      console.log(`📤 Weekly report delivered to ${successfulDeliveries}/${totalChannels} channels`)

      return {
        success: successfulDeliveries > 0,
        deliveryResults
      }
    } catch (error) {
      console.error('❌ Failed to generate weekly report:', error)
      return {
        success: false,
        deliveryResults: {}
      }
    }
  }

  /**
   * Process new feedback item through the complete pipeline
   */
  async processFeedback(
    content: string,
    metadata: {
      author: any
      source: FeedbackSource
      createdAt: string
      attachments?: any[]
    }
  ): Promise<CustomerFeedback> {
    try {
      // Generate unique ID
      const id = `feedback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

      // Run through AI categorization
      const analysis = await feedbackCategorizationSystem.analyzeFeedback(content, metadata)

      // Construct the complete feedback object
      const feedback: CustomerFeedback = {
        id,
        content,
        author: metadata.author,
        source: metadata.source,
        createdAt: metadata.createdAt,
        updatedAt: new Date().toISOString(),
        attachments: metadata.attachments || [],
        followUp: {
          isRequired: analysis.urgency?.level === 'critical' || analysis.priority?.rank === 'p0',
          method: metadata.source.platform === 'email' ? 'email' : 'social_reply'
        },
        ...analysis
      } as CustomerFeedback

      // Apply custom priority rules if configured
      if (this.config.prioritization.customRules.length > 0) {
        feedbackCategorizationSystem.applyPriorityRules(
          feedback,
          this.config.prioritization.customRules
        )
      }

      // Add to prioritization engine
      await feedbackPrioritizationEngine.addFeedback(feedback)

      // Check for critical alerts
      if (this.shouldSendAlert(feedback)) {
        await this.sendCriticalAlert(feedback)
      }

      console.log(`✅ Processed feedback ${id} - Priority: ${feedback.priority.rank}, Urgency: ${feedback.urgency.level}`)

      return feedback
    } catch (error) {
      console.error('❌ Error processing feedback:', error)
      throw error
    }
  }

  /**
   * Manually add feedback from external sources
   */
  async addFeedback(
    content: string,
    author: any,
    source: FeedbackSource,
    attachments?: any[]
  ): Promise<CustomerFeedback> {
    return this.processFeedback(content, {
      author,
      source,
      createdAt: new Date().toISOString(),
      attachments
    })
  }

  /**
   * Get insights and recommendations
   */
  async getInsights(): Promise<any> {
    return feedbackPrioritizationEngine.generateInsights()
  }

  // Private helper methods

  private async testConnections(): Promise<void> {
    const connections: Promise<boolean>[] = []

    // Test Twitter connection if enabled
    if (this.config.collection.sources.includes('twitter')) {
      connections.push(twitterConnector.isConnected())
    }

    // Test other connections as needed
    // connections.push(slackConnector.isConnected())
    // connections.push(notionConnector.isConnected())

    const results = await Promise.all(connections)
    const failedConnections = results.filter(result => !result).length

    if (failedConnections > 0) {
      console.warn(`⚠️ ${failedConnections} service connections failed - some features may be limited`)
    } else {
      console.log('✅ All service connections verified')
    }
  }

  private startPeriodicCollection(): void {
    const intervalMs = this.config.collection.collectionInterval * 60 * 1000

    this.collectionIntervalId = setInterval(async () => {
      try {
        await this.collectFeedback()
      } catch (error) {
        console.error('❌ Error in periodic collection:', error)
      }
    }, intervalMs)

    console.log(`⏰ Periodic collection scheduled every ${this.config.collection.collectionInterval} minutes`)
  }

  private scheduleWeeklyReports(): void {
    // Schedule weekly reports (in production, this would use a proper job scheduler)
    const weeklyInterval = 7 * 24 * 60 * 60 * 1000 // 1 week in milliseconds

    setInterval(async () => {
      try {
        await this.generateWeeklyReport()
      } catch (error) {
        console.error('❌ Error generating scheduled weekly report:', error)
      }
    }, weeklyInterval)

    console.log('📅 Weekly reports scheduled')
  }

  private async collectEmailFeedback(): Promise<any[]> {
    // This would integrate with the existing email system
    // For now, return empty array as email collection is handled separately
    return []
  }

  private async collectTwitterFeedback(): Promise<any[]> {
    try {
      // Collect brand mentions
      const brandMentions = await twitterConnector.getBrandMentions(
        ['your-brand', 'your-product'], // Replace with actual brand terms
        ['spam', 'promotion']
      )

      // Collect hashtag mentions
      const hashtagMentions = await twitterConnector.getHashtagMentions(
        ['yourhashtag', 'yourproduct'] // Replace with actual hashtags
      )

      const allMentions = [...brandMentions, ...hashtagMentions]

      // Process each mention through the feedback pipeline
      for (const mention of allMentions) {
        await this.processFeedback(mention.text, {
          author: {
            id: mention.author.id,
            name: mention.author.name,
            handle: mention.author.username,
            platform: 'twitter',
            isVerified: mention.author.verified,
            followerCount: mention.author.followers_count
          },
          source: {
            platform: 'twitter',
            sourceId: mention.id,
            url: `https://twitter.com/${mention.author.username}/status/${mention.id}`
          },
          createdAt: mention.created_at
        })
      }

      return allMentions
    } catch (error) {
      console.error('Error collecting Twitter feedback:', error)
      return []
    }
  }

  private async collectSurveyFeedback(): Promise<any[]> {
    // This would integrate with survey platforms like Typeform, SurveyMonkey, etc.
    // Implementation depends on the specific survey platform APIs
    return []
  }

  private shouldSendAlert(feedback: CustomerFeedback): boolean {
    return (
      this.config.notifications.realTimeAlerts &&
      (
        feedback.priority.finalScore >= this.config.notifications.escalationThreshold ||
        feedback.urgency.level === 'critical' ||
        feedback.metrics.escalationRisk > 80
      )
    )
  }

  private async sendCriticalAlert(feedback: CustomerFeedback): Promise<void> {
    try {
      await notificationService.sendCriticalAlert(
        feedback,
        this.config.notifications.reportRecipients
      )
      console.log(`🚨 Critical alert sent for feedback ${feedback.id}`)
    } catch (error) {
      console.error('❌ Failed to send critical alert:', error)
    }
  }
}

// Create and export the default instance
export const customerFeedbackPrioritizer = new CustomerFeedbackPrioritizer()

// Export types for external use
export type {
  CustomerFeedback,
  FeedbackSource,
  FeedbackProcessingConfig
} from '../types/feedback-types'