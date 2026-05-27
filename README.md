## Getting Started

Follow these steps to set up the project locally for development.

### Prerequisites

Have the following installed on your machine:
* **Node.js** (v18+ recommended) & **npm** (comes bundled with Node)
* **Python** (v3.10+ recommended) & **pip**

### Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/your-username/your-repo-name.git](https://github.com/hjblloop/NewFormProject)
   cd NewFormProject

2. Setting up server
    cd server
    
    # create virtual environment
    python -m venv venv 
    # Activate environment (macOS/Linux)
    source venv/bin/activate
    # Activate environment (Windows)
    .\venv\Scripts\activate

    pip install -r requirements.txt

3. Setting up frontend
    cd ../frontend
    # install dependencies
    npm install

### Running the program

Open two terminals

Terminal 1: 
    1. cd server
    2. python server.py

Terminal 2:
    1. cd frontend
    2. npm run dev
