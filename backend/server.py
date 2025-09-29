"""A simple Flask server for the HTTP Request Smuggling demo."""
from flask import Flask, request, render_template

app = Flask(__name__, template_folder='/app/public')

# This is a simple simulation of a server that prefers Transfer-Encoding.
# In a real scenario, this behavior is implicit in the server software (e.g., Gunicorn, uWSGI).
# For this demo, any POST request will be handled by the vulnerable endpoint.

@app.route('/', methods=['GET', 'POST'])
def home():
    """Handle GET requests for the homepage and POST requests for the demo."""
    # Serve the index.html on GET request
    if request.method == 'GET':
        # The template folder is set to /app/public via the volume mount
        return render_template('index.html')

    # Process the POST request
    # This simulates the backend processing the (potentially smuggled) request
    body = request.get_data(as_text=True)
    print(f"--- Backend received request ---")
    print(f"Headers: {request.headers}")
    print(f"Body: {body}")
    print(f"------------------------------")
    
    # Check if the request looks like a smuggled one
    if body.startswith('SMUGGLED'):
        return "Smuggled request detected!", 400
        
    return "Request received by backend.", 200
