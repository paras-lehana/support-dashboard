// Twitter API Configuration
export const TWITTER_CONFIG = {
  API_KEY: process.env.TWITTER_API_KEY || '',
  API_SECRET: process.env.TWITTER_API_SECRET || '',
  ACCESS_TOKEN: process.env.TWITTER_ACCESS_TOKEN || '',
  ACCESS_TOKEN_SECRET: process.env.TWITTER_ACCESS_TOKEN_SECRET || '',
  BEARER_TOKEN: process.env.TWITTER_BEARER_TOKEN || '',
  API_BASE_URL: 'https://api.twitter.com/2',
  // Rate limiting configuration
  RATE_LIMIT: {
    REQUESTS_PER_WINDOW: 300,
    WINDOW_MINUTES: 15,
  }
}

// Facebook/Meta API Configuration
export const FACEBOOK_CONFIG = {
  APP_ID: process.env.FACEBOOK_APP_ID || '',
  APP_SECRET: process.env.FACEBOOK_APP_SECRET || '',
  ACCESS_TOKEN: process.env.FACEBOOK_ACCESS_TOKEN || '',
  PAGE_ID: process.env.FACEBOOK_PAGE_ID || '',
  API_VERSION: 'v18.0',
  API_BASE_URL: 'https://graph.facebook.com',
}

// Instagram API Configuration (via Facebook Graph API)
export const INSTAGRAM_CONFIG = {
  ACCESS_TOKEN: process.env.INSTAGRAM_ACCESS_TOKEN || '',
  BUSINESS_ACCOUNT_ID: process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID || '',
  API_VERSION: 'v18.0',
  API_BASE_URL: 'https://graph.facebook.com',
}

// LinkedIn API Configuration
export const LINKEDIN_CONFIG = {
  CLIENT_ID: process.env.LINKEDIN_CLIENT_ID || '',
  CLIENT_SECRET: process.env.LINKEDIN_CLIENT_SECRET || '',
  ACCESS_TOKEN: process.env.LINKEDIN_ACCESS_TOKEN || '',
  ORGANIZATION_ID: process.env.LINKEDIN_ORGANIZATION_ID || '',
  API_VERSION: 'v2',
  API_BASE_URL: 'https://api.linkedin.com',
}

// Reddit API Configuration
export const REDDIT_CONFIG = {
  CLIENT_ID: process.env.REDDIT_CLIENT_ID || '',
  CLIENT_SECRET: process.env.REDDIT_CLIENT_SECRET || '',
  USER_AGENT: process.env.REDDIT_USER_AGENT || 'FeedbackCollector/1.0',
  USERNAME: process.env.REDDIT_USERNAME || '',
  PASSWORD: process.env.REDDIT_PASSWORD || '',
  API_BASE_URL: 'https://oauth.reddit.com',
}

// Google Reviews API Configuration
export const GOOGLE_REVIEWS_CONFIG = {
  API_KEY: process.env.GOOGLE_PLACES_API_KEY || '',
  PLACE_ID: process.env.GOOGLE_PLACE_ID || '',
  API_BASE_URL: 'https://maps.googleapis.com/maps/api/place',
}

// Trustpilot API Configuration
export const TRUSTPILOT_CONFIG = {
  API_KEY: process.env.TRUSTPILOT_API_KEY || '',
  BUSINESS_UNIT_ID: process.env.TRUSTPILOT_BUSINESS_UNIT_ID || '',
  API_BASE_URL: 'https://api.trustpilot.com/v1',
}

// Survey Platform Configurations
export const SURVEY_CONFIGS = {
  typeform: {
    ACCESS_TOKEN: process.env.TYPEFORM_ACCESS_TOKEN || '',
    API_BASE_URL: 'https://api.typeform.com',
  },
  surveymonkey: {
    ACCESS_TOKEN: process.env.SURVEYMONKEY_ACCESS_TOKEN || '',
    API_BASE_URL: 'https://api.surveymonkey.net/v3',
  },
  googleForms: {
    API_KEY: process.env.GOOGLE_FORMS_API_KEY || '',
    API_BASE_URL: 'https://forms.googleapis.com/v1',
  }
}

// Generic Social Media Platform Configuration
export interface SocialPlatformConfig {
  name: string
  apiKey: string
  apiSecret?: string
  accessToken: string
  baseUrl: string
  rateLimit: {
    requestsPerWindow: number
    windowMinutes: number
  }
  supportedFeatures: {
    posts: boolean
    comments: boolean
    mentions: boolean
    directMessages: boolean
    reviews: boolean
  }
}

export const SOCIAL_PLATFORMS: Record<string, SocialPlatformConfig> = {
  twitter: {
    name: 'Twitter',
    apiKey: TWITTER_CONFIG.API_KEY,
    apiSecret: TWITTER_CONFIG.API_SECRET,
    accessToken: TWITTER_CONFIG.ACCESS_TOKEN,
    baseUrl: TWITTER_CONFIG.API_BASE_URL,
    rateLimit: TWITTER_CONFIG.RATE_LIMIT,
    supportedFeatures: {
      posts: true,
      comments: true,
      mentions: true,
      directMessages: true,
      reviews: false,
    }
  },
  facebook: {
    name: 'Facebook',
    apiKey: FACEBOOK_CONFIG.APP_ID,
    apiSecret: FACEBOOK_CONFIG.APP_SECRET,
    accessToken: FACEBOOK_CONFIG.ACCESS_TOKEN,
    baseUrl: FACEBOOK_CONFIG.API_BASE_URL,
    rateLimit: { requestsPerWindow: 200, windowMinutes: 60 },
    supportedFeatures: {
      posts: true,
      comments: true,
      mentions: true,
      directMessages: true,
      reviews: true,
    }
  },
  instagram: {
    name: 'Instagram',
    apiKey: INSTAGRAM_CONFIG.BUSINESS_ACCOUNT_ID,
    accessToken: INSTAGRAM_CONFIG.ACCESS_TOKEN,
    baseUrl: INSTAGRAM_CONFIG.API_BASE_URL,
    rateLimit: { requestsPerWindow: 200, windowMinutes: 60 },
    supportedFeatures: {
      posts: true,
      comments: true,
      mentions: true,
      directMessages: true,
      reviews: false,
    }
  },
  linkedin: {
    name: 'LinkedIn',
    apiKey: LINKEDIN_CONFIG.CLIENT_ID,
    apiSecret: LINKEDIN_CONFIG.CLIENT_SECRET,
    accessToken: LINKEDIN_CONFIG.ACCESS_TOKEN,
    baseUrl: LINKEDIN_CONFIG.API_BASE_URL,
    rateLimit: { requestsPerWindow: 100, windowMinutes: 15 },
    supportedFeatures: {
      posts: true,
      comments: true,
      mentions: true,
      directMessages: true,
      reviews: false,
    }
  }
}