// src/services/chat/messageUtils.js

// Extract inline actions from markdown like [Label](action:foo_bar)
export const extractActionsFromMarkdown = (md) => {
  if (typeof md !== 'string') return [];
  const actions = [];
  const regex = /\[([^\]]+)\]\(action:([a-zA-Z0-9_]+)\)/g;
  let m;
  let i = 0;
  while ((m = regex.exec(md)) !== null) {
    actions.push({ id: `inline_${i++}`, label: m[1], action: m[2], type: 'send_action', priority: 'primary' });
  }
  return actions;
};
