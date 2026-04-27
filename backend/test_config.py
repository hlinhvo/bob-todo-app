import os

class TestConfig:
    """Test configuration for Flask application."""
    
    # Get the base directory
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    
    # Use in-memory SQLite database for testing
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Flask configuration
    SECRET_KEY = 'test-secret-key'
    TESTING = True
    DEBUG = False
    
    # CORS configuration
    CORS_HEADERS = 'Content-Type'

# Made with Bob
