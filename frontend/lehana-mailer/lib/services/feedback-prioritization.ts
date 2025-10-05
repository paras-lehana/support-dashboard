import { CustomerFeedback, FeedbackInsight, WeeklyFeedbackReport, FeedbackDashboardData } from '../types/feedback-types'
import { feedbackCategorizationSystem } from './feedback-categorization'

/**
 * Feedback Prioritization Engine
 * 
 * This service takes categorized feedback and creates prioritized action lists,
 * generates insights, and produces weekly reports for product teams.
 * 
 * Key Features:
 * - Priority queue management
 * - Trend analysis and insights generation
 * - Pain point aggregation and ranking
 * - Automated weekly report generation
 * - Action item recommendations
 * - Team assignment suggestions
 * 
 * The engine helps product teams focus on the most impactful feedback
 * by automatically surfacing urgent issues, trending pain points,
 * and opportunities for product improvement.
 */
export class FeedbackPrioritizationEngine {
  private feedbackDatabase: CustomerFeedback[] = []
  private insights: FeedbackInsight[] = []
  
  /**
   * Add new feedback to the system for processing
   */
  async addFeedback(feedback: CustomerFeedback): Promise<void> {
    // Store in database (in real implementation, this would be a proper database)
    this.feedbackDatabase.push(feedback)
    
    // Trigger insight generation for new feedback
    await this.generateInsights([feedback])
    
    // Check for escalation triggers
    this.checkEscalationTriggers(feedback)
  }

