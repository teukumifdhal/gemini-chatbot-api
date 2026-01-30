const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = form.querySelector('button');

let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });
  input.value = '';

  // Show temporary "Thinking..." message
  const botMessageDiv = appendMessage('bot', 'Thinking...');
  setInputState(false);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: conversationHistory })
    });

    const data = await response.json();

    if (response.ok) {
      // Replace "Thinking..." with the AI's reply
      botMessageDiv.textContent = ''; // Clear "Thinking..." text
      await typeText(botMessageDiv, data.result); // Type out the response
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      botMessageDiv.textContent = 'Failed to get response from server.';
      botMessageDiv.classList.add('error');
    }
  } catch (error) {
    botMessageDiv.textContent = 'Sorry, no response received.';
    botMessageDiv.classList.add('error');
  } finally {
    setInputState(true);
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

async function typeText(element, text) {
  for (let i = 0; i < text.length; i++) {
    element.textContent += text[i];
    // Auto-scroll to bottom while typing
    chatBox.scrollTop = chatBox.scrollHeight;
    // Delay between characters (adjust speed here, e.g., 20ms)
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}

function setInputState(enabled) {
  input.disabled = !enabled;
  submitButton.disabled = !enabled;
}
