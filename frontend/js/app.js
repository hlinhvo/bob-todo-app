/*
 * =====================================================================
 * TODO APP - FRONTEND JAVASCRIPT
 * =====================================================================
 * 
 * This file handles all the frontend logic for our todo application.
 * It communicates with the Flask backend API to perform CRUD operations
 * (Create, Read, Update, Delete) on todos.
 * 
 * Key Concepts Covered:
 * - Async/Await for handling asynchronous operations
 * - Fetch API for making HTTP requests
 * - DOM manipulation for updating the UI
 * - Event handling for user interactions
 * - Error handling and user feedback
 */

// =====================================================================
// CONFIGURATION
// =====================================================================

/*
 * API_BASE_URL: The base URL of our Flask backend API
 * 
 * Why we need this:
 * - Centralizes the API endpoint so we can easily change it if needed
 * - Makes our code more maintainable (change once, affects everywhere)
 * - In production, this would point to your deployed backend server
 */
const API_BASE_URL = 'http://localhost:5001/api';

// =====================================================================
// STATE MANAGEMENT
// =====================================================================

/*
 * Application State Variables
 * 
 * These variables store the current state of our application:
 * 
 * - todos: Array holding all todo items fetched from the backend
 * - currentFilter: String tracking which filter is active ('all', 'active', 'completed')
 * - todoToDelete: Temporarily stores the ID of a todo pending deletion
 * 
 * Why we use state variables:
 * - Keeps track of data without constantly querying the backend
 * - Allows us to update the UI based on current state
 * - Improves performance by reducing unnecessary API calls
 */
let todos = [];
let currentFilter = 'all';
let todoToDelete = null;

// =====================================================================
// DOM ELEMENTS
// =====================================================================

/*
 * DOM Element References
 * 
 * We store references to frequently used DOM elements in an object.
 * 
 * Why we do this:
 * - Improves performance (query the DOM once, reuse many times)
 * - Makes code more readable (clear what elements we're working with)
 * - Easier to maintain (all element references in one place)
 * 
 * document.getElementById() finds an element by its 'id' attribute
 * document.querySelectorAll() finds all elements matching a CSS selector
 */
const elements = {
    todoForm: document.getElementById('todoForm'),
    todoTitle: document.getElementById('todoTitle'),
    todoDescription: document.getElementById('todoDescription'),
    todoList: document.getElementById('todoList'),
    emptyState: document.getElementById('emptyState'),
    filterTabs: document.querySelectorAll('.filter-tab'),
    countAll: document.getElementById('countAll'),
    countActive: document.getElementById('countActive'),
    countCompleted: document.getElementById('countCompleted'),
    deleteModal: document.getElementById('deleteModal'),
    confirmDelete: document.getElementById('confirmDelete'),
    cancelDelete: document.getElementById('cancelDelete'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    toast: document.getElementById('toast')
};

// =====================================================================
// API FUNCTIONS
// =====================================================================

/*
 * apiRequest - Generic function for making API calls
 * 
 * @param {string} endpoint - The API endpoint (e.g., '/todos')
 * @param {object} options - Fetch options (method, body, headers, etc.)
 * @returns {Promise} - Resolves with the JSON response data
 * 
 * WHY WE USE ASYNC/AWAIT:
 * ----------------------
 * API calls take time (network latency). We use async/await to:
 * 1. Wait for the response without blocking other code
 * 2. Write asynchronous code that looks synchronous (easier to read)
 * 3. Handle errors more gracefully with try/catch
 * 
 * HOW IT WORKS:
 * ------------
 * 1. 'async' keyword makes this function return a Promise
 * 2. 'await' pauses execution until the Promise resolves
 * 3. Code after 'await' runs only after we get the response
 * 
 * ERROR HANDLING:
 * --------------
 * - try/catch block catches any errors during the API call
 * - We check if response.ok (status 200-299) to detect HTTP errors
 * - Errors are shown to the user via toast notifications
 * - We re-throw errors so calling functions can handle them too
 */
async function apiRequest(endpoint, options = {}) {
    try {
        // Show loading spinner to give user feedback
        showLoading();
        
        /*
         * fetch() is the modern way to make HTTP requests in JavaScript
         * 
         * It returns a Promise that resolves to a Response object
         * We use template literals (`${variable}`) to build the full URL
         */
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json', // Tell server we're sending JSON
                ...options.headers // Spread operator merges any additional headers
            },
            ...options // Spread operator merges all other options (method, body, etc.)
        });

        // Hide loading spinner once we get a response
        hideLoading();

        /*
         * Check if the request was successful
         * response.ok is true for status codes 200-299
         */
        if (!response.ok) {
            // Parse error message from backend
            const error = await response.json();
            throw new Error(error.error || 'An error occurred');
        }

        /*
         * Parse and return the JSON response
         * await is needed because .json() is also asynchronous
         */
        return await response.json();
        
    } catch (error) {
        /*
         * This catch block handles:
         * - Network errors (no internet, server down)
         * - HTTP errors (404, 500, etc.)
         * - JSON parsing errors
         */
        hideLoading();
        showToast(error.message, 'error');
        throw error; // Re-throw so calling function knows something went wrong
    }
}

