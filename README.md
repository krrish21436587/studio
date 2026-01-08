# Narrative Validator

This is a Next.js application that uses AI to perform long narrative consistency reasoning. It helps authors and editors ensure that a character's backstory is consistent with the events and details within a novel.

## How it works

The application takes two text files as input:
1.  **The Novel:** The full text of the story.
2.  **The Backstory:** The character's backstory.

It then uses a series of AI-powered steps:
1.  **Claim Extraction:** It extracts key claims (e.g., early events, beliefs, motivations) from the backstory text.
2.  **Compatibility Scoring:** For each claim, it searches for relevant passages in the novel and scores their compatibility. It detects support, implausibilities, and direct contradictions.
3.  **Rationale Generation:** It generates an overall rationale explaining the consistency (or inconsistency) between the two texts, citing evidence from the novel.

## Running the application locally

To run the application on your local machine, follow these steps:

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Run the development server:**
    ```bash
    npm run dev
    ```

3.  **Access the application:**
    Open your web browser and navigate to [http://localhost:9002](http://localhost:9002).
