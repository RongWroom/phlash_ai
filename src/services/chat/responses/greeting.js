// src/services/chat/responses/greeting.js

export function generateGreetingResponse(currentContext) {
  const nameLine = currentContext?.userName ? `Hi ${currentContext.userName}, I’m Phlash — your photography concierge.` : "Hi, I’m Phlash — your photography concierge.";
  let greeting = nameLine;
  greeting += `\n\nHere’s how we’ll work together:`;
  greeting += `\n1. Choose the photography style that best fits what you need.`;
  greeting += `\n2. I’ll gather the essentials (budget, location, date, and contact) without any fuss.`;
  greeting += `\n3. You’ll see a couple of tailored matches right here, plus a polished shortlist in your inbox.`;
  greeting += `\n\nGo ahead and pick a style below — I’ll guide you the rest of the way.`;
  return greeting;
}
