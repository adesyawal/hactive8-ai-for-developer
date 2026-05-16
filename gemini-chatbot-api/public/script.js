const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitBtn = form.querySelector('button');

// Maintain the conversation state for the AI
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add user message to state and UI
  conversationHistory.push({ role: 'user', text: userMessage });
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Show placeholder "Thinking..." bot message and disable interaction
  const thinkingMsgElement = appendMessage('model', 'Thinking...');
  
  try {
    submitBtn.disabled = true;
    input.disabled = true;

    // 3. Send POST request to the backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: conversationHistory })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Server error');
    }

    // 4. Update the UI with the AI's response
    if (data.result) {
      thinkingMsgElement.textContent = data.result;
      // Save model response to history for context
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      thinkingMsgElement.textContent = 'Sorry, no response received.';
    }
  } catch (err) {
    console.error('Chat Error:', err);
    thinkingMsgElement.textContent = 'Failed to get response from server.';
  } finally {
    // Re-enable interaction
    submitBtn.disabled = false;
    input.disabled = false;
    input.focus();
    // Ensure the view is scrolled to the latest message
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the element so we can update its text later
}
