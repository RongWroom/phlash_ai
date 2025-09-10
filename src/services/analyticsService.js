/**
 * Analytics Service
 * Tracks user interactions, conversion metrics, and provides insights
 * for continuous improvement of the VIP concierge experience
 */

class AnalyticsService {
  constructor() {
    this.events = [];
    this.metrics = new Map();
    this.funnels = new Map();
    this.experiments = new Map();
    this.initializeMetrics();
  }

  /**
   * Initialize default metrics
   */
  initializeMetrics() {
    // Core metrics
    this.metrics.set('sessions_created', 0);
    this.metrics.set('messages_processed', 0);
    this.metrics.set('bookings_completed', 0);
    this.metrics.set('bookings_cancelled', 0);
    this.metrics.set('escalations_triggered', 0);
    this.metrics.set('average_session_duration', 0);
    this.metrics.set('conversion_rate', 0);
    
    // Funnel stages
    this.funnels.set('booking_funnel', {
      stages: [
        { name: 'discovery', count: 0 },
        { name: 'qualification', count: 0 },
        { name: 'matching', count: 0 },
        { name: 'availability', count: 0 },
        { name: 'negotiation', count: 0 },
        { name: 'booking', count: 0 },
        { name: 'confirmation', count: 0 }
      ]
    });
  }

  /**
   * Track an event
   * @param {string} eventName - Name of the event
   * @param {Object} data - Event data
   * @returns {void}
   */
  async trackEvent(eventName, data = {}) {
    const event = {
      name: eventName,
      timestamp: new Date(),
      data,
      sessionId: data.sessionId,
      userId: data.userId,
      metadata: {
        userAgent: data.userAgent,
        platform: data.platform || 'web',
        version: data.version || '2.0'
      }
    };

    this.events.push(event);
    
    // Update metrics based on event
    this.updateMetrics(eventName, data);
    
    // Check for experiment tracking
    if (data.experimentId) {
      this.trackExperiment(data.experimentId, eventName, data);
    }

    // Send to analytics platform (if configured)
    await this.sendToAnalyticsPlatform(event);
    
    // Log for debugging
    console.log(`[Analytics] ${eventName}:`, data);
  }

  /**
   * Update metrics based on events
   */
  updateMetrics(eventName, data) {
    switch (eventName) {
      case 'session.created':
        this.incrementMetric('sessions_created');
        break;
      
      case 'message.processed':
        this.incrementMetric('messages_processed');
        break;
      
      case 'booking.completed':
        this.incrementMetric('bookings_completed');
        this.calculateConversionRate();
        break;
      
      case 'booking.cancelled':
        this.incrementMetric('bookings_cancelled');
        break;
      
      case 'escalation.triggered':
        this.incrementMetric('escalations_triggered');
        break;
      
      case 'state.transition':
        this.updateFunnel(data.to);
        break;
      
      default:
        // Log unhandled event types for monitoring
        console.log(`Unhandled metric event: ${eventName}`);
        break;
    }
  }

  /**
   * Track funnel progression
   */
  updateFunnel(stage) {
    const funnel = this.funnels.get('booking_funnel');
    const stageIndex = funnel.stages.findIndex(s => s.name === stage);
    
    if (stageIndex !== -1) {
      funnel.stages[stageIndex].count++;
      this.calculateFunnelConversion(funnel);
    }
  }

  /**
   * Calculate funnel conversion rates
   */
  calculateFunnelConversion(funnel) {
    for (let i = 1; i < funnel.stages.length; i++) {
      const prevStage = funnel.stages[i - 1];
      const currStage = funnel.stages[i];
      
      if (prevStage.count > 0) {
        currStage.conversionRate = (currStage.count / prevStage.count) * 100;
      }
    }
  }

  /**
   * Track user behavior patterns
   */
  async trackUserBehavior(userId, behavior) {
    return this.trackEvent('user.behavior', {
      userId,
      behavior,
      timestamp: new Date()
    });
  }

  /**
   * Track conversion events
   */
  async trackConversion(type, data) {
    return this.trackEvent(`conversion.${type}`, {
      ...data,
      conversionType: type,
      value: data.value || 0
    });
  }

  /**
   * Track errors and issues
   */
  async trackError(error, context) {
    return this.trackEvent('error.occurred', {
      error: {
        message: error.message,
        stack: error.stack,
        code: error.code
      },
      context,
      severity: this.calculateErrorSeverity(error)
    });
  }

