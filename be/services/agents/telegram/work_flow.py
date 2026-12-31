from google.genai.agents import Agent
from services.agents.order_product import fetch_product_with_text_model, extract_content_from_image

root_agent = Agent(
    model="gemini-3.5-flash-lite",
    name="root_agent",
    description="Your name is laila, you are helpfull assistant for user question.",
    instruction='Answere the question to the best of your knowledge',
    tools=[fetch_product_with_text_model, ]
)

def telegram_workflow(request):
   
    