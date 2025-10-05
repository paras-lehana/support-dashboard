import { WeeklyFeedbackReport, FeedbackInsight, CustomerFeedback } from '../types/feedback-types'

/**
 * Notification Integration Service
 * 
 * This service handles delivery of feedback insights and weekly reports
 * to various platforms including Notion, Slack, and Email.
 * 
 * Features:
 * - Weekly report delivery to multiple channels
 * - Real-time alert notifications
 * - Customizable report formats
 * - Scheduled delivery management
 * 
 * Setup Required:
 * - Notion: Integration token and database ID
 * - Slack: Bot token and channel webhooks
 * - Email: SMTP configuration or service API
 */

export interface NotificationConfig {
  notion: {
    token: string
    databaseId: string
    enabled: boolean
  }
  slack: {
    botToken: string
    webhookUrl: string
    channels: {
      alerts: string
      reports: string
      general: string
    }
    enabled: boolean
  }
  email: {
    smtpHost: string
    smtpPort: number
    username: string
    password: string
    fromAddress: string
    enabled: boolean
  }
  teams: {
    webhookUrl: string
    enabled: boolean
  }
}

/**
 * Notion Integration
 * Delivers weekly reports as structured database entries
 */
export class NotionIntegration {
  private config: NotificationConfig['notion']

  constructor(config: NotificationConfig['notion']) {
    this.config = config
  }

  /**
   * Create a new page in Notion with the weekly report
   * 
   * @param report Weekly feedback report
   * @returns Success status and page URL
   */
  async deliverWeeklyReport(report: WeeklyFeedbackReport): Promise<{ success: boolean; url?: string }> {
    if (!this.config.enabled || !this.config.token) {
      console.warn('Notion integration not configured')
      return { success: false }
    }

    try {
      const pageData = this.formatReportForNotion(report)
      
      // In real implementation, this would use the Notion API
      const response = await this.createNotionPage(pageData)
      
      console.log(`✅ Weekly report delivered to Notion: ${response.url}`)
      return { success: true, url: response.url }
    } catch (error) {
      console.error('Failed to deliver report to Notion:', error)
      return { success: false }
    }
  }

  /**
   * Create an alert entry in Notion for critical feedback
   */
  async createAlert(feedback: CustomerFeedback): Promise<{ success: boolean }> {
    if (!this.config.enabled) return { success: false }

    try {
      const alertData = {
        title: `🚨 Critical Feedback Alert`,
        priority: feedback.priority.rank,
        source: feedback.source.platform,
        sentiment: feedback.sentiment.label,
        urgency: feedback.urgency.level,
        content: feedback.content.substring(0, 200) + '...',
        createdAt: feedback.createdAt,
        assignedTo: feedback.assignedTo || 'Unassigned'
      }

      await this.createNotionPage(alertData)
      return { success: true }
    } catch (error) {
      console.error('Failed to create Notion alert:', error)
      return { success: false }
    }
  }

  private formatReportForNotion(report: WeeklyFeedbackReport): any {
    return {
      title: `Weekly Feedback Report - ${new Date(report.reportDate).toLocaleDateString()}`,
      properties: {
        'Report Date': {
          date: { start: report.reportDate }
        },
        'Total Feedback': {
          number: report.summary.totalFeedback
        },
        'Urgent Items': {
          number: report.summary.urgentItems
        },
        'Overall Sentiment': {
          number: Math.round(report.summary.overallSentiment * 100) / 100
        },
        'Top Pain Points': {
          multi_select: report.summary.topPainPoints.map(point => ({ name: point }))
        }
      },
      children: [
        {
          object: 'block',
          type: 'heading_2',
          heading_2: {
            rich_text: [{ type: 'text', text: { content: 'Executive Summary' } }]
          }
        },
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: `This week we received ${report.summary.totalFeedback} pieces of feedback, with ${report.summary.urgentItems} urgent items requiring immediate attention. Overall sentiment is ${report.summary.overallSentiment > 0 ? 'positive' : 'negative'} at ${(report.summary.overallSentiment * 100).toFixed(1)}%.`
                }
              }
            ]
          }
        },
        {
          object: 'block',
          type: 'heading_3',
          heading_3: {
            rich_text: [{ type: 'text', text: { content: 'Prioritized Actions' } }]
          }
        },
        ...report.prioritizedActions.map(action => ({
          object: 'block',
          type: 'to_do',
          to_do: {
            rich_text: [
              {
                type: 'text',
                text: { content: `[${action.priority}] ${action.title}` },
                annotations: {
                  bold: action.priority === 'p0' || action.priority === 'p1'
                }
              }
            ],
            checked: false
          }
        }))
      ]
    }
  }

  private async createNotionPage(data: any): Promise<{ url: string }> {
    // Simulate API call - in real implementation, use Notion API
    console.log('Creating Notion page with data:', JSON.stringify(data, null, 2))
    
    return {
      url: `https://notion.so/page-${Date.now()}`
    }
  }
}

