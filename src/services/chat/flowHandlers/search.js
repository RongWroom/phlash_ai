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
  const userName = userContext.userName ? `${userContext.userName}, ` : '';
  const budgetLabel = effectiveBudget.max
    ? `£${effectiveBudget.min}-£${effectiveBudget.max}`
    : `from £${effectiveBudget.min}`;
  const botResponseText = `${userName}I’m sourcing ${userContext.currentPhotographyType || 'photography'} matches around ${searchLocation}. I’m focusing on options that align with your ${budgetLabel} budget — I’ll share a short list in just a moment.`;

  // Run the async search with a short delay to simulate thinking
  setTimeout(async () => {
    try {
      const searchQuery = `${userContext.currentPhotographyType} photographers ${userContext.currentLocation || userContext.userLocation || 'UK'}`;
      const results = await searchPhotographers(searchQuery);

      if (results && results.length > 0) {
        setLastSearchResults(results.slice(0, 3));
        const introMessage = `${results.length >= 3 ? 'Here are the first three photographers' : 'Here are a couple of photographers'} who look like a good fit for ${searchLocation}.`;
        addMessage('assistant', introMessage);

        results.slice(0, 3).forEach((photographer, index) => {
          let entry = `${index + 1}. **${photographer.name}**`;
          if (photographer.snippet) entry += `\n   ${photographer.snippet}`;
          if (photographer.link) entry += `\n   [View Portfolio](${photographer.link})`;
          addMessage('assistant', entry);
        });

        addMessage('assistant', `If any of these stand out, I can introduce you directly or show a few more options.`);

        setTimeout(() => {
          setChipActions([
            { id: 'contact', label: 'Contact these photographers', action: 'contact_photographers', type: 'send_action', priority: 'primary' },
            { id: 'more', label: 'Show me more options', action: 'show_more_photographers', type: 'send_action', priority: 'secondary' },
            { id: 'refine', label: 'Refine my search', action: 'refine_search', type: 'send_action', priority: 'secondary' }
          ]);
        }, 400);

        const chatReference = userContext.sessionId ? `reference ${userContext.sessionId}` : 'your saved conversation';
        setTimeout(() => {
          addMessage('assistant', `If there's anything else you need, just let me know. You can close this chat whenever you're ready — everything’s saved under ${chatReference}.`);
        }, 900);
      } else {
        addMessage('assistant', `I didn’t see strong matches for ${searchLocation} within that budget. Let me widen the net and we’ll try a broader mix.`);
        // Trigger expanded search or escalation
        setTimeout(() => handleUserMessage('action:expand_search'), 100);
      }
    } catch (error) {
      console.error('Search error:', error);
      addMessage('assistant', `I ran into a snag while searching. I’ll pivot to a different approach and keep you posted.`);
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
  const botResponseText = `Let me broaden the search radius so we can surface more ${baseType} talent.`;

  setTimeout(async () => {
    try {
      const broadQuery = `${baseType} photographers UK`;
      const results = await searchPhotographers(broadQuery);
      if (results && results.length > 0) {
        setLastSearchResults(results.slice(0, 6));
        addMessage('assistant', `I’ve opened things up nationwide so you get a fuller picture of who’s available.`);
        results.slice(0, 6).forEach((p, idx) => {
          let entry = `${idx + 1}. **${p.name}**`;
          if (p.snippet) entry += `\n   ${p.snippet}`;
          if (p.link) entry += `\n   [View Portfolio](${p.link})`;
          addMessage('assistant', entry);
        });
        setTimeout(() => {
          setChipActions([
            { id: 'contact', label: 'Contact these photographers', action: 'contact_photographers', type: 'send_action', priority: 'primary' },
            { id: 'refine', label: 'Refine my preferences', action: 'refine_search', type: 'send_action', priority: 'secondary' }
          ]);
        }, 300);
      } else {
        addMessage('assistant', `Still not seeing strong matches. Let’s fine-tune your preferences together so I can narrow things down.`);
        setTimeout(() => {
          setChipActions([
            { id: 'refine', label: 'Refine my search', action: 'refine_search', type: 'send_action', priority: 'primary' },
          ]);
        }, 300);
      }
    } catch (e) {
      console.error('Expand search error:', e);
      addMessage('assistant', `Something went wrong while expanding the search. Let’s refine your preferences and try again.`);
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
  const botResponseText = `Let me surface a few additional ${baseType} specialists near ${locationLabel}.`;

  setTimeout(async () => {
    try {
      const query = `${baseType} photographers ${locationLabel}`;
      const results = await searchPhotographers(query);
      if (results && results.length > 3) {
        setLastSearchResults(results.slice(0, 6));
        addMessage('assistant', `Here are a few more reputable photographers close to ${locationLabel}.`);
        results.slice(3, 6).forEach((p, idx) => {
          let entry = `${idx + 4}. **${p.name}**`;
          if (p.snippet) entry += `\n   ${p.snippet}`;
          if (p.link) entry += `\n   [View Portfolio](${p.link})`;
          addMessage('assistant', entry);
        });
        setTimeout(() => {
          setChipActions([
            { id: 'contact', label: 'Contact these photographers', action: 'contact_photographers', type: 'send_action', priority: 'primary' },
            { id: 'refine', label: 'Refine my search', action: 'refine_search', type: 'send_action', priority: 'secondary' }
          ]);
        }, 300);
      } else {
        addMessage('assistant', `I didn’t find additional strong matches in ${locationLabel}. Let’s refine the brief so I can keep this focused on what matters most.`);
        setTimeout(() => {
          setChipActions([
            { id: 'refine', label: 'Refine my search', action: 'refine_search', type: 'send_action', priority: 'primary' },
          ]);
        }, 300);
      }
    } catch (e) {
      console.error('Show more error:', e);
      addMessage('assistant', `I ran into an issue while bringing in more options. Give me a moment and we’ll recalibrate.`);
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
