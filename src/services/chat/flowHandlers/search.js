// src/services/chat/flowHandlers/search.js

// Starts the search flow: returns immediate message and asynchronously fetches results
export function handleStartSearch({
  userContext,
  getDefaultBudgetRangeForType,
  searchPhotographers,
  addMessage,
  setChipActions,
  setLastSearchResults,
  handleUserMessage,
}) {
  const searchLocation = userContext.currentLocation || userContext.userLocation || 'your area';
  const effectiveBudget = userContext.currentBudgetRange || getDefaultBudgetRangeForType(userContext.currentPhotographyType || 'wedding');
  const botResponseText = `Searching for ${userContext.currentPhotographyType} photographers in ${searchLocation} within £${effectiveBudget.min}-£${effectiveBudget.max} budget...`;

  // Run the async search with a short delay to simulate thinking
  setTimeout(async () => {
    try {
      const searchQuery = `${userContext.currentPhotographyType} photographers ${userContext.currentLocation || userContext.userLocation || 'UK'}`;
      const results = await searchPhotographers(searchQuery);

      if (results && results.length > 0) {
        setLastSearchResults(results.slice(0, 3));

        let resultsMessage = `I found ${results.length} photographers that match your criteria:\n\n`;
        results.slice(0, 3).forEach((photographer, index) => {
          resultsMessage += `${index + 1}. **${photographer.name}**\n`;
          if (photographer.snippet) resultsMessage += `   ${photographer.snippet}\n`;
          if (photographer.link) resultsMessage += `   [View Portfolio](${photographer.link})\n\n`;
        });

        resultsMessage += `Would you like me to reach out to these photographers on your behalf?`;

        addMessage('assistant', resultsMessage);

        // Set action chips for next steps
        setChipActions([
          { id: 'contact', label: 'Contact Them', action: 'contact_photographers', type: 'send_action', priority: 'primary' },
          { id: 'more', label: 'See More Options', action: 'show_more_photographers', type: 'send_action', priority: 'secondary' },
          { id: 'refine', label: 'Refine Search', action: 'refine_search', type: 'send_action', priority: 'secondary' }
        ]);
      } else {
        addMessage('assistant', `I couldn't find photographers matching your exact criteria. Let me expand the search...`);
        // Trigger expanded search or escalation
        setTimeout(() => handleUserMessage('action:expand_search'), 100);
      }
    } catch (error) {
      console.error('Search error:', error);
      addMessage('assistant', `I encountered an issue while searching. Let me try a different approach...`);
    }
  }, 1000);

  return { botResponseText };
}

// Contacts the previously found photographers
export async function handleContactPhotographers({
  lastSearchResults,
  userContext,
  contactPhotographers,
  addMessage,
}) {
  if (lastSearchResults && lastSearchResults.length > 0) {
    try {
      addMessage('assistant', 'Contacting the photographers for you. This may take a moment...');
      const userRequestDetails = {
        type: userContext.currentPhotographyType || 'general inquiry',
        budget: userContext.currentBudgetRange ? `${userContext.preferredCurrency.symbol}${userContext.currentBudgetRange.min}-${userContext.currentBudgetRange.max}` : 'Not specified',
        date: 'Not specified',
      };
      const emailResponse = await contactPhotographers(lastSearchResults, userRequestDetails);
      let confirmationMessage = "I've reached out to the photographers on your behalf.";
      if (emailResponse.results && emailResponse.results[0]?.previewUrl) {
        confirmationMessage += `\n\nYou can [view a preview of the email here](${emailResponse.results[0].previewUrl}).`;
      }
      addMessage('assistant', confirmationMessage);
      return {};
    } catch (emailError) {
      console.error('Failed to send outreach emails:', emailError);
      addMessage('assistant', 'I ran into an issue trying to contact the photographers. Please try again in a moment.');
      return {};
    }
  } else {
    return { botResponseText: "I don't have any search results to contact. Please try a new search first." };
  }
}

