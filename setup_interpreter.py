#!C:\Users\HP\AppData\Local\Microsoft\WindowsApps\PythonSoftwareFoundation.Python.3.11_qbz5n2kfra8p0\python.exe
"""
OpenInterpreter Setup Script for Local LM Studio Model
This script configures OpenInterpreter to work with your local Qwen2.5-Coder model
"""

import interpreter
import os

def setup_interpreter():
    """Configure OpenInterpreter for local LM Studio model"""
    
    # Configure for local LM Studio server
    interpreter.interpreter.llm.api_base = "http://localhost:1234/v1"
    interpreter.interpreter.llm.api_key = "not-needed"  # LM Studio doesn't need API key
    interpreter.interpreter.llm.model = "local-model"   # LM Studio uses this as default
    
    # Enable offline mode (no internet required)
    interpreter.interpreter.offline = True
    
    # Enable auto-run (will execute code automatically after confirmation)
    interpreter.interpreter.auto_run = False  # Set to True if you want automatic execution
    
    # Set system message for better code assistance
    interpreter.interpreter.system_message = """
    You are a helpful AI assistant that can write, execute, and modify code.
    You have access to the file system and can:
    - Create, read, edit, and delete files
    - Run Python scripts and commands
    - Install packages
    - Execute system commands
    - Run tests and debug code
    - Work with various file formats (JSON, CSV, text, etc.)
    
    Always ask for confirmation before making significant changes to files or executing potentially destructive operations.
    When editing files, show the user what changes you're making.
    """
    
    # Enable safe mode to ask for confirmation on file operations
    interpreter.interpreter.safe_mode = "ask"  # Options: "off", "ask", "auto"
    
    print("OpenInterpreter configured for local LM Studio model!")
    print("LM Studio should be running on http://localhost:1234")
    print("Model: Qwen2.5-Coder-14B-Instruct-Q4_K_M")
    print("\nStarting OpenInterpreter...")
    
    return interpreter

def start_chat():
    """Start the interactive chat"""
    try:
        # Configure the interpreter
        setup_interpreter()
        
        # Start the chat interface
        interpreter.interpreter.chat()
        
    except KeyboardInterrupt:
        print("\n\nGoodbye!")
    except Exception as e:
        print(f"Error: {e}")
        print("Make sure LM Studio is running with your model loaded!")

if __name__ == "__main__":
    start_chat()
