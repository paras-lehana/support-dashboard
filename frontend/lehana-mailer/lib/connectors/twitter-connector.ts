import { TWITTER_CONFIG } from '../social-media-config'

export interface TwitterMention {
  id: string
  text: string
  author: {
    id: string
    username: string
    name: string
    profile_image_url?: string
    verified?: boolean
    followers_count?: number
  }
  created_at: string
  public_metrics: {
    retweet_count: number
    like_count: number
    reply_count: number
    quote_count: number
  }
  context_annotations?: Array<{
    domain: {
      id: string
      name: string
      description: string
    }
    entity: {
      id: string
      name: string
      description: string
    }
  }>
  referenced_tweets?: Array<{
    type: 'replied_to' | 'quoted' | 'retweeted'
    id: string
  }>
  conversation_id: string
  in_reply_to_user_id?: string
  sentiment?: {
    score: number
    label: 'positive' | 'negative' | 'neutral'
    confidence: number
  }
}

export interface TwitterSearchParams {
  query: string
  maxResults?: number
  tweetFields?: string[]
  userFields?: string[]
  expansions?: string[]
  startTime?: string
  endTime?: string
}

/**
 * Twitter API Connector for Customer Feedback Collection
 * 
 * This class provides methods to fetch mentions, replies, and direct messages
 * from Twitter for customer feedback analysis. It handles rate limiting,
 * authentication, and data normalization.
 * 
 * Features:
 * - Fetch brand mentions and hashtag conversations
 * - Collect replies to company tweets
 * - Retrieve direct messages for customer support
 * - Real-time sentiment analysis integration
 * - Rate limiting and error handling
 * 
 * Setup Required:
 * 1. Create Twitter Developer Account
 * 2. Set up Twitter App with appropriate permissions
 * 3. Configure environment variables in .env:
 *    - TWITTER_API_KEY
 *    - TWITTER_API_SECRET
 *    - TWITTER_ACCESS_TOKEN
 *    - TWITTER_ACCESS_TOKEN_SECRET
 *    - TWITTER_BEARER_TOKEN
 */
export class TwitterConnector {
  private readonly config = TWITTER_CONFIG
  private lastRequestTime = 0
  private requestCount = 0
  private readonly rateLimitWindow = this.config.RATE_LIMIT.WINDOW_MINUTES * 60 * 1000

  constructor() {
    this.validateConfig()
  }

  private validateConfig(): void {
    const requiredFields = ['API_KEY', 'API_SECRET', 'BEARER_TOKEN']
    const missingFields = requiredFields.filter(field => !this.config[field as keyof typeof this.config])
    
    if (missingFields.length > 0) {
      console.warn(`Twitter API: Missing configuration for ${missingFields.join(', ')}`)
    }
  }

