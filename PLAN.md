# Todo Application - Project Plan

## Overview
A simple single-user todo application with Flask backend and JavaScript frontend, using SQLite for data persistence.

---

## 1. Project Directory Structure

```
todo-app/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── models.py              # Database models
│   ├── config.py              # Configuration settings
│   ├── requirements.txt       # Python dependencies
│   └── instance/
│       └── todos.db          # SQLite database (auto-generated)
├── frontend/
│   ├── index.html            # Main HTML page
│   ├── css/
│   │   └── style.css         # Styling
│   └── js/
│       └── app.js            # Frontend JavaScript logic
├── README.md                 # Setup and usage instructions
└── .gitignore               # Git ignore file
```

---

## 2. API Endpoints

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/todos` | Get all todos | None | `[{id, title, description, completed, created_at, updated_at}]` |
| GET | `/todos/<id>` | Get single todo | None | `{id, title, description, completed, created_at, updated_at}` |
| POST | `/todos` | Create new todo | `{title, description?}` | `{id, title, description, completed, created_at, updated_at}` |
| PUT | `/todos/<id>` | Update todo | `{title?, description?, completed?}` | `{id, title, description, completed, created_at, updated_at}` |
| DELETE | `/todos/<id>` | Delete todo | None | `{message: "Todo deleted"}` |

### Response Codes
- `200 OK` - Successful GET, PUT, DELETE
- `201 Created` - Successful POST
- `404 Not Found` - Todo not found
- `400 Bad Request` - Invalid request data
- `500 Internal Server Error` - Server error

---

## 3. Database Schema

### Table: `todos`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT | Unique identifier |
| title | VARCHAR(200) | NOT NULL | Todo title |
| description | TEXT | NULLABLE | Optional detailed description |
| completed | BOOLEAN | NOT NULL, DEFAULT FALSE | Completion status |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

### SQLAlchemy Model Structure
```python
class Todo(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    completed = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
```

---

## 4. Technology Stack Recommendations

### Backend
- **Framework**: Flask 3.0+
  - Lightweight and perfect for simple APIs
  - Easy to learn and quick to develop
  
- **ORM**: Flask-SQLAlchemy 3.0+
  - Simplifies database operations
  - Provides clean model definitions
  
- **Database**: SQLite 3
  - No separate server needed
  - Perfect for single-user applications
  - File-based storage
  
- **CORS**: Flask-CORS
  - Enables frontend-backend communication
  - Essential for development with separate frontend

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with Flexbox/Grid
- **Vanilla JavaScript (ES6+)**: 
  - No framework overhead
  - Fetch API for HTTP requests
  - Modern DOM manipulation
  - Async/await for cleaner code

### Development Tools
- **Python**: 3.8+
- **pip**: Package management
- **Virtual Environment**: venv or virtualenv
- **Browser**: Modern browser with DevTools

---

## 5. Key Features

### Core Functionality
1. **Create Todo**: Add new todos with title and optional description
2. **Read Todos**: View all todos in a list
3. **Update Todo**: 
   - Edit title and description
   - Toggle completion status
4. **Delete Todo**: Remove todos permanently

### UI Features
1. Clean, responsive interface
2. Visual distinction between completed/incomplete todos
3. Inline editing capabilities
4. Confirmation for delete operations
5. Real-time updates without page refresh

---

## 6. Implementation Flow

```mermaid
graph TD
    A[Setup Project Structure] --> B[Backend Development]
    B --> C[Create Flask App & Config]
    C --> D[Define Database Models]
    D --> E[Implement API Endpoints]
    E --> F[Test API with curl/Postman]
    F --> G[Frontend Development]
    G --> H[Create HTML Structure]
    H --> I[Implement JavaScript Logic]
    I --> J[Add CSS Styling]
    J --> K[Integration Testing]
    K --> L[Documentation]
```

---

## 7. API Request/Response Examples

### Create Todo
```bash
POST /api/todos
Content-Type: application/json

{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread"
}

Response (201):
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "created_at": "2026-04-27T09:30:00Z",
  "updated_at": "2026-04-27T09:30:00Z"
}
```

### Update Todo
```bash
PUT /api/todos/1
Content-Type: application/json

{
  "completed": true
}

Response (200):
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": true,
  "created_at": "2026-04-27T09:30:00Z",
  "updated_at": "2026-04-27T09:35:00Z"
}
```

---

## 8. Security Considerations

For this simple single-user app:
- Input validation on backend
- SQL injection prevention via SQLAlchemy ORM
- CORS configuration for development
- Basic error handling

**Note**: For production multi-user apps, add:
- Authentication (JWT tokens)
- Authorization
- HTTPS
- Rate limiting
- Input sanitization

---

## 9. Testing Strategy

### Backend Testing
1. Test each endpoint with curl or Postman
2. Verify database operations
3. Test error handling (invalid IDs, missing fields)

### Frontend Testing
1. Test CRUD operations through UI
2. Verify DOM updates
3. Test edge cases (empty lists, long text)
4. Cross-browser compatibility

### Integration Testing
1. Complete user workflows
2. Network error handling
3. Data persistence across sessions

---

## 10. Future Enhancements (Optional)

- Categories/tags for todos
- Priority levels
- Due dates with reminders
- Search and filter functionality
- Sorting options
- Data export (JSON/CSV)
- Dark mode toggle
- Drag-and-drop reordering
- Multi-user support with authentication

---

## Next Steps

Once you approve this plan, we can switch to Code mode to implement the application following this structure. The implementation will proceed in the order outlined in the todo list, ensuring each component is built and tested systematically.