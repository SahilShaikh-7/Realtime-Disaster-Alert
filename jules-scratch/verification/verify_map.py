import time
from playwright.sync_api import sync_playwright, Page, expect

def verify_map_loads(page: Page):
    """
    This script verifies that the disaster map application loads correctly.
    """
    # 1. Navigate to the application
    # The backend server serves the frontend on port 8080
    page.goto("http://localhost:8080")

    # 2. Wait for the page to load by checking the title
    # The default title from the Vite template is "Vite + React"
    expect(page).to_have_title("Vite + React", timeout=10000)

    # 3. Wait a moment for the map to initialize
    time.sleep(3)

    # 4. Take a screenshot
    screenshot_path = "jules-scratch/verification/disaster_map_preview.png"
    page.screenshot(path=screenshot_path)
    print(f"Screenshot saved to {screenshot_path}")

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        verify_map_loads(page)
        browser.close()

if __name__ == "__main__":
    main()
