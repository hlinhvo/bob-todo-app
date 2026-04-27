import pytest
import json
from datetime import datetime
from app import app as flask_app
from database import db
from models import Todo
from test_config import TestConfig


@pytest.fixture
def app():
    """Create and configure a test Flask application."""
    flask_app.config.from_object(TestConfig)
    
    with flask_app.app_context():
        db.create_all()
        yield flask_app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    """Create a test client for the Flask application."""
    return app.test_client()


@pytest.fixture
def sample_todo(app):
    """Create a sample todo for testing."""
    with app.app_context():
        todo = Todo(
            title="Test Todo",
            description="Test Description",
            completed=False
        )
        db.session.add(todo)
        db.session.commit()
        return todo.id


class TestHealthEndpoint:
    """Test cases for health check endpoint."""
    
    def test_health_check(self, client):
        """Test health check endpoint returns healthy status."""
        response = client.get('/api/health')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'


class TestGetTodos:
    """Test cases for GET /api/todos endpoint."""
    
    def test_get_empty_todos(self, client):
        """Test getting todos when database is empty."""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == []
    
    def test_get_todos_with_data(self, client, app):
        """Test getting todos when database has data."""
        with app.app_context():
            # Create multiple todos
            todo1 = Todo(title="Todo 1", description="Desc 1", completed=False)
            todo2 = Todo(title="Todo 2", description="Desc 2", completed=True)
            db.session.add_all([todo1, todo2])
            db.session.commit()
        
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 2
        assert data[0]['title'] == "Todo 2"  # Ordered by created_at desc
        assert data[1]['title'] == "Todo 1"
    
    def test_get_todos_returns_all_fields(self, client, sample_todo):
        """Test that todos contain all required fields."""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 1
        todo = data[0]
        assert 'id' in todo
        assert 'title' in todo
        assert 'description' in todo
        assert 'completed' in todo
        assert 'created_at' in todo
        assert 'updated_at' in todo


