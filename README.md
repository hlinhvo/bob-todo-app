# Todo Application

A simple, elegant single-user todo application with a Flask backend and vanilla JavaScript frontend, using SQLite for data persistence.

![Todo App](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Python](https://img.shields.io/badge/python-3.8+-green.svg)
![Flask](https://img.shields.io/badge/flask-3.0+-red.svg)
![License](https://img.shields.io/badge/license-MIT-yellow.svg)

## Features

✨ **Core Functionality**
- Create todos with title and optional description
- View all todos in a clean, organized list
- Toggle completion status with a single click
- Delete todos with confirmation
- Filter todos by status (All, Active, Completed)

🎨 **User Interface**
- Modern, responsive design with gradient purple theme
- Smooth animations and transitions
- Real-time updates without page refresh
- Toast notifications for user feedback
- Empty state messages
- Mobile-friendly responsive layout

🔧 **Technical Features**
- RESTful API with Flask backend
- SQLite database for data persistence
- CORS enabled for development
- Comprehensive error handling
- Input validation and XSS protection
- Keyboard shortcuts (Esc, Ctrl/Cmd+K)

## Project Structure

```
todo-app/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── models.py              # Database models
│   ├── config.py              # Configuration settings
│   ├── database.py            # Database initialization
│   ├── requirements.txt       # Python dependencies
│   ├── test_app.py           # Backend tests
│   └── instance/
│       └── todos.db          # SQLite database (auto-generated)
├── frontend/
│   ├── index.html            # Main HTML page
│   ├── css/
│   │   └── style.css         # Styling
│   └── js/
│       └── app.js            # Frontend JavaScript logic
├── PLAN.md                   # Project planning document
├── README.md                 # This file
└── .gitignore               # Git ignore file
```

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd todo-app
```

### 2. Set Up Backend

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Initialize Database

The database will be automatically created when you first run the application.

## Running the Application

### Start the Backend Server

```bash
# Make sure you're in the backend directory with virtual environment activated
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Run the Flask server
python app.py
```

The backend API will be available at `http://localhost:5001`

### Open the Frontend

Simply open `frontend/index.html` in your web browser:

```bash
# From the project root directory
open frontend/index.html  # macOS
# or
start frontend/index.html  # Windows
# or
xdg-open frontend/index.html  # Linux
```

Alternatively, you can use a local development server:

```bash
# Using Python's built-in server
cd frontend
python -m http.server 8000
# Then open http://localhost:8000 in your browser
```

## API Documentation

### Base URL
```
http://localhost:5001/api
```

### Endpoints

#### Get All Todos
```http
GET /todos
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": false,
    "created_at": "2026-04-27T09:30:00Z",
    "updated_at": "2026-04-27T09:30:00Z"
  }
]
```

#### Get Single Todo
```http
GET /todos/<id>
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "created_at": "2026-04-27T09:30:00Z",
  "updated_at": "2026-04-27T09:30:00Z"
}
```

#### Create Todo
```http
POST /todos
Content-Type: application/json

{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread"  // optional
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "created_at": "2026-04-27T09:30:00Z",
  "updated_at": "2026-04-27T09:30:00Z"
}
```

#### Update Todo
```http
PUT /todos/<id>
Content-Type: application/json

{
  "title": "Buy groceries",        // optional
  "description": "Updated text",   // optional
  "completed": true                // optional
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Updated text",
  "completed": true,
  "created_at": "2026-04-27T09:30:00Z",
  "updated_at": "2026-04-27T09:35:00Z"
}
```

#### Delete Todo
```http
DELETE /todos/<id>
```

**Response (200 OK):**
```json
{
  "message": "Todo deleted successfully"
}
```

### Error Responses

**400 Bad Request:**
```json
{
  "error": "Title is required"
}
```

**404 Not Found:**
```json
{
  "error": "Todo with id 123 not found"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Failed to retrieve todos",
  "details": "Error message"
}
```

## Testing

### Backend Tests

```bash
cd backend
source venv/bin/activate
pytest
```

### Manual Testing

Use the provided test commands:

```bash
# Get all todos
curl http://localhost:5001/api/todos

# Create a todo
curl -X POST http://localhost:5001/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Todo", "description": "Testing"}'

# Update a todo
curl -X PUT http://localhost:5001/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Delete a todo
curl -X DELETE http://localhost:5001/api/todos/1
```

## Keyboard Shortcuts

- **Ctrl/Cmd + K**: Focus on the todo input field
- **Escape**: Close delete confirmation modal
- **Enter**: Submit the todo form

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Technology Stack

### Backend
- **Flask 3.0+**: Lightweight Python web framework
- **Flask-SQLAlchemy 3.0+**: ORM for database operations
- **Flask-CORS**: Enable Cross-Origin Resource Sharing
- **SQLite 3**: File-based database

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with Flexbox/Grid
- **Vanilla JavaScript (ES6+)**: No framework dependencies
- **Fetch API**: HTTP requests
- **Async/Await**: Asynchronous operations

## Development

### Backend Development

The backend uses Flask with SQLAlchemy ORM. Key files:

- `app.py`: Main application with API routes
- `models.py`: Database models
- `config.py`: Configuration settings
- `database.py`: Database initialization

### Frontend Development

The frontend uses vanilla JavaScript with modern ES6+ features:

- `index.html`: HTML structure
- `css/style.css`: Responsive styling
- `js/app.js`: Application logic with detailed comments

## Security Considerations

This is a simple single-user application with basic security:

- ✅ Input validation on backend
- ✅ SQL injection prevention via SQLAlchemy ORM
- ✅ XSS protection with HTML escaping
- ✅ CORS configuration for development
- ✅ Basic error handling

**For production use, add:**
- Authentication (JWT tokens)
- Authorization
- HTTPS
- Rate limiting
- Input sanitization
- Environment variables for sensitive data

## Troubleshooting

### Backend won't start
- Ensure Python 3.8+ is installed: `python --version`
- Check if virtual environment is activated
- Verify all dependencies are installed: `pip list`
- Check if port 5001 is available

### Frontend can't connect to backend
- Verify backend is running on port 5001
- Check browser console for CORS errors
- Ensure API_BASE_URL in `app.js` matches backend URL

### Database errors
- Delete `backend/instance/todos.db` and restart the backend
- Check file permissions in the instance directory

## Future Enhancements

- [ ] Categories/tags for todos
- [ ] Priority levels
- [ ] Due dates with reminders
- [ ] Search and filter functionality
- [ ] Sorting options
- [ ] Data export (JSON/CSV)
- [ ] Dark mode toggle
- [ ] Drag-and-drop reordering
- [ ] Multi-user support with authentication
- [ ] Progressive Web App (PWA) features

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with ❤️ using Flask and vanilla JavaScript
- Inspired by modern todo applications
- Designed for simplicity and ease of use

## Contact

For questions or feedback, please open an issue on the repository.

---

**Happy Todo-ing! 📝✨**