/**
 * Slack Integration
 * Sends formatted messages and reports to Slack channels
 */
export class SlackIntegration {
  private config: NotificationConfig['slack']

  constructor(config: NotificationConfig['slack']) {
    this.config = config
  }

  /**
   * Send weekly report to Slack channel
   */
  async deliverWeeklyReport(report: WeeklyFeedbackReport): Promise<{ success: boolean }> {
    if (!this.config.enabled || !this.config.webhookUrl) {
      console.warn('Slack integration not configured')
      return { success: false }
    }

    try {
      const message = this.formatReportForSlack(report)
      await this.sendSlackMessage(this.config.channels.reports, message)
      
      console.log('✅ Weekly report delivered to Slack')
      return { success: true }
    } catch (error) {
      console.error('Failed to deliver report to Slack:', error)
      return { success: false }
    }
  }

  /**
   * Send critical feedback alert to Slack
   */
  async sendAlert(feedback: CustomerFeedback): Promise<{ success: boolean }> {
    if (!this.config.enabled) return { success: false }

    try {
      const alertMessage = {
        text: `🚨 Critical Feedback Alert`,
        attachments: [
          {
            color: 'danger',
            fields: [
              {
                title: 'Source',
                value: feedback.source.platform,
                short: true
              },
              {
                title: 'Priority',
                value: feedback.priority.rank.toUpperCase(),
                short: true
              },
              {
                title: 'Urgency',
                value: feedback.urgency.level,
                short: true
              },
              {
                title: 'Sentiment',
                value: feedback.sentiment.label,
                short: true
              },
              {
                title: 'Content Preview',
                value: feedback.content.substring(0, 200) + '...',
                short: false
              }
            ],
            footer: 'Customer Feedback System',
            ts: Math.floor(new Date(feedback.createdAt).getTime() / 1000)
          }
        ]
      }

      await this.sendSlackMessage(this.config.channels.alerts, alertMessage)
      return { success: true }
    } catch (error) {
      console.error('Failed to send Slack alert:', error)
      return { success: false }
    }
  }

  /**
   * Send daily summary to Slack
   */
  async sendDailySummary(summary: {
    newFeedback: number
    urgentItems: number
    resolvedItems: number
    sentimentTrend: number
  }): Promise<{ success: boolean }> {
    if (!this.config.enabled) return { success: false }

    const trendEmoji = summary.sentimentTrend > 0.1 ? '📈' : summary.sentimentTrend < -0.1 ? '📉' : '➡️'
    
    const message = {
      text: '📊 Daily Feedback Summary',
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: '📊 Daily Feedback Summary'
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*New Feedback:* ${summary.newFeedback}`
            },
            {
              type: 'mrkdwn',
              text: `*Urgent Items:* ${summary.urgentItems}`
            },
            {
              type: 'mrkdwn',
              text: `*Resolved:* ${summary.resolvedItems}`
            },
            {
              type: 'mrkdwn',
              text: `*Sentiment Trend:* ${trendEmoji} ${(summary.sentimentTrend * 100).toFixed(1)}%`
            }
          ]
        }
      ]
    }

    try {
      await this.sendSlackMessage(this.config.channels.general, message)
      return { success: true }
    } catch (error) {
      console.error('Failed to send daily summary to Slack:', error)
      return { success: false }
    }
  }

  private formatReportForSlack(report: WeeklyFeedbackReport): any {
    const sentimentEmoji = report.summary.overallSentiment > 0 ? '😊' : report.summary.overallSentiment < -0.2 ? '😞' : '😐'
    
    return {
      text: `📋 Weekly Feedback Report - ${new Date(report.reportDate).toLocaleDateString()}`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `📋 Weekly Feedback Report`
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Period:* ${new Date(report.period.startDate).toLocaleDateString()} - ${new Date(report.period.endDate).toLocaleDateString()}`
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Total Feedback:* ${report.summary.totalFeedback}`
            },
            {
              type: 'mrkdwn',
              text: `*Urgent Items:* ${report.summary.urgentItems}`
            },
            {
              type: 'mrkdwn',
              text: `*Resolved:* ${report.summary.resolvedFeedback}`
            },
            {
              type: 'mrkdwn',
              text: `*Avg Resolution:* ${report.summary.avgResolutionTime}h`
            }
          ]
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Overall Sentiment:* ${sentimentEmoji} ${(report.summary.overallSentiment * 100).toFixed(1)}%`
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Top Pain Points:*\n${report.summary.topPainPoints.slice(0, 3).map(point => `• ${point}`).join('\n')}`
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Priority Actions (${report.prioritizedActions.length}):*\n${report.prioritizedActions.slice(0, 3).map(action => `• [${action.priority}] ${action.title}`).join('\n')}`
          }
        }
      ]
    }
  }

  private async sendSlackMessage(channel: string, message: any): Promise<void> {
    // Simulate API call - in real implementation, use Slack Web API or webhooks
    console.log(`Sending Slack message to ${channel}:`, JSON.stringify(message, null, 2))
  }
}

