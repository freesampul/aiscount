# AI Startup Discovery Platform

An intelligent web application that helps users discover startup opportunities in the AI space through automated market research, web scraping, and AI-powered analysis.

## Features

### 🔍 **AI-Powered Market Research**
- Automated scraping of Hacker News, Product Hunt, and TechCrunch
- Google search integration for market trend analysis
- Real-time data collection and synthesis

### 🤖 **OpenAI Integration**
- Content summarization and market analysis
- AI-powered startup idea generation
- Detailed business plan creation
- Technical implementation guidance

### 📊 **Interactive Dashboard**
- Modern React interface with Tailwind CSS
- Opportunity cards with scoring and filtering
- Detailed views with business plans and technical details
- Favorites system with localStorage

### ⚡ **Real-Time Updates**
- Background polling for fresh data
- Caching system for optimal performance
- Manual refresh capability

## Tech Stack

### Backend
- **Node.js** with Express.js
- **OpenAI API** for AI processing
- **Axios & Cheerio** for web scraping
- **Node-cron** for scheduled tasks

### Frontend
- **React** with React Router
- **Tailwind CSS** for styling
- **Heroicons** for icons
- **Axios** for API communication

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- OpenAI API key

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd researchtool

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# OpenAI Configuration (REQUIRED)
OPENAI_API_KEY=your_openai_api_key_here

# Optional: Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Optional: Database Configuration
DATABASE_URL=./database.sqlite

# Optional: Rate Limiting
SCRAPING_DELAY=2000
OPENAI_REQUEST_DELAY=1000
```

### 3. Get Your OpenAI API Key

1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Create an account or sign in
3. Navigate to API Keys section
4. Create a new API key
5. Add the key to your `.env` file

### 4. Start the Application

```bash
# Terminal 1: Start the backend server
cd backend
npm run dev

# Terminal 2: Start the frontend development server
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Endpoints

### Core Endpoints
- `GET /api/health` - Health check
- `GET /api/opportunities` - Get startup opportunities
- `GET /api/opportunities/:id/plan` - Get detailed business plan
- `GET /api/trends` - Get market trends
- `POST /api/refresh` - Force data refresh
- `POST /api/favorites` - Manage favorites

### Query Parameters
- `GET /api/opportunities?refresh=true` - Force fresh data

## Usage

### 1. **Dashboard View**
- View all discovered startup opportunities
- Filter and search through opportunities
- Sort by score, date, or alphabetically
- Click on any opportunity for detailed view

### 2. **Opportunity Details**
- **Overview Tab**: Problem, solution, market analysis
- **Business Plan Tab**: AI-generated detailed business plan
- **Technical Tab**: UI components and implementation guidance

### 3. **Favorites System**
- Star opportunities to save them locally
- Favorites persist across browser sessions

### 4. **Data Refresh**
- Click "Refresh Data" for latest market insights
- Automatic caching prevents unnecessary API calls
- Background polling (can be enabled in preferences)

## Project Structure

```
researchtool/
├── backend/
│   ├── services/
│   │   ├── webScrapingService.js    # Web scraping logic
│   │   ├── openaiService.js         # OpenAI API integration
│   │   └── dataProcessingService.js # Data analysis pipeline
│   ├── server.js                    # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/              # React components
│   │   ├── services/                # API services
│   │   ├── utils/                   # Utility functions
│   │   └── App.js                   # Main app component
│   └── package.json
└── README.md
```

## Development

### Backend Development
```bash
cd backend
npm run dev  # Starts with nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm start  # Starts React development server
```

### Adding New Features

1. **New Data Sources**: Add scrapers in `webScrapingService.js`
2. **AI Processing**: Extend `openaiService.js` for new AI capabilities
3. **UI Components**: Add React components in `frontend/src/components/`
4. **API Endpoints**: Add routes in `backend/server.js`

## Troubleshooting

### Common Issues

**1. OpenAI API Errors**
- Verify your API key is correct and has sufficient credits
- Check API key permissions and usage limits

**2. Web Scraping Issues**
- Some sites may block scraping - implement delays and headers
- Consider using official APIs where available

**3. CORS Issues**
- Backend includes CORS middleware for development
- For production, configure allowed origins

**4. Performance Issues**
- AI processing can take 10-30 seconds
- Implement caching and background processing
- Consider rate limiting for production

### Debugging

Enable debug logging by setting `NODE_ENV=development` in your `.env` file.

## Future Enhancements

### Planned Features
- [ ] User authentication and profiles
- [ ] Email notifications for new opportunities
- [ ] Real-time collaboration features
- [ ] Advanced filtering and categorization
- [ ] Integration with more data sources
- [ ] Mobile responsive improvements
- [ ] Database persistence (PostgreSQL/MongoDB)
- [ ] Background job processing with queues

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational and research purposes. Please review the terms of service for all integrated APIs (OpenAI, scraping targets) before commercial use.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review API documentation for OpenAI
3. Check browser console for frontend errors
4. Review server logs for backend issues