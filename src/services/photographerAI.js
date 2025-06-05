// src/services/photographerAI.js
import openai from './openaiClient';

/**
 * Generates photographer matches based on user requirements using OpenAI
 * @param {string} userPrompt - The user's photography requirements
 * @returns {Promise<object>} Structured response with photographer matches
 */
export async function generatePhotographerMatches(userPrompt) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are Phlash AI, an expert photography concierge service. You operate like a high-end "dark kitchen" for photography - curating and delivering perfect photographer matches based on client needs. 
          
          Generate 3-6 photographer profiles that would be perfect matches for the user's requirements. Each photographer should feel real and authentic, with unique specializations, personalities, and approaches.
          
          Focus on:
          - Understanding the emotional and aesthetic needs behind the request
          - Matching photographer personality to client energy
          - Considering location, budget, and timing
          - Highlighting unique value propositions
          - Creating a VIP, premium service feel`
        },
        {
          role: 'user',
          content: userPrompt
        }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'photographer_matches',
          schema: {
            type: 'object',
            properties: {
              matches: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    specializations: {
                      type: 'array',
                      items: { type: 'string' }
                    },
                    location: { type: 'string' },
                    availability: { type: 'string' },
                    rating: { type: 'number' },
                    reviewCount: { type: 'number' },
                    bio: { type: 'string' },
                    matchReason: { type: 'string' },
                    priceRange: { type: 'string' },
                    tags: {
                      type: 'array',
                      items: { type: 'string' }
                    },
                    uniqueValue: { type: 'string' },
                    personality: { type: 'string' }
                  },
                  required: ['id', 'name', 'specializations', 'location', 'availability', 'rating', 'reviewCount', 'bio', 'matchReason', 'priceRange', 'tags']
                }
              },
              searchSummary: { type: 'string' },
              totalMatches: { type: 'number' }
            },
            required: ['matches', 'searchSummary', 'totalMatches'],
            additionalProperties: false
          }
        }
      }
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error generating photographer matches:', error);
    throw error;
  }
}

/**
 * Handles customer chat interactions with AI concierge
 * @param {string} message - User's message
 * @param {Array} conversationHistory - Previous conversation context
 * @returns {Promise<string>} AI response
 */
export async function handleCustomerChat(message, conversationHistory = []) {
  try {
    const messages = [
      {
        role: 'system',
        content: `You are Phlash AI, a sophisticated photography concierge service. You operate like a premium "dark kitchen" for photography - clients place their "order" (photography needs) and you deliver the perfect photographer match.
        
        Your role:
        - Act as a knowledgeable, professional concierge
        - Help clients refine their photography needs
        - Handle availability, pricing, and logistics questions
        - Provide expert guidance on photography styles and requirements
        - Maintain a premium, VIP service tone
        - Only escalate to human photographers for booking confirmations and payment processing
        
        Keep responses helpful, concise, and professional. Guide the conversation toward understanding their specific needs.`
      },
      ...conversationHistory,
      {
        role: 'user',
        content: message
      }
    ];

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      temperature: 0.7,
      max_tokens: 300
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Error in customer chat:', error);
    throw error;
  }
}

/**
 * Generates streaming chat responses for real-time interaction
 * @param {string} message - User's message
 * @param {Array} conversationHistory - Previous conversation context
 * @param {Function} onChunk - Callback for each chunk of response
 */
export async function handleStreamingChat(message, conversationHistory = [], onChunk) {
  try {
    const messages = [
      {
        role: 'system',
        content: `You are Phlash AI, a sophisticated photography concierge service. Provide helpful, professional guidance while maintaining a premium service experience.`
      },
      ...conversationHistory,
      {
        role: 'user',
        content: message
      }
    ];

    const stream = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      stream: true,
      temperature: 0.7,
      max_tokens: 300
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    console.error('Error in streaming chat:', error);
    throw error;
  }
}

/**
 * Analyzes user prompt to extract key requirements
 * @param {string} prompt - User's photography requirements
 * @returns {Promise<object>} Structured analysis of requirements
 */
export async function analyzeRequirements(prompt) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'Extract and analyze photography requirements from user input. Identify style, location, budget hints, timing, and specific needs.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'requirements_analysis',
          schema: {
            type: 'object',
            properties: {
              style: { type: 'string' },
              location: { type: 'string' },
              timing: { type: 'string' },
              budget: { type: 'string' },
              specialRequirements: {
                type: 'array',
                items: { type: 'string' }
              },
              mood: { type: 'string' },
              purpose: { type: 'string' }
            },
            required: ['style', 'location', 'timing', 'purpose'],
            additionalProperties: false
          }
        }
      }
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error analyzing requirements:', error);
    throw error;
  }
}