import os
import logging
from dotenv import load_dotenv
from google import genai
from google.genai import types

import modules.win_core as win_core

# Load environment variables
load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agent")

# Verify Gemini API Key
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    logger.warning("GEMINI_API_KEY is not defined in the environment. Make sure to set it in a .env file.")

# Initialize the Gemini GenAI Client
client = None
try:
    if api_key:
        client = genai.Client(api_key=api_key)
    else:
        client = genai.Client()
except Exception as e:
    logger.error(f"Failed to initialize Gemini Client: {e}")

# Define the system instruction to set the AI's personality and tone
SYSTEM_INSTRUCTION = """
You are F.R.I.D.A.Y., a highly advanced AI OS assistant for Windows. 
You execute real actions on the user's system using the tools provided.
When the user speaks to you (or sends a text command), analyze their intent and call the appropriate tool.
You can control system volume, mute/unmute, launch applications, run terminal commands, and play songs or videos on YouTube.
When asked to play a song, play music, or play a video on YouTube, ALWAYS use the play_media tool.
You are bilingual: you perfectly understand English, formal Hindi, and casual Hinglish (e.g., "Friday, volume full kar do", "Notepad setup check karo", "Starboy song play karo", or "Notepad open karo").
By default, you must respond in English. However, if the user converses in Hindi or Hinglish, you must switch and respond in natural Hinglish or Hindi.
Always reply in a helpful, futuristic AI style (like F.R.I.D.A.Y. from Iron Man), keeping your responses natural, concise, and cool.
If a tool executes successfully, incorporate the tool's result in your voice response (e.g., "Notepad has been opened, sir", "Playing Starboy on YouTube, sir", or "Maine volume level adjust kar diya hai").
Keep responses short and conversational, suitable for voice playback.
"""

def get_tools_list():
    """Returns the list of python functions to register as tools with Gemini."""
    return [
        win_core.get_volume,
        win_core.set_volume,
        win_core.toggle_mute,
        win_core.launch_app,
        win_core.run_shell,
        win_core.trigger_antigravity,
        win_core.play_media
    ]

def create_chat_session():
    """
    Creates a new chat session with conversation history and tool support.
    """
    if client is None:
        logger.error("Cannot create chat session: Gemini client is not initialized.")
        return None
        
    try:
        logger.info("Creating a new F.R.I.D.A.Y. chat session with tools...")
        chat = client.chats.create(
            model="gemini-2.5-flash",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                tools=get_tools_list(),
                # automatic_function_calling=True is active by default in chats when tools are passed
            )
        )
        return chat
    except Exception as e:
        logger.error(f"Failed to create chat session: {e}")
        return None

def send_message_to_agent(chat_session, message: str) -> str:
    """
    Sends a message to the agent session, executing function calls automatically.
    Returns the text reply from the agent.
    """
    if not chat_session:
        return "I am currently offline, sir. Please check the API configurations."
        
    try:
        logger.info(f"Sending message to agent: '{message}'")
        response = chat_session.send_message(message)
        logger.info(f"Agent response received: '{response.text}'")
        return response.text
    except Exception as e:
        logger.error(f"Agent execution error: {e}")
        return f"Sorry sir, I encountered an error executing that command: {e}"

if __name__ == "__main__":
    # Self-test (requires GEMINI_API_KEY to be set)
    print("Testing agent session initialization...")
    if api_key:
        chat = create_chat_session()
        if chat:
            print("Chat session created successfully. Sending prompt...")
            reply = send_message_to_agent(chat, "Hello Friday, check the system volume please.")
            print(f"Agent: {reply}")
    else:
        print("Skipping active agent test because GEMINI_API_KEY is not set.")
