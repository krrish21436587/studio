# **App Name**: Narrative Validator

## Core Features:

- Data Ingestion and Chunking: Use Pathway to load novels and backstories, chunk the novels intelligently (event-based or semantic), and prepare the data for downstream processing.
- Backstory Claim Extraction: Parse the backstory into structured claims (early events, beliefs, motivations, assumptions) using an LLM tool.
- Relevant Passage Retrieval: For each claim, retrieve relevant passages from the novel using Pathway and a vector store, incorporating hierarchical chunking and re-ranking.
- Compatibility Scoring: Score the compatibility between each claim and the retrieved passages, detecting contradiction, implausibility, or support using an LLM tool.
- Global Consistency Classification: Aggregate the compatibility scores (contradiction, causal violation, temporal consistency, character consistency) and use a threshold to output a final binary decision (consistent or inconsistent).
- Evidence Rationale Generation: Generate an evidence rationale by quoting relevant passages from the novel, linking each quote to a backstory claim, and explaining constraint/support/contradiction. Uses LLM to justify choice.
- Results Export: Generate a results.csv file with story_id, prediction, and rationale.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) to evoke a sense of logic, intellect, and information processing.
- Background color: Light gray (#F0F2F5), providing a neutral backdrop for clear presentation of text and results.
- Accent color: Vibrant orange (#FF9800) to highlight important claims or constraints, indicating key evidence in the narrative analysis.
- Headline font: 'Space Grotesk' sans-serif, to maintain a modern, technological and analytical feeling. Body text: 'Inter' sans-serif to maximize readability for medium length sections of supporting documentation.
- Code font: 'Source Code Pro' for filepaths in the user interface, because readability is essential
- Clearly separate input, processing, and output sections in the UI for a clean, step-by-step understanding of the analysis.
- Use simple, informative icons to represent different types of constraints and scores (e.g., contradiction, support, consistency).