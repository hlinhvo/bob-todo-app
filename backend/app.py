from flask import Flask, request, jsonify
from flask_cors import CORS
from config import Config
from database import db, init_db
from models import Todo

app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS
CORS(app)

# Initialize database
init_db(app)

@app.route('/api/todos', methods=['GET'])
def get_todos():
    """Get all todos."""
    try:
        todos = Todo.query.order_by(Todo.created_at.desc()).all()
        return jsonify([todo.to_dict() for todo in todos]), 200
    except Exception as e:
        return jsonify({'error': 'Failed to retrieve todos', 'details': str(e)}), 500

@app.route('/api/todos/<int:todo_id>', methods=['GET'])
def get_todo(todo_id):
    """Get a specific todo by id."""
    try:
        todo = Todo.query.get_or_404(todo_id)
        return jsonify(todo.to_dict()), 200
    except Exception as e:
        if 'Not Found' in str(e):
            return jsonify({'error': f'Todo with id {todo_id} not found'}), 404
        return jsonify({'error': 'Failed to retrieve todo', 'details': str(e)}), 500

@app.route('/api/todos', methods=['POST'])
def create_todo():
    """Create a new todo."""
    try:
        data = request.get_json(silent=True)
        
        if data is None:
            return jsonify({'error': 'Request body is required'}), 400
        
        if not data.get('title'):
            return jsonify({'error': 'Title is required'}), 400
        
        if not isinstance(data.get('title'), str) or len(data['title'].strip()) == 0:
            return jsonify({'error': 'Title must be a non-empty string'}), 400
        
        todo = Todo(
            title=data['title'].strip(),
            description=data.get('description', '').strip(),
            completed=data.get('completed', False)
        )
        
        db.session.add(todo)
        db.session.commit()
        
        return jsonify(todo.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to create todo', 'details': str(e)}), 500

@app.route('/api/todos/<int:todo_id>', methods=['PUT'])
def update_todo(todo_id):
    """Update an existing todo."""
    try:
        todo = Todo.query.get_or_404(todo_id)
        data = request.get_json(silent=True)
        
        if data is None:
            return jsonify({'error': 'Request body is required'}), 400
        
        if 'title' in data:
            if not isinstance(data['title'], str) or len(data['title'].strip()) == 0:
                return jsonify({'error': 'Title must be a non-empty string'}), 400
            todo.title = data['title'].strip()
        
        if 'description' in data:
            todo.description = data['description'].strip() if isinstance(data['description'], str) else ''
        
        if 'completed' in data:
            if not isinstance(data['completed'], bool):
                return jsonify({'error': 'Completed must be a boolean'}), 400
            todo.completed = data['completed']
        
        db.session.commit()
        
        return jsonify(todo.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        if 'Not Found' in str(e):
            return jsonify({'error': f'Todo with id {todo_id} not found'}), 404
        return jsonify({'error': 'Failed to update todo', 'details': str(e)}), 500

@app.route('/api/todos/<int:todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    """Delete a todo."""
    try:
        todo = Todo.query.get_or_404(todo_id)
        db.session.delete(todo)
        db.session.commit()
        
        return jsonify({'message': 'Todo deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        if 'Not Found' in str(e):
            return jsonify({'error': f'Todo with id {todo_id} not found'}), 404
        return jsonify({'error': 'Failed to delete todo', 'details': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({'status': 'healthy'}), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

# Made with Bob
