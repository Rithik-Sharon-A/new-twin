// Career Digital Twin - Chatbot Logic
// NOTE: Frontend connects to FastAPI backend on http://localhost:5000
// Sends conversation history for notebook-style context (gpt-4o-mini).

// DOM Elements
const messagesContainer = document.getElementById('messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const typingIndicator = document.getElementById('typing-indicator');
const quickQuestionsContainer = document.getElementById('quick-questions');
const initialTime = document.getElementById('initial-time');

// Conversation history for API (list of { role, content })
let chatHistory = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
 initialTime.textContent = getCurrentTime();
 setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
 sendBtn.addEventListener('click', handleSendMessage);
 userInput.addEventListener('keypress', (e) => {
 if (e.key === 'Enter' && !e.shiftKey) {
 e.preventDefault();
 handleSendMessage();
 }
 });

 // Quick question buttons
 document.querySelectorAll('.quick-question-btn').forEach(btn => {
 btn.addEventListener('click', () => {
 const question = btn.getAttribute('data-question');
 userInput.value = question;
 handleSendMessage();
 quickQuestionsContainer.style.display = 'none';
 });
 });
}

// Handle sending messages
async function handleSendMessage() {
 const message = userInput.value.trim();
 if (!message) return;

 // Add user message
 addMessage(message, 'user');
 userInput.value = '';

 // Hide quick questions after first message
 quickQuestionsContainer.style.display = 'none';

 // Show typing indicator
 typingIndicator.style.display = 'flex';
 sendBtn.disabled = true;

 try {
 const response = await getAIResponse(message);
 chatHistory.push({ role: 'user', content: message });
 chatHistory.push({ role: 'assistant', content: response });
 addMessage(response, 'bot');
 } catch (error) {
 console.error('Error:', error);
 addMessage(
 "I apologize, but I'm having trouble connecting right now. Please try again or contact Rithik directly at rithiksharon.a@gmail.com",
 'bot'
 );
 } finally {
 typingIndicator.style.display = 'none';
 sendBtn.disabled = false;
 userInput.focus();
 }
}

// Use relative URL when served from same host (deployed); localhost when opening file://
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

// Add message to chat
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

// Get current time
function getCurrentTime() {
 const now = new Date();
 return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Console info
console.log('%cBOT Career Digital Twin Loaded', 'color: #7c3aed; font-size: 16px; font-weight: bold');
console.log(' Backend: Run start.bat or python app.py (FastAPI on http://localhost:5000)');
console.log(' Configure OPENROUTER_API_KEY in env.local or .env');
console.log('Without the backend running, the chatbot will use smart fallback responses.');

