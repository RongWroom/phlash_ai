// server/services/photographerService.js

const { getJson } = require('serpapi');

const searchPhotographersOnline = async (query) => {
  console.log(`[Service] Searching online for: ${query} using SerpApi`);

  return new Promise((resolve, reject) => {
    getJson({
      engine: 'google',
      q: query,
      api_key: process.env.SERPAPI_API_KEY,
    }, (json) => {
      if (json.error) {
        console.error('SerpApi Error:', json.error);
        return reject(new Error(json.error));
      }

      const searchResults = (json.organic_results || []).map(result => ({
        name: result.title,
        link: result.link,
        snippet: result.snippet,
      }));

      resolve(searchResults.slice(0, 10));
    });
  });
};

module.exports = {
  searchPhotographersOnline,
};
