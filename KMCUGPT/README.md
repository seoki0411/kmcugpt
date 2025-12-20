# KMCU AI Agent 🤖

A modern, feature-rich AI chat application supporting multiple AI providers including OpenAI GPT, Anthropic Claude, Google Gemini, and more.

## ✨ Features

- 🤖 **Multiple AI Providers**
  - OpenAI GPT-4 Turbo
  - Anthropic Claude 3 Opus
  - Google Gemini Pro
  - Perplexity Pro
  - Meta Llama 3 70B

- 💬 **Rich Chat Experience**
  - Real-time streaming responses
  - Message history with local storage
  - Multiple chat sessions
  - File attachments (images, PDFs, text files)
  - Beautiful, responsive UI

- 🔐 **Privacy & Security**
  - All data stored locally in browser
  - API keys stored securely
  - Export/import chat history
  - No server-side data collection

- 🎨 **Modern UI/UX**
  - Clean, professional design
  - Smooth animations
  - Mobile-responsive
  - Dark mode ready (coming soon)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- API keys from at least one AI provider

### Installation

1. **Clone the repository**
   ```bash
   cd KMCUGPT
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Keys**
   
   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your API keys:
   ```env
   VITE_OPENAI_API_KEY=sk-...
   VITE_ANTHROPIC_API_KEY=sk-ant-...
   VITE_GOOGLE_API_KEY=AIza...
   VITE_PERPLEXITY_API_KEY=pplx-...
   ```

   **Where to get API keys:**
   - OpenAI: https://platform.openai.com/api-keys
   - Anthropic: https://console.anthropic.com/
   - Google: https://makersuite.google.com/app/apikey
   - Perplexity: https://www.perplexity.ai/settings/api

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   
   Navigate to `http://localhost:5173`

## 📖 Usage

### Starting a New Chat

1. Click "새 채팅 시작" button in the sidebar
2. Select your preferred AI model from the bottom bar
3. Type your message and press Enter or click Send
4. View the AI's streaming response in real-time

### Attaching Files

1. Click the paperclip icon in the input area
2. Select images, PDFs, or text files (max 10MB)
3. Preview attached files before sending
4. Send message with attachments

### Managing Chat History

- All chats are automatically saved to local storage
- Click on any previous chat in the sidebar to resume
- Chat history includes full conversation with attachments
- Export your data anytime from settings (coming soon)

## 🏗️ Project Structure

```
KMCUGPT/
├── src/
│   ├── components/         # React components
│   │   ├── ChatInput.tsx   # Message input with attachments
│   │   ├── ChatMessages.tsx # Message display
│   │   └── sidebar.tsx     # Navigation sidebar
│   ├── pages/
│   │   └── ChatPage.tsx    # Main chat page
│   ├── services/
│   │   └── aiService.ts    # AI provider integrations
│   ├── utils/
│   │   ├── storage.ts      # Local storage utilities
│   │   └── fileUtils.ts    # File handling utilities
│   ├── config/
│   │   └── env.ts          # Environment configuration
│   ├── types.ts            # TypeScript type definitions
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── public/                 # Static assets
├── .env.example            # Example environment variables
└── package.json            # Dependencies and scripts
```

## 🛠️ Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite (with Rolldown)
- **Styling:** Tailwind CSS 4
- **Icons:** Lucide React
- **State Management:** React Hooks
- **Storage:** Browser LocalStorage API
- **AI Integration:** REST APIs (OpenAI, Anthropic, Google, Perplexity)

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 📝 Configuration

### AI Models

Configure models in `src/services/aiService.ts`:

```typescript
aiService.registerProvider('Model Name', {
  provider: 'openai',      // Provider type
  model: 'gpt-4-turbo',    // Model ID
  apiKey: 'your-key',      // API key
  maxTokens: 2000,         // Max response tokens
  temperature: 0.7,        // Creativity (0-1)
});
```

### Storage Settings

Customize storage behavior in `src/utils/storage.ts`:

- Auto-save frequency
- Storage limits
- Export/import format

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- OpenAI for GPT models
- Anthropic for Claude models
- Google for Gemini models
- Perplexity AI for their API
- Lucide for beautiful icons
- Tailwind CSS for styling system

## 📞 Support

If you have any questions or issues, please open an issue on GitHub.

## 🔮 Roadmap

- [ ] Dark mode support
- [ ] Voice input/output
- [ ] Code syntax highlighting
- [ ] Markdown rendering
- [ ] Chat search functionality
- [ ] Settings panel for API keys
- [ ] Multiple language support
- [ ] Desktop app (Electron/Tauri)
- [ ] Mobile app (React Native)

---

Made with ❤️ by KMCU Team