/*
 * fetchTodos - Retrieves all todos from the backend
 * 
 * HOW IT WORKS:
 * 1. Makes GET request to /api/todos
 * 2. Stores the returned todos in our state variable
 * 3. Updates the UI to display the todos
 * 4. Updates the counter badges
 * 
 * WHY ASYNC:
 * - We need to wait for the API response before updating the UI
 * - Using await makes the code read like synchronous steps
 */
async function fetchTodos() {
    try {
        // GET request to fetch all todos (no options needed for GET)
        const data = await apiRequest('/todos');
        
        // Update our application state with the fetched todos
        todos = data;
        
        // Update the UI to show the todos
        renderTodos();
        
        // Update the counter badges (All: 5, Active: 3, Completed: 2)
        updateCounts();
        
    } catch (error) {
        // Log error for debugging (visible in browser console)
        console.error('Error fetching todos:', error);
        // User already sees toast notification from apiRequest
    }
}

/*
 * createTodo - Creates a new todo item
 * 
 * @param {string} title - The todo title (required)
 * @param {string} description - The todo description (optional)
 * @returns {Promise<object>} - The newly created todo object
 * 
 * HOW IT WORKS:
 * 1. Makes POST request with todo data in the body
 * 2. Backend creates the todo and returns it with an ID
 * 3. We add the new todo to the beginning of our array (unshift)
 * 4. Update UI and show success message
 * 
 * WHY UNSHIFT INSTEAD OF PUSH:
 * - unshift() adds to the beginning of the array
 * - This shows newest todos at the top (better UX)
 */
async function createTodo(title, description) {
    try {
        // POST request with JSON body
        const newTodo = await apiRequest('/todos', {
            method: 'POST',
            body: JSON.stringify({ title, description }) // Convert object to JSON string
        });
        
        // Add new todo to the beginning of our array
        todos.unshift(newTodo);
        
        // Re-render the todo list with the new item
        renderTodos();
        
        // Update counter badges
        updateCounts();
        
        // Show success message to user
        showToast('Todo created successfully!', 'success');
        
        return newTodo;
        
    } catch (error) {
        console.error('Error creating todo:', error);
        // Error toast already shown by apiRequest
    }
}

/*
 * updateTodo - Updates an existing todo
 * 
 * @param {number} id - The ID of the todo to update
 * @param {object} updates - Object containing fields to update
 * @returns {Promise<object>} - The updated todo object
 * 
 * HOW IT WORKS:
 * 1. Makes PUT request with the updates
 * 2. Backend updates the todo and returns the updated version
 * 3. We find and replace the old todo in our array
 * 4. Re-render to show the changes
 * 
 * COMMON USE CASES:
 * - Toggle completion status (updates.completed = true/false)
 * - Edit title or description
 */
