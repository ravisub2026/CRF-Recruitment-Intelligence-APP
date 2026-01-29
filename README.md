# Recruitment Intelligence Platform

AI-powered recruitment intelligence platform for talent acquisition professionals. Built by Chicago Recruiting Forum.

## 🚀 Features

- **AI Skills Analysis** - Automatically identify top 3 critical skills, must-haves, and nice-to-haves
- **Interview Guide Generation** - Create comprehensive interview frameworks with questions
- **Interview Scorecard** - Generate weighted evaluation criteria with rating scales
- **PDF Export** - Download professional branded reports
- **Email Sharing** - Share recruitment packages via email
- **Custom Branding** - Add your company logo, colors, and branding
- **Multi-Position Management** - Save and manage multiple job positions
- **Persistent Storage** - All data saved across sessions
- **Debug Mode** - Real-time AI response logging for troubleshooting

## 📦 Quick Deploy to Vercel (2 Minutes)

### Option 1: Deploy Button (Easiest)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR-USERNAME/recruitment-intelligence)

Just click the button above and follow the prompts!

### Option 2: Manual Deploy

1. **Fork/Clone this repo**
   ```bash
   git clone https://github.com/YOUR-USERNAME/recruitment-intelligence.git
   cd recruitment-intelligence
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Test locally**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

4. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repo
   - Click "Deploy"
   - Done! Your app is live at `https://your-app.vercel.app`

## 🔧 Environment Variables

No environment variables needed! The app uses Claude API through the browser artifact feature.

**Important:** For production use with your own API key:

1. Create a `.env.local` file:
   ```bash
   NEXT_PUBLIC_ANTHROPIC_API_KEY=your_api_key_here
   ```

2. Update the API calls in `pages/index.js` to use:
   ```javascript
   headers: { 
     'Content-Type': 'application/json',
     'x-api-key': process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY,
     'anthropic-version': '2023-06-01'
   }
   ```

## 🎨 Customization

### Branding

Click the "Branding" button in the app to customize:
- Company name
- Tagline
- Logo URL
- Primary color

### Adding Features

The main app code is in `pages/index.js`. Key sections:
- Lines 1-50: State management
- Lines 100-400: AI execution functions
- Lines 500-800: PDF export
- Lines 1000+: UI components

## 🏗️ Project Structure

```
recruitment-intelligence/
├── pages/
│   ├── _app.js          # Next.js app wrapper
│   └── index.js         # Main application component
├── public/              # Static assets (add your logo here)
├── package.json         # Dependencies
├── next.config.js       # Next.js configuration
└── README.md           # This file
```

## 💻 Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🌐 Deployment Options

### Vercel (Recommended)
- Best for Next.js apps
- Free tier: Perfect for this app
- Auto HTTPS, CDN, edge functions
- Deploy: `vercel`

### Netlify
- Also excellent
- Free tier available
- Deploy: `netlify deploy`

### Other Platforms
- AWS Amplify
- Google Cloud Run
- DigitalOcean App Platform
- Railway
- Render

## 📊 Tech Stack

- **Framework:** Next.js 14
- **UI Library:** React 18
- **Icons:** Lucide React
- **AI:** Claude Sonnet 4 (via Anthropic API)
- **PDF Generation:** pdf-lib
- **Storage:** Browser localStorage + window.storage API
- **Styling:** Inline styles (no external CSS framework needed)

## 🔐 Security Notes

- Never commit API keys to git
- Use environment variables for sensitive data
- The app currently uses browser-based AI calls (safe for artifacts)
- For production, implement server-side API calls

## 🐛 Troubleshooting

### Build Errors

If you see TypeScript/ESLint errors:
- Already handled in `next.config.js` with `ignoreBuildErrors: true`

### API Rate Limits

- Anthropic API has rate limits
- For high-volume use, implement request queuing
- Consider caching AI responses

### Storage Issues

- The app uses `window.storage` (Claude artifact feature)
- For standard deployment, it falls back to `localStorage`
- Data persists per browser/device

## 📝 License

Proprietary - Chicago Recruiting Forum, Inc.

## 🤝 Support

For issues or questions:
- Email: contact@chicagorecruiting.com
- Website: [Your website]

## 🎯 Roadmap

- [ ] DOCX export
- [ ] Batch export (multiple positions)
- [ ] ATS integration (Greenhouse, Lever, etc.)
- [ ] Team collaboration features
- [ ] Custom email templates
- [ ] Analytics dashboard

---

**Built with ❤️ by Chicago Recruiting Forum**

*Transforming talent acquisition through AI-powered intelligence*