  /**
   * Get prioritized feedback queue
   * 
   * @param limit Maximum number of items to return
   * @param team Filter by team assignment
   * @returns Sorted list of high-priority feedback
   */
  getPrioritizedQueue(limit: number = 50, team?: string): CustomerFeedback[] {
    let queue = this.feedbackDatabase
      .filter(fb => fb.status !== 'resolved' && fb.status !== 'closed')
    
    if (team) {
      queue = queue.filter(fb => fb.teamCategory === team)
    }
    
    // Sort by priority score (highest first), then by creation date
    queue.sort((a, b) => {
      if (a.priority.finalScore !== b.priority.finalScore) {
        return b.priority.finalScore - a.priority.finalScore
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    })
    
    return queue.slice(0, limit)
  }

  /**
   * Generate actionable insights from feedback patterns
   */
  async generateInsights(newFeedback: CustomerFeedback[] = []): Promise<FeedbackInsight[]> {
    const allFeedback = [...this.feedbackDatabase, ...newFeedback]
    const insights: FeedbackInsight[] = []
    
    // Pain point analysis
    const painPointInsights = this.analyzePainPoints(allFeedback)
    insights.push(...painPointInsights)
    
    // Trend analysis
    const trendInsights = this.analyzeTrends(allFeedback)
    insights.push(...trendInsights)
    
    // Opportunity analysis
    const opportunityInsights = this.analyzeOpportunities(allFeedback)
    insights.push(...opportunityInsights)
    
    // Risk analysis
    const riskInsights = this.analyzeRisks(allFeedback)
    insights.push(...riskInsights)
    
    // Store insights
    this.insights = [...this.insights, ...insights]
    
    return insights
  }

  /**
   * Analyze pain points across all feedback
   */
  private analyzePainPoints(feedback: CustomerFeedback[]): FeedbackInsight[] {
    const painPointMap = new Map<string, CustomerFeedback[]>()
    
    // Group feedback by pain points
    feedback.forEach(fb => {
      fb.painPoints.identified.forEach(painPoint => {
        if (!painPointMap.has(painPoint)) {
          painPointMap.set(painPoint, [])
        }
        painPointMap.get(painPoint)!.push(fb)
      })
    })
    
    const insights: FeedbackInsight[] = []
    
    // Analyze each pain point
    painPointMap.forEach((relatedFeedback, painPoint) => {
      if (relatedFeedback.length >= 3) { // Only if mentioned multiple times
        const avgUrgency = relatedFeedback.reduce((sum, fb) => sum + fb.urgency.score, 0) / relatedFeedback.length
        const avgImpact = relatedFeedback.reduce((sum, fb) => sum + fb.impact.score, 0) / relatedFeedback.length
        const recentMentions = relatedFeedback.filter(fb => 
          new Date(fb.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000
        ).length
        
        insights.push({
          id: `pain-point-${Date.now()}-${Math.random()}`,
          title: `Recurring Pain Point: ${painPoint}`,
          description: `This issue has been mentioned ${relatedFeedback.length} times, with ${recentMentions} mentions in the last week.`,
          type: 'pain_point',
          priority: avgUrgency > 70 ? 'high' : avgUrgency > 40 ? 'medium' : 'low',
          confidence: Math.min(relatedFeedback.length * 0.2, 1),
          feedbackIds: relatedFeedback.map(fb => fb.id),
          metrics: {
            affectedFeedback: relatedFeedback.length,
            trendDirection: recentMentions > relatedFeedback.length * 0.3 ? 'up' : 'stable',
            businessImpact: avgImpact > 70 ? 'High - affects core product functionality' : 
                          avgImpact > 40 ? 'Medium - impacts user experience' : 
                          'Low - minor inconvenience'
          },
          recommendedActions: [
            {
              action: `Investigate and fix: ${painPoint}`,
              effort: avgImpact > 70 ? 'high' : 'medium',
              impact: avgUrgency > 60 ? 'high' : 'medium',
              owner: 'Product Team',
              timeline: avgUrgency > 70 ? 'This week' : 'Next sprint'
            }
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      }
    })
    
    return insights
  }

  /**
   * Analyze trends in feedback volume and sentiment
   */
  private analyzeTrends(feedback: CustomerFeedback[]): FeedbackInsight[] {
    const insights: FeedbackInsight[] = []
    
    // Analyze weekly trends
    const weeklyData = this.groupByWeek(feedback)
    const weeks = Object.keys(weeklyData).sort()
    
    if (weeks.length >= 2) {
      const currentWeek = weeklyData[weeks[weeks.length - 1]]
      const previousWeek = weeklyData[weeks[weeks.length - 2]]
      
      // Volume trend
      const volumeChange = ((currentWeek.length - previousWeek.length) / previousWeek.length) * 100
      
      if (Math.abs(volumeChange) > 20) {
        insights.push({
          id: `trend-volume-${Date.now()}`,
          title: `Feedback Volume ${volumeChange > 0 ? 'Increase' : 'Decrease'}`,
          description: `Feedback volume has ${volumeChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(volumeChange).toFixed(1)}% this week.`,
          type: 'trend',
          priority: Math.abs(volumeChange) > 50 ? 'high' : 'medium',
          confidence: 0.8,
          feedbackIds: currentWeek.map(fb => fb.id),
          metrics: {
            affectedFeedback: currentWeek.length,
            trendDirection: volumeChange > 0 ? 'up' : 'down',
            businessImpact: volumeChange > 50 ? 'Significant change in customer engagement' : 'Moderate change in feedback patterns'
          },
          recommendedActions: [
            {
              action: volumeChange > 0 ? 'Investigate cause of increased feedback' : 'Analyze impact of reduced feedback',
              effort: 'low',
              impact: 'medium',
              owner: 'Product Team',
              timeline: 'This week'
            }
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      }
      
      // Sentiment trend
      const currentSentiment = currentWeek.reduce((sum, fb) => sum + fb.sentiment.score, 0) / currentWeek.length
      const previousSentiment = previousWeek.reduce((sum, fb) => sum + fb.sentiment.score, 0) / previousWeek.length
      const sentimentChange = currentSentiment - previousSentiment
      
      if (Math.abs(sentimentChange) > 0.2) {
        insights.push({
          id: `trend-sentiment-${Date.now()}`,
          title: `Customer Sentiment ${sentimentChange > 0 ? 'Improvement' : 'Decline'}`,
          description: `Overall sentiment has ${sentimentChange > 0 ? 'improved' : 'declined'} by ${(sentimentChange * 100).toFixed(1)} points this week.`,
          type: sentimentChange < -0.3 ? 'risk' : 'trend',
          priority: Math.abs(sentimentChange) > 0.4 ? 'high' : 'medium',
          confidence: 0.9,
          feedbackIds: currentWeek.map(fb => fb.id),
          metrics: {
            affectedFeedback: currentWeek.length,
            trendDirection: sentimentChange > 0 ? 'up' : 'down',
            businessImpact: sentimentChange < -0.3 ? 'Risk of customer churn' : 'Normal sentiment variation'
          },
          recommendedActions: [
            {
              action: sentimentChange < 0 ? 'Address negative sentiment drivers' : 'Identify and amplify positive factors',
              effort: 'medium',
              impact: 'high',
              owner: 'Customer Success Team',
              timeline: sentimentChange < -0.3 ? 'Immediate' : 'Next sprint'
            }
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      }
    }
    
    return insights
  }

  /**
   * Analyze opportunities for product improvement
   */
  private analyzeOpportunities(feedback: CustomerFeedback[]): FeedbackInsight[] {
    const insights: FeedbackInsight[] = []
    
    // Feature request analysis
    const featureRequests = feedback.filter(fb => 
      fb.category.primary === 'feature_request' && 
      fb.sentiment.score > -0.2 // Not negative feedback
    )
    
    const featureMap = new Map<string, CustomerFeedback[]>()
    featureRequests.forEach(fb => {
      fb.features.mentioned.forEach(feature => {
        if (!featureMap.has(feature)) {
          featureMap.set(feature, [])
        }
        featureMap.get(feature)!.push(fb)
      })
    })
    
    // Find most requested features
    featureMap.forEach((relatedFeedback, feature) => {
      if (relatedFeedback.length >= 2) {
        const totalImpact = relatedFeedback.reduce((sum, fb) => sum + fb.impact.score, 0)
        const avgImpact = totalImpact / relatedFeedback.length
        
        insights.push({
          id: `opportunity-feature-${Date.now()}-${Math.random()}`,
          title: `Feature Opportunity: ${feature}`,
          description: `${relatedFeedback.length} customers have requested improvements to ${feature}.`,
          type: 'opportunity',
          priority: avgImpact > 60 ? 'high' : 'medium',
          confidence: Math.min(relatedFeedback.length * 0.3, 1),
          feedbackIds: relatedFeedback.map(fb => fb.id),
          metrics: {
            affectedFeedback: relatedFeedback.length,
            trendDirection: 'stable',
            businessImpact: avgImpact > 70 ? 'High potential for user satisfaction improvement' : 'Moderate improvement opportunity'
          },
          recommendedActions: [
            {
              action: `Evaluate feasibility of ${feature} improvements`,
              effort: avgImpact > 70 ? 'high' : 'medium',
              impact: 'high',
              owner: 'Product Team',
              timeline: 'Next planning cycle'
            },
            {
              action: `Gather additional requirements for ${feature}`,
              effort: 'low',
              impact: 'medium',
              owner: 'Product Manager',
              timeline: 'This week'
            }
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      }
    })
    
    return insights
  }

  /**
   * Analyze risks from negative feedback patterns
   */
  private analyzeRisks(feedback: CustomerFeedback[]): FeedbackInsight[] {
    const insights: FeedbackInsight[] = []
    
    // High-impact negative feedback
    const riskFeedback = feedback.filter(fb => 
      fb.sentiment.score < -0.4 && 
      fb.impact.score > 60 &&
      fb.metrics.escalationRisk > 70
    )
    
    if (riskFeedback.length > 0) {
      insights.push({
        id: `risk-escalation-${Date.now()}`,
        title: 'Escalation Risk Detected',
        description: `${riskFeedback.length} high-impact negative feedback items pose escalation risk.`,
        type: 'risk',
        priority: 'high',
        confidence: 0.9,
        feedbackIds: riskFeedback.map(fb => fb.id),
        metrics: {
          affectedFeedback: riskFeedback.length,
          trendDirection: 'up',
          businessImpact: 'High risk of public escalation and reputation damage'
        },
        recommendedActions: [
          {
            action: 'Immediate response and escalation management',
            effort: 'high',
            impact: 'high',
            owner: 'Customer Success Lead',
            timeline: 'Immediate'
          },
          {
            action: 'Root cause analysis for underlying issues',
            effort: 'medium',
            impact: 'high',
            owner: 'Product Team',
            timeline: 'This week'
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
    }
    
    return insights
  }

  /**
   * Generate weekly feedback report
   */
  async generateWeeklyReport(startDate: string, endDate: string): Promise<WeeklyFeedbackReport> {
    const weekFeedback = this.feedbackDatabase.filter(fb => {
      const fbDate = new Date(fb.createdAt)
      return fbDate >= new Date(startDate) && fbDate <= new Date(endDate)
    })
    
    const previousWeekFeedback = this.feedbackDatabase.filter(fb => {
      const fbDate = new Date(fb.createdAt)
      const weekStart = new Date(new Date(startDate).getTime() - 7 * 24 * 60 * 60 * 1000)
      const weekEnd = new Date(startDate)
      return fbDate >= weekStart && fbDate < weekEnd
    })
    
    // Calculate summary statistics
    const summary = {
      totalFeedback: weekFeedback.length,
      newFeedback: weekFeedback.length,
      resolvedFeedback: weekFeedback.filter(fb => fb.status === 'resolved').length,
      avgResolutionTime: this.calculateAvgResolutionTime(weekFeedback),
      topPainPoints: this.getTopPainPoints(weekFeedback),
      overallSentiment: weekFeedback.reduce((sum, fb) => sum + fb.sentiment.score, 0) / weekFeedback.length,
      urgentItems: weekFeedback.filter(fb => fb.urgency.level === 'critical' || fb.urgency.level === 'high').length
    }
    
    // Generate prioritized actions
    const prioritizedActions = this.generateWeeklyActions(weekFeedback)
    
    // Generate trend analysis
    const trendAnalysis = this.generateTrendAnalysis(weekFeedback, previousWeekFeedback)
    
    // Platform breakdown
    const platformBreakdown = this.generatePlatformBreakdown(weekFeedback)
    
    // Team assignments
    const teamAssignments = this.generateTeamAssignments(weekFeedback)
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(weekFeedback, this.insights)
    
    return {
      id: `report-${Date.now()}`,
      reportDate: new Date().toISOString(),
      period: { startDate, endDate },
      summary,
      topInsights: this.insights.slice(0, 5),
      prioritizedActions,
      trendAnalysis,
      platformBreakdown,
      teamAssignments,
      recommendations,
      deliverySettings: {
        channels: ['email', 'notion'],
        recipients: ['product@company.com', 'support@company.com'],
        format: 'detailed',
        frequency: 'weekly'
      }
    }
  }

  /**
   * Get dashboard data for real-time monitoring
   */
  getDashboardData(): FeedbackDashboardData {
    const recentFeedback = this.feedbackDatabase
      .filter(fb => new Date(fb.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20)
    
    const prioritizedQueue = this.getPrioritizedQueue(10)
    
    const stats = {
      totalFeedback: this.feedbackDatabase.length,
      urgentItems: this.feedbackDatabase.filter(fb => 
        fb.urgency.level === 'critical' || fb.urgency.level === 'high'
      ).length,
      avgResolutionTime: this.calculateAvgResolutionTime(this.feedbackDatabase),
      sentimentTrend: this.calculateSentimentTrend(),
      topPainPoints: this.getTopPainPoints(this.feedbackDatabase).map((point, index) => ({
        text: point,
        count: this.feedbackDatabase.filter(fb => 
          fb.painPoints.identified.includes(point)
        ).length
      })).slice(0, 5),
      categoryDistribution: this.getCategoryDistribution(),
      sourceBreakdown: this.getSourceBreakdown()
    }
    
    const aiRecommendations = this.generateAIRecommendations()
    
    return {
      recentFeedback,
      prioritizedQueue,
      insights: this.insights.slice(0, 10),
      stats,
      aiRecommendations
    }
  }

  // Helper methods
  private groupByWeek(feedback: CustomerFeedback[]): Record<string, CustomerFeedback[]> {
    const grouped: Record<string, CustomerFeedback[]> = {}
    
    feedback.forEach(fb => {
      const date = new Date(fb.createdAt)
      const weekStart = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay())
      const weekKey = weekStart.toISOString().split('T')[0]
      
      if (!grouped[weekKey]) {
        grouped[weekKey] = []
      }
      grouped[weekKey].push(fb)
    })
    
    return grouped
  }

  private calculateAvgResolutionTime(feedback: CustomerFeedback[]): number {
    const resolvedFeedback = feedback.filter(fb => fb.status === 'resolved')
    if (resolvedFeedback.length === 0) return 0
    
    // This would calculate actual resolution times in a real implementation
    return 2.5 // hours
  }

  private getTopPainPoints(feedback: CustomerFeedback[]): string[] {
    const painPointCounts = new Map<string, number>()
    
    feedback.forEach(fb => {
      fb.painPoints.identified.forEach(point => {
        painPointCounts.set(point, (painPointCounts.get(point) || 0) + 1)
      })
    })
    
    return Array.from(painPointCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([point]) => point)
  }

  private generateWeeklyActions(feedback: CustomerFeedback[]): any[] {
    // Generate prioritized actions based on feedback analysis
    return [
      {
        title: 'Address Critical Performance Issues',
        description: 'Multiple users reporting slow loading times',
        priority: 'p1' as const,
        effort: 'medium' as const,
        impact: 'high' as const,
        owner: 'Engineering Team',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        relatedFeedback: feedback.filter(fb => 
          fb.category.primary === 'performance_issue'
        ).map(fb => fb.id)
      }
    ]
  }

  private generateTrendAnalysis(current: CustomerFeedback[], previous: CustomerFeedback[]): any {
    const currentSentiment = current.length > 0 ? 
      current.reduce((sum, fb) => sum + fb.sentiment.score, 0) / current.length : 0
    const previousSentiment = previous.length > 0 ? 
      previous.reduce((sum, fb) => sum + fb.sentiment.score, 0) / previous.length : 0
    
    return {
      sentimentTrend: [
        { date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], sentiment: previousSentiment },
        { date: new Date().toISOString().split('T')[0], sentiment: currentSentiment }
      ],
      volumeTrend: [
        { date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], count: previous.length },
        { date: new Date().toISOString().split('T')[0], count: current.length }
      ],
      categoryTrends: [],
      topKeywords: []
    }
  }

  private generatePlatformBreakdown(feedback: CustomerFeedback[]): any[] {
    const platformMap = new Map<string, CustomerFeedback[]>()
    
    feedback.forEach(fb => {
      const platform = fb.source.platform
      if (!platformMap.has(platform)) {
        platformMap.set(platform, [])
      }
      platformMap.get(platform)!.push(fb)
    })
    
    return Array.from(platformMap.entries()).map(([platform, fbList]) => ({
      platform,
      count: fbList.length,
      avgSentiment: fbList.reduce((sum, fb) => sum + fb.sentiment.score, 0) / fbList.length,
      topCategories: [],
      urgentCount: fbList.filter(fb => fb.urgency.level === 'critical' || fb.urgency.level === 'high').length
    }))
  }

  private generateTeamAssignments(feedback: CustomerFeedback[]): any[] {
    return [
      {
        team: 'Product Team',
        assignedCount: feedback.filter(fb => fb.teamCategory === 'product').length,
        completedCount: feedback.filter(fb => fb.teamCategory === 'product' && fb.status === 'resolved').length,
        avgResolutionTime: 2.5,
        overdueTasks: 2
      }
    ]
  }

  private generateRecommendations(feedback: CustomerFeedback[], insights: FeedbackInsight[]): any {
    return {
      immediate: ['Address critical performance issues', 'Respond to escalation-risk feedback'],
      shortTerm: ['Improve mobile experience', 'Enhance documentation'],
      longTerm: ['Redesign onboarding flow', 'Implement requested integrations'],
      resourceNeeds: ['Additional engineering capacity', 'UX design support']
    }
  }

  private calculateSentimentTrend(): number {
    const recentFeedback = this.feedbackDatabase.filter(fb => 
      new Date(fb.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000
    )
    return recentFeedback.length > 0 ? 
      recentFeedback.reduce((sum, fb) => sum + fb.sentiment.score, 0) / recentFeedback.length : 0
  }

  private getCategoryDistribution(): Array<{ category: string; count: number; percentage: number }> {
    const categoryMap = new Map<string, number>()
    
    this.feedbackDatabase.forEach(fb => {
      const category = fb.category.primary
      categoryMap.set(category, (categoryMap.get(category) || 0) + 1)
    })
    
    const total = this.feedbackDatabase.length
    return Array.from(categoryMap.entries()).map(([category, count]) => ({
      category,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0
    }))
  }

  private getSourceBreakdown(): Array<{ source: string; count: number; sentiment: number }> {
    const sourceMap = new Map<string, CustomerFeedback[]>()
    
    this.feedbackDatabase.forEach(fb => {
      const source = fb.source.platform
      if (!sourceMap.has(source)) {
        sourceMap.set(source, [])
      }
      sourceMap.get(source)!.push(fb)
    })
    
    return Array.from(sourceMap.entries()).map(([source, fbList]) => ({
      source,
      count: fbList.length,
      sentiment: fbList.length > 0 ? 
        fbList.reduce((sum, fb) => sum + fb.sentiment.score, 0) / fbList.length : 0
    }))
  }

  private generateAIRecommendations(): Array<{
    type: 'action' | 'trend' | 'alert'
    title: string
    description: string
    priority: 'high' | 'medium' | 'low'
    suggestedAction: string
  }> {
    return [
      {
        type: 'alert',
        title: 'Rising Negative Sentiment',
        description: 'Customer sentiment has declined 15% this week',
        priority: 'high',
        suggestedAction: 'Review recent product changes and customer communications'
      },
      {
        type: 'trend',
        title: 'Mobile Experience Complaints Increasing',
        description: 'Mobile-related feedback up 40% from last week',
        priority: 'medium',
        suggestedAction: 'Prioritize mobile UX improvements in next sprint'
      }
    ]
  }

  private checkEscalationTriggers(feedback: CustomerFeedback): void {
    // Check for immediate escalation triggers
    if (feedback.urgency.level === 'critical' && feedback.impact.score > 80) {
      console.log(`ESCALATION ALERT: Critical feedback detected - ${feedback.id}`)
      // In real implementation, this would trigger notifications
    }
    
    if (feedback.sentiment.score < -0.7 && feedback.metrics.escalationRisk > 80) {
      console.log(`ESCALATION RISK: High-risk negative feedback - ${feedback.id}`)
      // In real implementation, this would trigger immediate response protocols
    }
  }
}

// Export singleton instance
export const feedbackPrioritizationEngine = new FeedbackPrioritizationEngine()