class TestGetSingleTodo:
    """Test cases for GET /api/todos/<id> endpoint."""
    
    def test_get_existing_todo(self, client, sample_todo):
        """Test getting a specific todo by id."""
        response = client.get(f'/api/todos/{sample_todo}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['id'] == sample_todo
        assert data['title'] == "Test Todo"
        assert data['description'] == "Test Description"
        assert data['completed'] is False
    
    def test_get_nonexistent_todo(self, client):
        """Test getting a todo that doesn't exist."""
        response = client.get('/api/todos/9999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert '9999' in data['error']


class TestCreateTodo:
    """Test cases for POST /api/todos endpoint."""
    
    def test_create_todo_with_all_fields(self, client):
        """Test creating a todo with all fields."""
        payload = {
            'title': 'New Todo',
            'description': 'New Description',
            'completed': False
        }
        response = client.post('/api/todos',
                              data=json.dumps(payload),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'New Todo'
        assert data['description'] == 'New Description'
        assert data['completed'] is False
        assert 'id' in data
        assert 'created_at' in data
        assert 'updated_at' in data
    
    def test_create_todo_with_only_title(self, client):
        """Test creating a todo with only title."""
        payload = {'title': 'Minimal Todo'}
        response = client.post('/api/todos',
                              data=json.dumps(payload),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'Minimal Todo'
        assert data['description'] == ''
        assert data['completed'] is False
    
    def test_create_todo_without_title(self, client):
        """Test creating a todo without title returns error."""
        payload = {'description': 'No title'}
        response = client.post('/api/todos',
                              data=json.dumps(payload),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Title is required' in data['error']
    
    def test_create_todo_with_empty_title(self, client):
        """Test creating a todo with empty title returns error."""
        payload = {'title': '   '}
        response = client.post('/api/todos',
                              data=json.dumps(payload),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'non-empty string' in data['error']
    
    def test_create_todo_with_invalid_title_type(self, client):
        """Test creating a todo with non-string title returns error."""
        payload = {'title': 123}
        response = client.post('/api/todos',
                              data=json.dumps(payload),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_create_todo_without_body(self, client):
        """Test creating a todo without request body returns error."""
        response = client.post('/api/todos',
                              data='',
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Request body is required' in data['error']
    
    def test_create_todo_trims_whitespace(self, client):
        """Test that title and description are trimmed."""
        payload = {
            'title': '  Trimmed Title  ',
            'description': '  Trimmed Description  '
        }
        response = client.post('/api/todos',
                              data=json.dumps(payload),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'Trimmed Title'
        assert data['description'] == 'Trimmed Description'


class TestUpdateTodo:
    """Test cases for PUT /api/todos/<id> endpoint."""
    
    def test_update_todo_title(self, client, sample_todo):
        """Test updating todo title."""
        payload = {'title': 'Updated Title'}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated Title'
        assert data['description'] == 'Test Description'  # Unchanged
    
    def test_update_todo_description(self, client, sample_todo):
        """Test updating todo description."""
        payload = {'description': 'Updated Description'}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['description'] == 'Updated Description'
        assert data['title'] == 'Test Todo'  # Unchanged
    
    def test_update_todo_completed(self, client, sample_todo):
        """Test updating todo completed status."""
        payload = {'completed': True}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['completed'] is True
    
    def test_update_todo_all_fields(self, client, sample_todo):
        """Test updating all todo fields at once."""
        payload = {
            'title': 'Completely Updated',
            'description': 'New Description',
            'completed': True
        }
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Completely Updated'
        assert data['description'] == 'New Description'
        assert data['completed'] is True
    
    def test_update_nonexistent_todo(self, client):
        """Test updating a todo that doesn't exist."""
        payload = {'title': 'Updated'}
        response = client.put('/api/todos/9999',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert '9999' in data['error']
    
    def test_update_todo_without_body(self, client, sample_todo):
        """Test updating todo without request body returns error."""
        response = client.put(f'/api/todos/{sample_todo}',
                             data='',
                             content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Request body is required' in data['error']
    
    def test_update_todo_with_empty_title(self, client, sample_todo):
        """Test updating todo with empty title returns error."""
        payload = {'title': '   '}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'non-empty string' in data['error']
    
    def test_update_todo_with_invalid_title_type(self, client, sample_todo):
        """Test updating todo with non-string title returns error."""
        payload = {'title': 123}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_update_todo_with_invalid_completed_type(self, client, sample_todo):
        """Test updating todo with non-boolean completed returns error."""
        payload = {'completed': 'yes'}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'boolean' in data['error']
    
    def test_update_todo_trims_whitespace(self, client, sample_todo):
        """Test that updated title and description are trimmed."""
        payload = {
            'title': '  Updated Title  ',
            'description': '  Updated Description  '
        }
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(payload),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated Title'
        assert data['description'] == 'Updated Description'


class TestDeleteTodo:
    """Test cases for DELETE /api/todos/<id> endpoint."""
    
    def test_delete_existing_todo(self, client, sample_todo):
        """Test deleting an existing todo."""
        response = client.delete(f'/api/todos/{sample_todo}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'message' in data
        assert 'deleted successfully' in data['message']
        
        # Verify todo is actually deleted
        get_response = client.get(f'/api/todos/{sample_todo}')
        assert get_response.status_code == 404
    
    def test_delete_nonexistent_todo(self, client):
        """Test deleting a todo that doesn't exist."""
        response = client.delete('/api/todos/9999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert '9999' in data['error']
    
    def test_delete_todo_removes_from_list(self, client, app):
        """Test that deleted todo is removed from the list."""
        with app.app_context():
            todo1 = Todo(title="Todo 1", description="Desc 1")
            todo2 = Todo(title="Todo 2", description="Desc 2")
            db.session.add_all([todo1, todo2])
            db.session.commit()
            todo1_id = todo1.id
        
        # Delete first todo
        response = client.delete(f'/api/todos/{todo1_id}')
        assert response.status_code == 200
        
        # Verify only one todo remains
        get_response = client.get('/api/todos')
        data = json.loads(get_response.data)
        assert len(data) == 1
        assert data[0]['title'] == 'Todo 2'


class TestIntegrationScenarios:
    """Integration test scenarios covering complete workflows."""
    
    def test_complete_crud_workflow(self, client):
        """Test complete CRUD workflow: create, read, update, delete."""
        # Create a todo
        create_payload = {
            'title': 'Integration Test Todo',
            'description': 'Testing full workflow'
        }
        create_response = client.post('/api/todos',
                                     data=json.dumps(create_payload),
                                     content_type='application/json')
        assert create_response.status_code == 201
        todo_id = json.loads(create_response.data)['id']
        
        # Read the todo
        read_response = client.get(f'/api/todos/{todo_id}')
        assert read_response.status_code == 200
        
        # Update the todo
        update_payload = {'completed': True}
        update_response = client.put(f'/api/todos/{todo_id}',
                                     data=json.dumps(update_payload),
                                     content_type='application/json')
        assert update_response.status_code == 200
        assert json.loads(update_response.data)['completed'] is True
        
        # Delete the todo
        delete_response = client.delete(f'/api/todos/{todo_id}')
        assert delete_response.status_code == 200
        
        # Verify deletion
        verify_response = client.get(f'/api/todos/{todo_id}')
        assert verify_response.status_code == 404
    
    def test_multiple_todos_management(self, client):
        """Test managing multiple todos."""
        # Create multiple todos
        todos = []
        for i in range(5):
            payload = {'title': f'Todo {i}', 'description': f'Description {i}'}
            response = client.post('/api/todos',
                                  data=json.dumps(payload),
                                  content_type='application/json')
            assert response.status_code == 201
            todos.append(json.loads(response.data)['id'])
        
        # Get all todos
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 5
        
        # Update some todos
        for todo_id in todos[:3]:
            payload = {'completed': True}
            response = client.put(f'/api/todos/{todo_id}',
                                 data=json.dumps(payload),
                                 content_type='application/json')
            assert response.status_code == 200
        
        # Delete some todos
        for todo_id in todos[3:]:
            response = client.delete(f'/api/todos/{todo_id}')
            assert response.status_code == 200
        
        # Verify final state
        response = client.get('/api/todos')
        data = json.loads(response.data)
        assert len(data) == 3
        assert all(todo['completed'] for todo in data)

# Made with Bob
