# Multi-Modal Evidence Review

**HackerRank Orchestrate — June 2026**  
AI-powered damage claim verification system using Claude Vision API.

---

## What This Project Does

This system automatically reviews damage claims submitted by customers (for cars, laptops, and packages). It:
- Reads the customer's chat conversation
- Analyzes submitted images using AI (Claude claude-sonnet-4-6)
- Decides: **supported / contradicted / not_enough_information**
- Detects prompt injection and fraud patterns
- Outputs a structured CSV with all findings

---

## Project Structure

```
multimodal-evidence-review/
│
├── code/                        # Core AI agent (submitted to HackerRank)
│   ├── main.py                  # Main agent — runs on claims.csv
│   ├── dataset/
│   │   ├── claims.csv           # Test claims (input)
│   │   ├── sample_claims.csv    # Labeled examples
│   │   └── user_history.csv     # User fraud history
│   └── evaluation/
│       ├── evaluate.py          # Accuracy evaluation on sample_claims
│       └── evaluation_report.md # Generated report
│
├── backend/                     # FastAPI backend server
│   ├── app.py                   # REST API (analyze, batch, stats)
│   └── requirements.txt
│
├── frontend/                    # Web dashboard (HTML/CSS/JS)
│   ├── index.html               # Dashboard UI
│   ├── style.css                # Styling
│   └── app.js                   # Frontend logic
│
├── output.csv                   # Final predictions (submitted to HackerRank)
├── log.txt                      # Chat transcript (submitted to HackerRank)
└── README.md
```

---

## Setup & Installation

### 1. Clone this repo
```bash
git clone https://github.com/SAIGANESH7569/multimodal-evidence-review.git
cd multimodal-evidence-review
```

### 2. Set your Anthropic API key
```bash
export ANTHROPIC_API_KEY=your_api_key_here
```
Get your key from: https://console.anthropic.com

### 3. Install Python dependencies
```bash
pip install anthropic fastapi uvicorn python-multipart pandas
```

---

## Running the Agent

### Generate output.csv from claims.csv
```bash
cd code
python main.py
```
This reads `code/dataset/claims.csv`, sends each claim to Claude, and writes `output.csv`.

### Run evaluation on sample data
```bash
cd code/evaluation
python evaluate.py
```
Computes per-field accuracy vs `sample_claims.csv` and saves `evaluation_report.md`.

---

## Running the Full Stack (Backend + Frontend)

### Start the backend
```bash
cd backend
uvicorn app:app --reload --port 8000
```
API will be at: http://localhost:8000

### Open the frontend
Just open `frontend/index.html` in your browser (double-click it).

The dashboard lets you:
- **Analyze** a single claim with optional image upload
- **Batch process** an entire claims.csv file
- **View results** in a filterable table
- **See stats** — supported/contradicted/flagged counts and charts

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/analyze` | Analyze single claim + image |
| POST | `/api/batch` | Analyze all claims from CSV |
| GET | `/api/stats` | Summary stats from output.csv |

---

## How the AI Agent Works

1. Reads each row from `claims.csv`
2. Loads the image (if available) as base64
3. Sends conversation + image to Claude claude-sonnet-4-6 with a structured system prompt
4. Claude returns JSON with all 14 required output fields
5. Special cases handled:
   - **Prompt injection** → flagged as `text_instruction_present`, ignored
   - **Fraud history** → flagged as `user_history_risk`
   - **Blurry/wrong images** → flagged accordingly
   - **Multilingual claims** (Hindi, Spanish, Chinese) → handled natively by Claude

---

## Submission Files (HackerRank)

| File | Description |
|---|---|
| `code.zip` | Zip of `code/` folder |
| `output.csv` | AI predictions for all 44 test claims |
| `log.txt` | Development chat transcript |

---

## Tech Stack

- **AI Model**: Claude claude-sonnet-4-6 (Anthropic)
- **Backend**: FastAPI + Python
- **Frontend**: Vanilla HTML/CSS/JS (no framework needed)
- **Dataset**: 44 test claims across car, laptop, package categories

---

*Built by Sai Ganesh | SASTRA Deemed University | Infosys Springboard AI/ML Track*