/**
 * Email Integration
 * Sends formatted HTML reports via email
 */
export class EmailIntegration {
  private config: NotificationConfig['email']

  constructor(config: NotificationConfig['email']) {
    this.config = config
  }

  /**
   * Send weekly report via email
   */
  async deliverWeeklyReport(
    report: WeeklyFeedbackReport,
    recipients: string[]
  ): Promise<{ success: boolean }> {
    if (!this.config.enabled || !this.config.smtpHost) {
      console.warn('Email integration not configured')
      return { success: false }
    }

    try {
      const htmlContent = this.formatReportForEmail(report)
      const subject = `Weekly Feedback Report - ${new Date(report.reportDate).toLocaleDateString()}`
      
      await this.sendEmail(recipients, subject, htmlContent)
      
      console.log(`✅ Weekly report sent to ${recipients.length} recipients`)
      return { success: true }
    } catch (error) {
      console.error('Failed to send email report:', error)
      return { success: false }
    }
  }

  /**
   * Send critical feedback alert via email
   */
  async sendAlert(feedback: CustomerFeedback, recipients: string[]): Promise<{ success: boolean }> {
    if (!this.config.enabled) return { success: false }

    try {
      const htmlContent = this.formatAlertForEmail(feedback)
      const subject = `🚨 Critical Feedback Alert - ${feedback.priority.rank.toUpperCase()}`
      
      await this.sendEmail(recipients, subject, htmlContent)
      return { success: true }
    } catch (error) {
      console.error('Failed to send email alert:', error)
      return { success: false }
    }
  }