  /**
   * Track performance metrics
   */
  async trackPerformance(metric, value, unit = 'ms') {
    return this.trackEvent('performance.metric', {
      metric,
      value,
      unit,
      timestamp: new Date()
    });
  }

  /**
   * A/B Testing support
   */
  async trackExperiment(experimentId, variant, data) {
    if (!this.experiments.has(experimentId)) {
      this.experiments.set(experimentId, {
        variants: new Map(),
        startTime: new Date()
      });
    }
    
    const experiment = this.experiments.get(experimentId);
    if (!experiment.variants.has(variant)) {
      experiment.variants.set(variant, {
        impressions: 0,
        conversions: 0,
        revenue: 0
      });
    }
    
    const variantData = experiment.variants.get(variant);
    variantData.impressions++;
    
    if (data.converted) {
      variantData.conversions++;
      variantData.revenue += data.revenue || 0;
    }
    
    return this.calculateExperimentResults(experimentId);
  }

  /**
   * Calculate experiment results
   */
  calculateExperimentResults(experimentId) {
    const experiment = this.experiments.get(experimentId);
    const results = {
      experimentId,
      duration: Date.now() - experiment.startTime,
      variants: []
    };
    
    experiment.variants.forEach((data, variant) => {
      results.variants.push({
        variant,
        impressions: data.impressions,
        conversions: data.conversions,
        conversionRate: (data.conversions / data.impressions) * 100,
        revenue: data.revenue,
        revenuePerUser: data.revenue / data.impressions
      });
    });
    
    return results;
  }

  /**
   * Get analytics dashboard data
   */
  async getDashboardData() {
    return {
      metrics: Object.fromEntries(this.metrics),
      funnel: Object.fromEntries(this.funnels),
      recentEvents: this.events.slice(-100),
      experiments: await this.getExperimentResults(),
      insights: await this.generateInsights()
    };
  }

  /**
   * Generate insights from analytics data
   */
  async generateInsights() {
    const insights = [];
    
    // Conversion rate insight
    const conversionRate = this.metrics.get('conversion_rate');
    if (conversionRate < 10) {
      insights.push({
        type: 'warning',
        category: 'conversion',
        message: 'Low conversion rate detected. Consider optimizing the booking funnel.',
        value: conversionRate,
        recommendations: [
          'Simplify the discovery process',
          'Provide clearer pricing information',
          'Add social proof and testimonials'
        ]
      });
    }
    
    // Escalation rate insight
    const escalationRate = this.calculateEscalationRate();
    if (escalationRate > 15) {
      insights.push({
        type: 'warning',
        category: 'escalation',
        message: 'High escalation rate. Review common escalation triggers.',
        value: escalationRate,
        recommendations: [
          'Improve AI response quality',
          'Add more self-service options',
          'Enhance error handling'
        ]
      });
    }
    
    // Funnel drop-off insights
    const dropOffPoints = this.identifyDropOffPoints();
    dropOffPoints.forEach(point => {
      insights.push({
        type: 'info',
        category: 'funnel',
        message: `Significant drop-off at ${point.stage}`,
        value: point.dropOffRate,
        recommendations: point.recommendations
      });
    });
    
    return insights;
  }

  /**
   * Identify funnel drop-off points
   */
  identifyDropOffPoints() {
    const funnel = this.funnels.get('booking_funnel');
    const dropOffPoints = [];
    
    for (let i = 1; i < funnel.stages.length; i++) {
      const conversionRate = funnel.stages[i].conversionRate || 0;
      
      if (conversionRate < 70) {
        dropOffPoints.push({
          stage: funnel.stages[i].name,
          dropOffRate: 100 - conversionRate,
          recommendations: this.getStageRecommendations(funnel.stages[i].name)
        });
      }
    }
    
    return dropOffPoints;
  }

