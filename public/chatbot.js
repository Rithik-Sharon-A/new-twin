// Career Digital Twin - Chatbot Logic
// API_BASE: relative when served from same host (deployed), localhost when file://

const messagesContainer = document.getElementById('messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const typingIndicator = document.getElementById('typing-indicator');
const quickQuestionsContainer = document.getElementById('quick-questions');
const initialTime = document.getElementById('initial-time');
let chatHistory = [];

document.addEventListener('DOMContentLoaded', () => {
  initialTime.textContent = getCurrentTime();
  setupEventListeners();
});

function setupEventListeners() {
  sendBtn.addEventListener('click', handleSendMessage);
  userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  });
  document.querySelectorAll('.quick-question-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      userInput.value = btn.getAttribute('data-question');
      handleSendMessage();
      quickQuestionsContainer.style.display = 'none';
    });
  });
}

async function handleSendMessage() {
  const message = userInput.value.trim();
  if (!message) return;
  addMessage(message, 'user');
  userInput.value = '';
  quickQuestionsContainer.style.display = 'none';
  typingIndicator.style.display = 'flex';
  sendBtn.disabled = true;
  try {
    const response = await getAIResponse(message);
    chatHistory.push({ role: 'user', content: message });
    chatHistory.push({ role: 'assistant', content: response });
    addMessage(response, 'bot');
  } catch (error) {
    console.error('Error:', error);
    addMessage("I'm having trouble connecting. Please try again or contact Rithik at rithiksharon.a@gmail.com", 'bot');
  } finally {
    typingIndicator.style.display = 'none';
    sendBtn.disabled = false;
    userInput.focus();
  }
}

const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:5000' : '';

async function getAIResponse(userMessage) {
  try {
    const response = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage, history: chatHistory })
    });
    const data = await response.json();
    if (!response.ok) {
      return data.response || data.detail || `Error ${response.status}. Check console.`;
    }
    return data.response;
  } catch (error) {
    console.error('Backend error:', error);
    return "Can't reach the server. Start the backend with: python app.py (or start.bat), then refresh.";
  }
}

function addMessage(text, type) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'message-avatar';
  avatarDiv.textContent = type === 'user' ? 'YOU' : 'BOT';
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  const textP = document.createElement('p');
  textP.textContent = text;
  const timeSpan = document.createElement('span');
  timeSpan.className = 'message-time';
  timeSpan.textContent = getCurrentTime();
  contentDiv.appendChild(textP);
  contentDiv.appendChild(timeSpan);
  messageDiv.appendChild(avatarDiv);
  messageDiv.appendChild(contentDiv);
  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function getCurrentTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
