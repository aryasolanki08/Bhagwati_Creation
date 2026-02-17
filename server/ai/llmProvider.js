const axios = require('axios');

/**
 * Modular LLM Provider
 * Supports multiple free LLM providers with easy switching
 */

class LLMProvider {
  constructor(config = {}) {
    this.provider = config.provider || process.env.AI_PROVIDER || 'ollama';
    this.model = config.model || process.env.AI_MODEL || 'llama3.2';
    this.apiKey = config.apiKey || process.env.AI_API_KEY;
    this.baseUrl = config.baseUrl || process.env.AI_BASE_URL;
    this.maxTokens = config.maxTokens || 1000;
    this.temperature = config.temperature || 0.7;
  }

  /**
   * Main method to generate completion
   */
  async generateCompletion(prompt, options = {}) {
    const provider = options.provider || this.provider;

    try {
      switch (provider.toLowerCase()) {
        case 'ollama':
          return await this.ollamaCompletion(prompt, options);
        case 'groq':
          return await this.groqCompletion(prompt, options);
        case 'huggingface':
          return await this.huggingfaceCompletion(prompt, options);
        case 'openrouter':
          return await this.openrouterCompletion(prompt, options);
        default:
          throw new Error(`Unsupported provider: ${provider}`);
      }
    } catch (error) {
      console.error('LLM Generation Error:', error.message);
      return {
        success: false,
        error: error.message,
        fallback: 'AI service temporarily unavailable. Please try again later.'
      };
    }
  }

  /**
   * Ollama (Local) - Free, runs on your machine
   */
  async ollamaCompletion(prompt, options = {}) {
    const baseUrl = this.baseUrl || 'http://localhost:11434';
    const url = `${baseUrl}/api/generate`;
    const model = options.model || this.model;

    const response = await axios.post(url, {
      model: model,
      prompt: prompt,
      stream: false,
      options: {
        temperature: options.temperature || this.temperature,
        num_predict: options.maxTokens || this.maxTokens
      }
    }, {
      timeout: 60000
    });

    return {
      success: true,
      text: response.data.response,
      provider: 'ollama',
      model: model
    };
  }

  /**
   * Groq - Free tier with fast inference
   */
  async groqCompletion(prompt, options = {}) {
    const url = 'https://api.groq.com/openai/v1/chat/completions';
    const model = options.model || 'llama-3.1-8b-instant';

    if (!this.apiKey) {
      throw new Error('Groq API key not configured');
    }

    const response = await axios.post(url, {
      model: model,
      messages: [{ role: 'user', content: prompt }],
      temperature: options.temperature || this.temperature,
      max_tokens: options.maxTokens || this.maxTokens
    }, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 60000
    });

    return {
      success: true,
      text: response.data.choices[0].message.content,
      provider: 'groq',
      model: model
    };
  }

  /**
   * HuggingFace Inference API - Free tier
   */
  async huggingfaceCompletion(prompt, options = {}) {
    const model = options.model || 'mistralai/Mistral-7B-Instruct-v0.2';
    const url = `https://api-inference.huggingface.co/models/${model}`;

    if (!this.apiKey) {
      throw new Error('HuggingFace API key not configured');
    }

    const response = await axios.post(url, {
      inputs: prompt,
      parameters: {
        max_new_tokens: options.maxTokens || this.maxTokens,
        temperature: options.temperature || this.temperature,
        return_full_text: false
      }
    }, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    return {
      success: true,
      text: response.data[0].generated_text,
      provider: 'huggingface',
      model: model
    };
  }

  /**
   * OpenRouter - Free tier models
   */
  async openrouterCompletion(prompt, options = {}) {
    const url = 'https://openrouter.ai/api/v1/chat/completions';
    const model = options.model || 'meta-llama/llama-3.2-3b-instruct:free';

    if (!this.apiKey) {
      throw new Error('OpenRouter API key not configured');
    }

    const response = await axios.post(url, {
      model: model,
      messages: [{ role: 'user', content: prompt }],
      temperature: options.temperature || this.temperature,
      max_tokens: options.maxTokens || this.maxTokens
    }, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Bhagwati Creation'
      },
      timeout: 30000
    });

    return {
      success: true,
      text: response.data.choices[0].message.content,
      provider: 'openrouter',
      model: model
    };
  }

  /**
   * Test connection to provider
   */
  async testConnection() {
    try {
      const result = await this.generateCompletion('Say "OK" if you can read this.', {
        maxTokens: 10
      });
      return result.success;
    } catch (error) {
      return false;
    }
  }
}

module.exports = LLMProvider;