  /**
   * Get recommendations for improving a specific stage
   */
  getStageRecommendations(stage) {
    const recommendations = {
      qualification: [
        'Provide clearer budget guidelines',
        'Offer budget calculator tool',
        'Show example packages'
      ],
      matching: [
        'Expand photographer database',
        'Improve matching algorithm',
        'Add more filter options'
      ],
      availability: [
        'Implement real-time availability',
        'Offer alternative dates proactively',
        'Add waitlist functionality'
      ],
      negotiation: [
        'Provide more flexible pricing options',
        'Add package customization',
        'Improve price transparency'
      ],
      booking: [
        'Simplify payment process',
        'Add more payment methods',
        'Provide payment plan options'
      ]
    };
    
    return recommendations[stage] || ['Review user feedback', 'Conduct user testing'];
  }

  /**
   * Calculate key metrics
   */
  calculateConversionRate() {
    const sessions = this.metrics.get('sessions_created');
    const bookings = this.metrics.get('bookings_completed');
    
    if (sessions > 0) {
      const rate = (bookings / sessions) * 100;
      this.metrics.set('conversion_rate', rate.toFixed(2));
    }
  }

  calculateEscalationRate() {
    const sessions = this.metrics.get('sessions_created');
    const escalations = this.metrics.get('escalations_triggered');
    
    if (sessions > 0) {
      return (escalations / sessions) * 100;
    }
    return 0;
  }

  calculateErrorSeverity(error) {
    if (error.code === 'CRITICAL_ERROR') return 'critical';
    if (error.code === 'PAYMENT_ERROR') return 'high';
    if (error.code === 'VALIDATION_ERROR') return 'medium';
    return 'low';
  }

  /**
   * Helper methods
   */
  incrementMetric(metric, value = 1) {
    const current = this.metrics.get(metric) || 0;
    this.metrics.set(metric, current + value);
  }

  async getExperimentResults() {
    const results = [];
    
    this.experiments.forEach((experiment, id) => {
      results.push(this.calculateExperimentResults(id));
    });
    
    return results;
  }

  /**
   * Send events to external analytics platform
   */
  async sendToAnalyticsPlatform(event) {
    // Integration with Google Analytics, Mixpanel, Segment, etc.
    // This is a placeholder for actual implementation
    let endpoint = null;
    // Prefer Vite env if available (browser build)
    try {
      // Accessing import.meta directly can throw in some environments
      endpoint = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_ANALYTICS_ENDPOINT) ? import.meta.env.VITE_ANALYTICS_ENDPOINT : null;
    } catch (_) {
      endpoint = null;
    }
    // Fallback to process.env when running in Node or tests
    if (!endpoint && typeof process !== 'undefined' && process.env && process.env.ANALYTICS_ENDPOINT) {
      endpoint = process.env.ANALYTICS_ENDPOINT;
    }
    if (endpoint) {
      try {
        // await fetch(endpoint, {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(event)
        // });
      } catch (error) {
        console.error('Failed to send analytics event:', error);
      }
    }
  }

  /**
   * Generate reports
   */
  async generateReport(type, dateRange) {
    const report = {
      type,
      dateRange,
      generatedAt: new Date(),
      data: {}
    };
    
    switch (type) {
      case 'daily':
        report.data = await this.generateDailyReport(dateRange);
        break;
      
      case 'weekly':
        report.data = await this.generateWeeklyReport(dateRange);
        break;
      
      case 'monthly':
        report.data = await this.generateMonthlyReport(dateRange);
        break;
      
      case 'custom':
        report.data = await this.generateCustomReport(dateRange);
        break;
      
      default:
        console.warn(`Unknown report type: ${type}`);
        report.data = {};
        break;
    }
    
    return report;
  }

  async generateDailyReport(date) {
    const dayEvents = this.events.filter(e => {
      const eventDate = new Date(e.timestamp);
      return eventDate.toDateString() === date.toDateString();
    });
    
    return {
      totalEvents: dayEvents.length,
      uniqueUsers: new Set(dayEvents.map(e => e.userId)).size,
      topEvents: this.getTopEvents(dayEvents),
      metrics: Object.fromEntries(this.metrics)
    };
  }

  async generateWeeklyReport(weekStart) {
    // Implementation for weekly report
    return {};
  }

  async generateMonthlyReport(month) {
    // Implementation for monthly report
    return {};
  }

  async generateCustomReport(dateRange) {
    // Implementation for custom date range report
    return {};
  }

  getTopEvents(events) {
    const eventCounts = {};
    
    events.forEach(event => {
      eventCounts[event.name] = (eventCounts[event.name] || 0) + 1;
    });
    
    return Object.entries(eventCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();