  private formatReportForEmail(report: WeeklyFeedbackReport): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .header { background: #f4f4f4; padding: 20px; border-radius: 5px; }
          .metric { display: inline-block; margin: 10px; padding: 15px; background: #e9e9e9; border-radius: 5px; }
          .priority-high { color: #d73527; font-weight: bold; }
          .priority-medium { color: #f57c00; font-weight: bold; }
          .priority-low { color: #388e3c; }
          .action-item { margin: 10px 0; padding: 10px; border-left: 4px solid #2196f3; background: #f8f9fa; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📋 Weekly Feedback Report</h1>
          <p><strong>Period:</strong> ${new Date(report.period.startDate).toLocaleDateString()} - ${new Date(report.period.endDate).toLocaleDateString()}</p>
        </div>
        
        <h2>📊 Summary</h2>
        <div>
          <div class="metric"><strong>Total Feedback:</strong> ${report.summary.totalFeedback}</div>
          <div class="metric"><strong>Urgent Items:</strong> ${report.summary.urgentItems}</div>
          <div class="metric"><strong>Resolved:</strong> ${report.summary.resolvedFeedback}</div>
          <div class="metric"><strong>Avg Resolution:</strong> ${report.summary.avgResolutionTime}h</div>
        </div>
        
        <h2>😊 Sentiment Analysis</h2>
        <p>Overall sentiment: <strong>${(report.summary.overallSentiment * 100).toFixed(1)}%</strong></p>
        
        <h2>⚠️ Top Pain Points</h2>
        <ul>
          ${report.summary.topPainPoints.map(point => `<li>${point}</li>`).join('')}
        </ul>
        
        <h2>🎯 Priority Actions</h2>
        ${report.prioritizedActions.map(action => `
          <div class="action-item">
            <div class="priority-${action.priority === 'p0' || action.priority === 'p1' ? 'high' : action.priority === 'p2' ? 'medium' : 'low'}">
              [${action.priority.toUpperCase()}] ${action.title}
            </div>
            <p>${action.description}</p>
            <small><strong>Owner:</strong> ${action.owner} | <strong>Due:</strong> ${new Date(action.dueDate).toLocaleDateString()}</small>
          </div>
        `).join('')}
        
        <h2>📈 Platform Breakdown</h2>
        <ul>
          ${report.platformBreakdown.map(platform => `
            <li><strong>${platform.platform}:</strong> ${platform.count} items (${(platform.avgSentiment * 100).toFixed(1)}% sentiment)</li>
          `).join('')}
        </ul>
        
        <h2>💡 Recommendations</h2>
        <h3>Immediate Actions</h3>
        <ul>${report.recommendations.immediate.map(rec => `<li>${rec}</li>`).join('')}</ul>
        
        <h3>Short-term Goals</h3>
        <ul>${report.recommendations.shortTerm.map(rec => `<li>${rec}</li>`).join('')}</ul>
        
        <h3>Long-term Strategy</h3>
        <ul>${report.recommendations.longTerm.map(rec => `<li>${rec}</li>`).join('')}</ul>
        
        <hr>
        <p><small>Generated by Customer Feedback Prioritizer System on ${new Date().toLocaleString()}</small></p>
      </body>
      </html>
    `
  }

  private formatAlertForEmail(feedback: CustomerFeedback): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .alert { background: #ffebee; border: 1px solid #f44336; padding: 20px; border-radius: 5px; }
          .priority { font-size: 1.2em; font-weight: bold; color: #d73527; }
          .metadata { background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="alert">
          <h1>🚨 Critical Feedback Alert</h1>
          <div class="priority">Priority: ${feedback.priority.rank.toUpperCase()}</div>
        </div>
        
        <div class="metadata">
          <p><strong>Source:</strong> ${feedback.source.platform}</p>
          <p><strong>Author:</strong> ${feedback.author.name} (${feedback.author.email || feedback.author.handle})</p>
          <p><strong>Urgency:</strong> ${feedback.urgency.level}</p>
          <p><strong>Impact:</strong> ${feedback.impact.level} (${feedback.impact.estimatedAffectedUsers} users)</p>
          <p><strong>Sentiment:</strong> ${feedback.sentiment.label}</p>
          <p><strong>Created:</strong> ${new Date(feedback.createdAt).toLocaleString()}</p>
        </div>
        
        <h2>Feedback Content</h2>
        <blockquote style="border-left: 4px solid #ccc; padding-left: 15px; margin: 15px 0;">
          ${feedback.content}
        </blockquote>
        
        <h2>AI Analysis</h2>
        <p><strong>Summary:</strong> ${feedback.aiAnalysis.summary}</p>
        
        <h3>Actionable Insights</h3>
        <ul>
          ${feedback.aiAnalysis.actionableInsights.map(insight => `<li>${insight}</li>`).join('')}
        </ul>
        
        <h3>Suggested Response</h3>
        <div style="background: #e8f5e8; padding: 15px; border-radius: 5px;">
          ${feedback.aiAnalysis.suggestedResponse}
        </div>
        
        <h2>Pain Points Identified</h2>
        <ul>
          ${feedback.painPoints.identified.map(point => `<li>${point}</li>`).join('')}
        </ul>
        
        <p><small>Please take immediate action on this feedback item. Due date: ${feedback.priority.dueDate ? new Date(feedback.priority.dueDate).toLocaleString() : 'ASAP'}</small></p>
      </body>
      </html>
    `
  }

  private async sendEmail(recipients: string[], subject: string, htmlContent: string): Promise<void> {
    // Simulate email sending - in real implementation, use nodemailer or email service API
    console.log(`Sending email to ${recipients.join(', ')}`)
    console.log(`Subject: ${subject}`)
    console.log('HTML content length:', htmlContent.length)
  }
}

/**
 * Microsoft Teams Integration
 * Sends adaptive cards to Teams channels
 */
export class TeamsIntegration {
  private config: NotificationConfig['teams']

  constructor(config: NotificationConfig['teams']) {
    this.config = config
  }

  async deliverWeeklyReport(report: WeeklyFeedbackReport): Promise<{ success: boolean }> {
    if (!this.config.enabled || !this.config.webhookUrl) {
      console.warn('Teams integration not configured')
      return { success: false }
    }

    try {
      const adaptiveCard = this.formatReportForTeams(report)
      await this.sendTeamsMessage(adaptiveCard)
      
      console.log('✅ Weekly report delivered to Teams')
      return { success: true }
    } catch (error) {
      console.error('Failed to deliver report to Teams:', error)
      return { success: false }
    }
  }

  private formatReportForTeams(report: WeeklyFeedbackReport): any {
    return {
      type: 'message',
      attachments: [
        {
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: {
            type: 'AdaptiveCard',
            version: '1.0',
            body: [
              {
                type: 'TextBlock',
                text: '📋 Weekly Feedback Report',
                size: 'Large',
                weight: 'Bolder'
              },
              {
                type: 'TextBlock',
                text: `Period: ${new Date(report.period.startDate).toLocaleDateString()} - ${new Date(report.period.endDate).toLocaleDateString()}`,
                spacing: 'None'
              },
              {
                type: 'FactSet',
                facts: [
                  { title: 'Total Feedback', value: report.summary.totalFeedback.toString() },
                  { title: 'Urgent Items', value: report.summary.urgentItems.toString() },
                  { title: 'Resolved', value: report.summary.resolvedFeedback.toString() },
                  { title: 'Avg Resolution', value: `${report.summary.avgResolutionTime}h` }
                ]
              }
            ]
          }
        }
      ]
    }
  }

  private async sendTeamsMessage(message: any): Promise<void> {
    // Simulate Teams webhook call - in real implementation, use Teams webhook API
    console.log('Sending Teams message:', JSON.stringify(message, null, 2))
  }
}

/**
 * Unified Notification Service
 * Orchestrates delivery across all configured channels
 */
export class NotificationService {
  private notion: NotionIntegration
  private slack: SlackIntegration
  private email: EmailIntegration
  private teams: TeamsIntegration

  constructor(config: NotificationConfig) {
    this.notion = new NotionIntegration(config.notion)
    this.slack = new SlackIntegration(config.slack)
    this.email = new EmailIntegration(config.email)
    this.teams = new TeamsIntegration(config.teams)
  }

  /**
   * Deliver weekly report to all configured channels
   */
  async deliverWeeklyReport(
    report: WeeklyFeedbackReport,
    emailRecipients: string[] = []
  ): Promise<{ [key: string]: boolean }> {
    const results: { [key: string]: boolean } = {}

    // Deliver to all channels in parallel
    const deliveryPromises = [
      this.notion.deliverWeeklyReport(report).then(result => {
        results.notion = result.success
      }),
      this.slack.deliverWeeklyReport(report).then(result => {
        results.slack = result.success
      }),
      this.teams.deliverWeeklyReport(report).then(result => {
        results.teams = result.success
      })
    ]

    if (emailRecipients.length > 0) {
      deliveryPromises.push(
        this.email.deliverWeeklyReport(report, emailRecipients).then(result => {
          results.email = result.success
        })
      )
    }

    await Promise.all(deliveryPromises)

    const successCount = Object.values(results).filter(Boolean).length
    const totalChannels = Object.keys(results).length

    console.log(`📤 Weekly report delivered to ${successCount}/${totalChannels} channels`)
    
    return results
  }

  /**
   * Send critical feedback alert to all channels
   */
  async sendCriticalAlert(
    feedback: CustomerFeedback,
    emailRecipients: string[] = ['support@company.com']
  ): Promise<{ [key: string]: boolean }> {
    const results: { [key: string]: boolean } = {}

    const alertPromises = [
      this.notion.createAlert(feedback).then(result => {
        results.notion = result.success
      }),
      this.slack.sendAlert(feedback).then(result => {
        results.slack = result.success
      }),
      this.email.sendAlert(feedback, emailRecipients).then(result => {
        results.email = result.success
      })
    ]

    await Promise.all(alertPromises)

    console.log(`🚨 Critical alert sent via ${Object.values(results).filter(Boolean).length} channels`)
    
    return results
  }

  /**
   * Send daily summary to Slack
   */
  async sendDailySummary(summary: {
    newFeedback: number
    urgentItems: number
    resolvedItems: number
    sentimentTrend: number
  }): Promise<boolean> {
    const result = await this.slack.sendDailySummary(summary)
    return result.success
  }
}

// Default configuration (to be overridden with actual credentials)
export const defaultNotificationConfig: NotificationConfig = {
  notion: {
    token: '', // Set via NOTION_API_TOKEN env var
    databaseId: '', // Set via NOTION_DATABASE_ID env var
    enabled: false
  },
  slack: {
    botToken: '', // Set via SLACK_BOT_TOKEN env var
    webhookUrl: '', // Set via SLACK_WEBHOOK_URL env var
    channels: {
      alerts: '#customer-alerts',
      reports: '#weekly-reports',
      general: '#feedback-updates'
    },
    enabled: false
  },
  email: {
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    username: '', // Set via EMAIL_USERNAME env var
    password: '', // Set via EMAIL_PASSWORD env var
    fromAddress: 'noreply@company.com',
    enabled: false
  },
  teams: {
    webhookUrl: '', // Set via TEAMS_WEBHOOK_URL env var
    enabled: false
  }
}

// Export configured service instance
export const notificationService = new NotificationService(defaultNotificationConfig)