  private async enforceRateLimit(): Promise<void> {
    const now = Date.now()
    
    // Reset counter if window has passed
    if (now - this.lastRequestTime > this.rateLimitWindow) {
      this.requestCount = 0
      this.lastRequestTime = now
    }
    
    if (this.requestCount >= this.config.RATE_LIMIT.REQUESTS_PER_WINDOW) {
      const waitTime = this.rateLimitWindow - (now - this.lastRequestTime)
      console.log(`Rate limit reached. Waiting ${waitTime}ms`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      this.requestCount = 0
      this.lastRequestTime = Date.now()
    }
    
    this.requestCount++
  }

  private getHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.config.BEARER_TOKEN}`,
      'Content-Type': 'application/json',
    }
  }

  /**
   * Search for tweets mentioning your brand or specific keywords
   * 
   * @param params Search parameters including query, filters, and pagination
   * @returns Array of Twitter mentions with metadata
   */
  async searchMentions(params: TwitterSearchParams): Promise<TwitterMention[]> {
    await this.enforceRateLimit()

    const searchParams = new URLSearchParams({
      query: params.query,
      max_results: (params.maxResults || 100).toString(),
      'tweet.fields': (params.tweetFields || [
        'created_at',
        'public_metrics',
        'context_annotations',
        'conversation_id',
        'in_reply_to_user_id',
        'referenced_tweets'
      ]).join(','),
      'user.fields': (params.userFields || [
        'username',
        'name',
        'profile_image_url',
        'verified',
        'public_metrics'
      ]).join(','),
      'expansions': (params.expansions || ['author_id']).join(',')
    })

    if (params.startTime) searchParams.append('start_time', params.startTime)
    if (params.endTime) searchParams.append('end_time', params.endTime)

    try {
      const response = await fetch(
        `${this.config.API_BASE_URL}/tweets/search/recent?${searchParams}`,
        {
          method: 'GET',
          headers: this.getHeaders(),
        }
      )

      if (!response.ok) {
        throw new Error(`Twitter API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      return this.normalizeTweetData(data)
    } catch (error) {
      console.error('Error fetching Twitter mentions:', error)
      throw error
    }
  }

  /**
   * Get replies to specific tweets (useful for customer service interactions)
   * 
   * @param conversationId The conversation ID to fetch replies for
   * @returns Array of reply tweets
   */
  async getConversationReplies(conversationId: string): Promise<TwitterMention[]> {
    return this.searchMentions({
      query: `conversation_id:${conversationId}`,
      maxResults: 100,
      tweetFields: ['created_at', 'public_metrics', 'conversation_id', 'in_reply_to_user_id']
    })
  }

  /**
   * Get mentions of specific hashtags related to your product
   * 
   * @param hashtags Array of hashtags to monitor (without #)
   * @param since Date to start search from (ISO string)
   * @returns Array of hashtag mentions
   */
  async getHashtagMentions(hashtags: string[], since?: string): Promise<TwitterMention[]> {
    const hashtagQuery = hashtags.map(tag => `#${tag}`).join(' OR ')
    
    return this.searchMentions({
      query: `(${hashtagQuery}) -is:retweet`,
      maxResults: 100,
      startTime: since,
      tweetFields: [
        'created_at',
        'public_metrics',
        'context_annotations',
        'conversation_id'
      ]
    })
  }

  /**
   * Monitor brand mentions and customer feedback
   * 
   * @param brandTerms Array of brand terms to monitor
   * @param excludeTerms Array of terms to exclude from results
   * @returns Array of brand mentions
   */
  async getBrandMentions(brandTerms: string[], excludeTerms: string[] = []): Promise<TwitterMention[]> {
    let query = `(${brandTerms.join(' OR ')}) -is:retweet`
    
    if (excludeTerms.length > 0) {
      query += ` -(${excludeTerms.join(' OR ')})`
    }

    return this.searchMentions({
      query,
      maxResults: 100,
      tweetFields: [
        'created_at',
        'public_metrics',
        'context_annotations',
        'conversation_id',
        'referenced_tweets'
      ]
    })
  }

  /**
   * Normalize Twitter API response data into our standard format
   * 
   * @param apiResponse Raw Twitter API response
   * @returns Normalized array of TwitterMention objects
   */
  private normalizeTweetData(apiResponse: any): TwitterMention[] {
    if (!apiResponse.data || !Array.isArray(apiResponse.data)) {
      return []
    }

    const users = apiResponse.includes?.users || []
    const userMap = new Map(users.map((user: any) => [user.id, user]))

    return apiResponse.data.map((tweet: any) => {
      const author = userMap.get(tweet.author_id) || { id: tweet.author_id }
      
      return {
        id: tweet.id,
        text: tweet.text,
        author: {
          id: author.id,
          username: author.username || '',
          name: author.name || '',
          profile_image_url: author.profile_image_url,
          verified: author.verified,
          followers_count: author.public_metrics?.followers_count
        },
        created_at: tweet.created_at,
        public_metrics: tweet.public_metrics || {
          retweet_count: 0,
          like_count: 0,
          reply_count: 0,
          quote_count: 0
        },
        context_annotations: tweet.context_annotations,
        referenced_tweets: tweet.referenced_tweets,
        conversation_id: tweet.conversation_id,
        in_reply_to_user_id: tweet.in_reply_to_user_id
      } as TwitterMention
    })
  }

  /**
   * Get Twitter analytics for engagement metrics
   * 
   * @param tweetIds Array of tweet IDs to get analytics for
   * @returns Analytics data for specified tweets
   */
  async getTweetAnalytics(tweetIds: string[]): Promise<any[]> {
    await this.enforceRateLimit()

    const params = new URLSearchParams({
      ids: tweetIds.join(','),
      'tweet.fields': 'public_metrics,non_public_metrics,organic_metrics'
    })

    try {
      const response = await fetch(
        `${this.config.API_BASE_URL}/tweets?${params}`,
        {
          method: 'GET',
          headers: this.getHeaders(),
        }
      )

      if (!response.ok) {
        throw new Error(`Twitter API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      return data.data || []
    } catch (error) {
      console.error('Error fetching Twitter analytics:', error)
      throw error
    }
  }

  /**
   * Check if the Twitter API is properly configured and accessible
   * 
   * @returns Promise<boolean> indicating if the API is accessible
   */
  async isConnected(): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.config.API_BASE_URL}/tweets/search/recent?query=hello&max_results=10`,
        {
          method: 'GET',
          headers: this.getHeaders(),
        }
      )
      return response.ok
    } catch {
      return false
    }
  }
}

// Export a default instance for easy use
export const twitterConnector = new TwitterConnector()