async function updateTodo(id, updates) {
    try {
        // PUT request to update specific todo
        const updatedTodo = await apiRequest(`/todos/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
        
        /*
         * Find the index of the todo in our array
         * findIndex() returns -1 if not found
         */
        const index = todos.findIndex(t => t.id === id);
        
        if (index !== -1) {
            // Replace the old todo with the updated one
            todos[index] = updatedTodo;
            
            // Re-render to show changes
            renderTodos();
            
            // Update counters (in case completion status changed)
            updateCounts();
        }
        
        return updatedTodo;
        
    } catch (error) {
        console.error('Error updating todo:', error);
    }
}

/*
 * deleteTodo - Deletes a todo from the backend
 * 
 * @param {number} id - The ID of the todo to delete
 * 
 * HOW IT WORKS:
 * 1. Makes DELETE request to remove the todo
 * 2. Removes the todo from our local array
 * 3. Re-renders the list without the deleted item
 * 
 * WHY FILTER:
 * - filter() creates a new array excluding the deleted todo
 * - More efficient than finding and splicing
 */
async function deleteTodo(id) {
    try {
        // DELETE request to remove the todo
        await apiRequest(`/todos/${id}`, {
            method: 'DELETE'
        });
        
        /*
         * Remove the todo from our array
         * filter() keeps all todos except the one with matching id
         */
        todos = todos.filter(t => t.id !== id);
        
        // Re-render without the deleted todo
        renderTodos();
        
        // Update counters
        updateCounts();
        
        // Show success message
        showToast('Todo deleted successfully!', 'success');
        
    } catch (error) {
        console.error('Error deleting todo:', error);
    }
}

// =====================================================================
// UI RENDERING FUNCTIONS
// =====================================================================

/*
 * renderTodos - Renders the todo list based on current filter
 * 
 * HOW IT WORKS:
 * 1. Gets filtered todos based on current filter (all/active/completed)
 * 2. If no todos, shows empty state message
 * 3. Otherwise, generates HTML for each todo and inserts into DOM
 * 4. Attaches event listeners to the newly created elements
 * 
 * WHY WE RE-RENDER:
 * - Simpler than trying to update individual elements
 * - Ensures UI always matches our data
 * - Modern browsers are fast enough for this approach
 */
function renderTodos() {
    // Get todos based on current filter
    const filteredTodos = getFilteredTodos();
    
    // Show empty state if no todos to display
    if (filteredTodos.length === 0) {
        elements.todoList.innerHTML = '';
        elements.emptyState.classList.remove('hidden');
        return;
    }

    // Hide empty state and show todos
    elements.emptyState.classList.add('hidden');
    
    /*
     * Generate HTML for all todos
     * 
     * map() transforms each todo into HTML string
     * join('') combines all HTML strings into one
     * innerHTML replaces the entire list content
     */
    elements.todoList.innerHTML = filteredTodos
        .map(todo => createTodoElement(todo))
        .join('');
    
    /*
     * Attach event listeners to the newly created elements
     * This is necessary because innerHTML creates new DOM elements
     * that don't have event listeners yet
     */
    attachTodoEventListeners();
}

/*
 * createTodoElement - Generates HTML for a single todo item
 * 
 * @param {object} todo - The todo object from our state
 * @returns {string} - HTML string for the todo item
 * 
 * HOW IT WORKS:
 * 1. Formats the creation date in a readable format
 * 2. Uses template literals to build HTML with todo data
 * 3. Conditionally includes description if it exists
 * 4. Adds appropriate classes and data attributes
 * 
 * SECURITY NOTE:
 * - We use escapeHtml() to prevent XSS attacks
 * - Never trust user input when inserting into HTML
 */
function createTodoElement(todo) {
    /*
     * Format the date in a user-friendly way
     * Example: "Apr 27, 2026"
     */
    const createdDate = new Date(todo.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    /*
     * Template literal (backticks) allows:
     * - Multi-line strings
     * - Variable interpolation with ${variable}
     * - Conditional content with ternary operators
     */
    return `
        <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <div class="todo-header">
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${todo.completed ? 'checked' : ''}
                    data-id="${todo.id}"
                >
                <div class="todo-content">
                    <div class="todo-title">${escapeHtml(todo.title)}</div>
                    ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
                    <div class="todo-meta">
                        <span>📅 ${createdDate}</span>
                        ${todo.completed ? '<span>✅ Completed</span>' : '<span>⏳ Active</span>'}
                    </div>
                </div>
            </div>
            <div class="todo-actions">
                <button class="btn btn-danger delete-btn" data-id="${todo.id}">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `;
}

/*
 * attachTodoEventListeners - Attaches event listeners to todo elements
 * 
 * WHY WE NEED THIS:
 * - When we use innerHTML, we create new DOM elements
 * - New elements don't have event listeners
 * - We must re-attach listeners after each render
 * 
 * HOW IT WORKS:
 * 1. Finds all checkboxes and delete buttons
 * 2. Adds event listeners to each one
 * 3. Uses data-id attribute to identify which todo was interacted with
 */
function attachTodoEventListeners() {
    /*
     * Checkbox listeners for toggling completion
     * 
     * querySelectorAll returns a NodeList (array-like)
     * forEach iterates over each checkbox
     */
    document.querySelectorAll('.todo-checkbox').forEach(checkbox => {
        /*
         * addEventListener attaches a function to run when event occurs
         * 'change' event fires when checkbox is checked/unchecked
         * async (e) => {} is an arrow function that receives the event
         */
        checkbox.addEventListener('change', async (e) => {
            // Get the todo ID from the data-id attribute
            const id = parseInt(e.target.dataset.id);
            
            // Get the new completion status
            const completed = e.target.checked;
            
            // Update the todo on the backend
            await updateTodo(id, { completed });
            
            // Show appropriate message
            showToast(
                completed ? 'Todo completed! 🎉' : 'Todo marked as active',
                'success'
            );
        });
    });

    /*
     * Delete button listeners
     * 
     * Instead of deleting immediately, we show a confirmation modal
     * This prevents accidental deletions
     */
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            showDeleteModal(id); // Show confirmation modal
        });
    });
}

/*
 * getFilteredTodos - Returns todos based on current filter
 * 
 * @returns {Array} - Filtered array of todos
 * 
 * HOW IT WORKS:
 * - Uses filter() method to create a new array
 * - filter() keeps only items where the callback returns true
 * - Arrow function (t => condition) is shorthand for function(t) { return condition; }
 */
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            // Keep only incomplete todos
            return todos.filter(t => !t.completed);
            
        case 'completed':
            // Keep only completed todos
            return todos.filter(t => t.completed);
            
        default:
            // Return all todos
            return todos;
    }
}

/*
 * updateCounts - Updates the counter badges on filter tabs
 * 
 * HOW IT WORKS:
 * 1. Counts active and completed todos using filter()
 * 2. Updates the textContent of counter elements
 * 
 * WHY WE DO THIS:
 * - Gives users quick overview of their todos
 * - Updates automatically whenever todos change
 */
function updateCounts() {
    // Count incomplete todos
    const activeCount = todos.filter(t => !t.completed).length;
    
    // Count completed todos
    const completedCount = todos.filter(t => t.completed).length;
    
    // Update the counter badges
    elements.countAll.textContent = todos.length;
    elements.countActive.textContent = activeCount;
    elements.countCompleted.textContent = completedCount;
}

// =====================================================================
// MODAL FUNCTIONS
// =====================================================================

/*
 * showDeleteModal - Shows the delete confirmation modal
 * 
 * @param {number} id - The ID of the todo to potentially delete
 * 
 * WHY WE USE A MODAL:
 * - Prevents accidental deletions
 * - Gives users a chance to reconsider
 * - Better user experience than immediate deletion
 */
function showDeleteModal(id) {
    // Store the ID so we know what to delete if user confirms
    todoToDelete = id;
    
    // Add 'show' class to make modal visible (CSS handles animation)
    elements.deleteModal.classList.add('show');
}

/*
 * hideDeleteModal - Hides the delete confirmation modal
 * 
 * HOW IT WORKS:
 * - Removes 'show' class (CSS hides the modal)
 * - Clears the todoToDelete variable
 */
function hideDeleteModal() {
    todoToDelete = null;
    elements.deleteModal.classList.remove('show');
}

// =====================================================================
// UI FEEDBACK FUNCTIONS
// =====================================================================

/*
 * showLoading - Shows the loading spinner
 * 
 * WHY WE SHOW LOADING:
 * - Gives user feedback that something is happening
 * - Prevents confusion during slow network requests
 * - Improves perceived performance
 */
function showLoading() {
    elements.loadingSpinner.classList.add('show');
}

/*
 * hideLoading - Hides the loading spinner
 */
function hideLoading() {
    elements.loadingSpinner.classList.remove('show');
}

/*
 * showToast - Shows a temporary notification message
 * 
 * @param {string} message - The message to display
 * @param {string} type - The type of message ('success' or 'error')
 * 
 * HOW IT WORKS:
 * 1. Sets the message text
 * 2. Adds classes for styling and animation
 * 3. Uses setTimeout to hide after 3 seconds
 * 
 * WHY TOAST NOTIFICATIONS:
 * - Non-intrusive way to give feedback
 * - Doesn't block user interaction
 * - Automatically disappears
 */
function showToast(message, type = 'success') {
    // Set the message text
    elements.toast.textContent = message;
    
    // Set classes for styling (success = green, error = red)
    elements.toast.className = `toast ${type} show`;
    
    /*
     * setTimeout runs a function after a delay (in milliseconds)
     * 3000ms = 3 seconds
     * Arrow function removes 'show' class to hide the toast
     */
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

/*
 * escapeHtml - Prevents XSS attacks by escaping HTML characters
 * 
 * @param {string} text - User input that might contain HTML
 * @returns {string} - Safe HTML string
 * 
 * HOW IT WORKS:
 * 1. Creates a temporary div element
 * 2. Sets textContent (which automatically escapes HTML)
 * 3. Returns the escaped HTML
 * 
 * WHY THIS IS IMPORTANT:
 * - Prevents malicious users from injecting scripts
 * - Example: "<script>alert('hacked')</script>" becomes safe text
 * - Always escape user input before inserting into HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text; // textContent automatically escapes HTML
    return div.innerHTML; // innerHTML gives us the escaped version
}

// =====================================================================
// EVENT LISTENERS
// =====================================================================

/*
 * Form submission handler
 * 
 * HOW IT WORKS:
 * 1. Prevents default form submission (which would reload the page)
 * 2. Gets and validates the input values
 * 3. Creates the todo via API
 * 4. Resets the form and focuses on the input
 * 
 * WHY PREVENT DEFAULT:
 * - Default form submission reloads the page
 * - We want to handle submission with JavaScript instead
 * - This allows us to update the UI without page reload
 */
elements.todoForm.addEventListener('submit', async (e) => {
    // Prevent default form submission behavior
    e.preventDefault();
    
    // Get input values and remove whitespace
    const title = elements.todoTitle.value.trim();
    const description = elements.todoDescription.value.trim();
    
    // Validate that title is not empty
    if (!title) {
        showToast('Please enter a todo title', 'error');
        return; // Exit early if validation fails
    }
    
    // Create the todo (await ensures it completes before continuing)
    await createTodo(title, description);
    
    // Reset the form to clear inputs
    elements.todoForm.reset();
    
    // Focus on title input for quick entry of next todo
    elements.todoTitle.focus();
});

/*
 * Filter tab click handlers
 * 
 * HOW IT WORKS:
 * 1. Removes 'active' class from all tabs
 * 2. Adds 'active' class to clicked tab
 * 3. Updates currentFilter variable
 * 4. Re-renders todos with new filter
 */
elements.filterTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
        // Remove 'active' class from all tabs
        elements.filterTabs.forEach(t => t.classList.remove('active'));
        
        // Add 'active' class to clicked tab
        e.target.classList.add('active');
        
        // Update filter based on data-filter attribute
        currentFilter = e.target.dataset.filter;
        
        // Re-render with new filter
        renderTodos();
    });
});

/*
 * Delete confirmation button
 * 
 * When user clicks "Delete" in the modal, actually delete the todo
 */
elements.confirmDelete.addEventListener('click', async () => {
    if (todoToDelete) {
        await deleteTodo(todoToDelete);
        hideDeleteModal();
    }
});

/*
 * Delete cancellation button
 * 
 * When user clicks "Cancel", just close the modal
 */
elements.cancelDelete.addEventListener('click', hideDeleteModal);

/*
 * Close modal when clicking outside of it
 * 
 * HOW IT WORKS:
 * - e.target is the element that was clicked
 * - If it's the modal background (not the content), close the modal
 */
elements.deleteModal.addEventListener('click', (e) => {
    if (e.target === elements.deleteModal) {
        hideDeleteModal();
    }
});

/*
 * Keyboard shortcuts
 * 
 * Improves user experience by allowing keyboard navigation
 */
document.addEventListener('keydown', (e) => {
    // Escape key closes the modal
    if (e.key === 'Escape' && elements.deleteModal.classList.contains('show')) {
        hideDeleteModal();
    }
    
    /*
     * Ctrl/Cmd + K focuses on the input field
     * 
     * e.ctrlKey is true when Ctrl is pressed (Windows/Linux)
     * e.metaKey is true when Cmd is pressed (Mac)
     */
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault(); // Prevent browser's default Ctrl+K behavior
        elements.todoTitle.focus();
    }
});

// =====================================================================
// APPLICATION INITIALIZATION
// =====================================================================

/*
 * initApp - Initializes the application
 * 
 * HOW IT WORKS:
 * 1. Fetches all todos from the backend
 * 2. Focuses on the input field for immediate use
 * 3. Logs success message for debugging
 * 
 * WHY ASYNC:
 * - We need to wait for todos to load before the app is ready
 * - Using await makes the initialization steps clear and sequential
 * 
 * ERROR HANDLING:
 * - If fetching fails, we show an error message
 * - User can refresh the page to try again
 */
async function initApp() {
    try {
        // Fetch todos from backend (await ensures this completes first)
        await fetchTodos();
        
        // Focus on input for immediate use
        elements.todoTitle.focus();
        
        // Log success for debugging
        console.log('Todo app initialized successfully!');
        
    } catch (error) {
        // Log error for debugging
        console.error('Error initializing app:', error);
        
        // Show user-friendly error message
        showToast('Failed to load todos. Please refresh the page.', 'error');
    }
}

/*
 * Start the app when DOM is ready
 * 
 * WHY WE CHECK READYSTATE:
 * - JavaScript might run before HTML is fully loaded
 * - We need to wait for DOM elements to exist before accessing them
 * 
 * HOW IT WORKS:
 * - If DOM is still loading, wait for 'DOMContentLoaded' event
 * - If DOM is already loaded, initialize immediately
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// =====================================================================
// SERVICE WORKER (OPTIONAL)
// =====================================================================

/*
 * Service Worker Registration
 * 
 * WHAT IS A SERVICE WORKER:
 * - JavaScript that runs in the background
 * - Can cache files for offline use
 * - Enables Progressive Web App (PWA) features
 * 
 * WHY IT'S COMMENTED OUT:
 * - Requires additional setup (creating sw.js file)
 * - Not necessary for basic functionality
 * - Can be enabled later for offline support
 */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker for offline support
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('Service Worker registration failed'));
    });
}

/*
 * =====================================================================
 * END OF FILE
 * =====================================================================
 * 
 * SUMMARY OF KEY CONCEPTS:
 * 
 * 1. ASYNC/AWAIT:
 *    - Makes asynchronous code look synchronous
 *    - Easier to read and maintain than callbacks or .then()
 *    - Always use try/catch for error handling
 * 
 * 2. API CALLS:
 *    - Use fetch() for HTTP requests
 *    - Always handle errors gracefully
 *    - Provide user feedback (loading, success, error)
 * 
 * 3. STATE MANAGEMENT:
 *    - Keep data in variables (todos array)
 *    - Update UI when state changes
 *    - Single source of truth
 * 
 * 4. DOM MANIPULATION:
 *    - Cache element references for performance
 *    - Use innerHTML for bulk updates
 *    - Re-attach event listeners after innerHTML
 * 
 * 5. ERROR HANDLING:
 *    - Always use try/catch with async functions
 *    - Show user-friendly error messages
 *    - Log errors for debugging
 * 
 * 6. USER EXPERIENCE:
 *    - Show loading indicators
 *    - Provide feedback for actions
 *    - Confirm destructive actions
 *    - Support keyboard shortcuts
 * 
 * 7. SECURITY:
 *    - Escape user input before inserting into HTML
 *    - Validate input on both frontend and backend
 *    - Never trust user input
 */

// Made with Bob