// Expands search by broadening query (e.g., drop city constraint)
export function handleExpandSearch({
  userContext,
  searchPhotographers,
  addMessage,
  setChipActions,
  setLastSearchResults,
}) {
  const baseType = userContext.currentPhotographyType || 'photography';
  const botResponseText = `Expanding the search for more ${baseType} options...`;

  setTimeout(async () => {
    try {
      const broadQuery = `${baseType} photographers UK`;
      const results = await searchPhotographers(broadQuery);
      if (results && results.length > 0) {
        setLastSearchResults(results.slice(0, 6));
        let resultsMessage = `Here are more options I found across the UK (showing up to 6):\n\n`;
        results.slice(0, 6).forEach((p, idx) => {
          resultsMessage += `${idx + 1}. **${p.name}**\n`;
          if (p.snippet) resultsMessage += `   ${p.snippet}\n`;
          if (p.link) resultsMessage += `   [View Portfolio](${p.link})\n\n`;
        });
        addMessage('assistant', resultsMessage);
        setChipActions([
          { id: 'contact', label: 'Contact Them', action: 'contact_photographers', type: 'send_action', priority: 'primary' },
          { id: 'refine', label: 'Refine Search', action: 'refine_search', type: 'send_action', priority: 'secondary' }
        ]);
      } else {
        addMessage('assistant', `Still not seeing strong matches. Let's refine your preferences for better results.`);
        setChipActions([
          { id: 'refine', label: 'Refine Search', action: 'refine_search', type: 'send_action', priority: 'primary' },
        ]);
      }
    } catch (e) {
      console.error('Expand search error:', e);
      addMessage('assistant', `Something went wrong expanding the search. Try refining your preferences.`);
    }
  }, 800);

  return { botResponseText };
}

// Show more photographers (attempts to fetch more and render)
export function handleShowMorePhotographers({
  userContext,
  searchPhotographers,
  addMessage,
  setChipActions,
  setLastSearchResults,
}) {
  const baseType = userContext.currentPhotographyType || 'photography';
  const locationLabel = userContext.currentLocation || userContext.userLocation || 'your area';
  const botResponseText = `Let me pull in more ${baseType} options around ${locationLabel}...`;

  setTimeout(async () => {
    try {
      const query = `${baseType} photographers ${locationLabel}`;
      const results = await searchPhotographers(query);
      if (results && results.length > 3) {
        setLastSearchResults(results.slice(0, 6));
        let resultsMessage = `Here are a few more options (up to 6 total):\n\n`;
        results.slice(3, 6).forEach((p, idx) => {
          resultsMessage += `${idx + 4}. **${p.name}**\n`;
          if (p.snippet) resultsMessage += `   ${p.snippet}\n`;
          if (p.link) resultsMessage += `   [View Portfolio](${p.link})\n\n`;
        });
        addMessage('assistant', resultsMessage);
        setChipActions([
          { id: 'contact', label: 'Contact Them', action: 'contact_photographers', type: 'send_action', priority: 'primary' },
          { id: 'refine', label: 'Refine Search', action: 'refine_search', type: 'send_action', priority: 'secondary' }
        ]);
      } else {
        addMessage('assistant', `I didn't find many more in ${locationLabel}. Let's refine your preferences for better matches.`);
        setChipActions([
          { id: 'refine', label: 'Refine Search', action: 'refine_search', type: 'send_action', priority: 'primary' },
        ]);
      }
    } catch (e) {
      console.error('Show more error:', e);
      addMessage('assistant', `I ran into an issue while fetching more options.`);
    }
  }, 800);

  return { botResponseText };
}

// Provide refinement options as chips (location/date/budget)
export function handleRefineSearch({ userContext, setChipActions, addMessage, getBudgetChipsForType }) {
  addMessage('assistant', 'How would you like to refine your search?');

  const baseRefineChips = [
    { id: 'refine_location', label: 'Change Location', action: 'capture_location', type: 'send_action', priority: 'primary' },
    { id: 'refine_date', label: 'Change Date', action: 'capture_date', type: 'send_action', priority: 'primary' },
  ];

  const budgetChips = getBudgetChipsForType(userContext.currentPhotographyType || 'wedding');
  const nextChipActions = [...baseRefineChips, ...budgetChips];
  setChipActions(nextChipActions);
  return { botResponseText: 'Choose one of the options below to refine.' };
}
