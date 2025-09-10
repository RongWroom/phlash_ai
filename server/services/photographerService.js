// server/services/photographerService.js

const axios = require('axios');
const cheerio = require('cheerio');

const searchPhotographersOnline = async (query) => {
  console.log(`[Service] Searching online for: ${query}`);

  try {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    const { data } = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    });

    const $ = cheerio.load(data);
    const searchResults = [];

    $('div.g').each((i, element) => {
        const titleElement = $(element).find('h3');
        const linkElement = $(element).find('a');
        const snippetElement = $(element).find('div[data-sncf="2"]');

        const title = titleElement.text();
        const link = linkElement.attr('href');
        const snippet = snippetElement.text();

        if (title && link) {
            searchResults.push({
                name: title,
                link: link,
                snippet: snippet,
            });
        }
    });

    return searchResults.slice(0, 10); // Return top 10 results

  } catch (error) {
    console.error('Error during web search:', error);
    throw new Error('Failed to search for photographers online.');
  }
};

module.exports = {
  searchPhotographersOnline,
};
