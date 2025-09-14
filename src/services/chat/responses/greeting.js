// src/services/chat/responses/greeting.js

export function generateGreetingResponse(currentContext) {
  let greeting = "Hello, I’m Phlash — your dedicated photography concierge.";
  greeting += `\n\nHere’s how we’ll proceed:`;
  greeting += `\n- Share a few details: preferred style, budget, and date.`;
  greeting += `\n- I’ll immediately surface a couple of strong options.`;
  greeting += `\n- I’ll follow up with a curated shortlist by email so you can compare and book with confidence.`;
  greeting += `\n\nPlease choose a photography style below to begin.`;
  return greeting;
}
