# NewsMirror | Multi-Source News Intelligence Platform
## 🌐 Live Demo

**[Visit NewsMirror](https://newsmirror-production.up.railway.app/)**
\<p align="center">
&#x20; \<strong>Same Story. Different Headlines. Different Perspectives.\</strong>
\</p>

\<p align="center">   A news comparison platform designed to help readers explore how different publishers report the same events. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Status-Active-success?style=for-the-badge](https://img.shields.io/badge/Status-Active-success?style=for-the-badge)" alt="Project Status"/>   \<img src="[https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)" alt="Node.js"/>   \<img src="[https://img.shields.io/badge/Express.js-API-000000?style=for-the-badge&logo=express&logoColor=white](https://img.shields.io/badge/Express.js-API-000000?style=for-the-badge\&logo=express\&logoColor=white)" alt="Express.js"/>   \<img src="[https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge\&logo=javascript\&logoColor=black)" alt="JavaScript"/> \</p>

---

## Overview

In today's digital landscape, the same event is often reported by multiple news publishers, each presenting its own headline, editorial emphasis, and perspective. Readers frequently need to visit several platforms to understand how a story is being covered.

**NewsMirror** addresses this problem by bringing news from multiple publishers into one unified platform and automatically identifying articles that discuss similar events.

Using Natural Language Processing (NLP) techniques, including **TF-IDF vectorization and Cosine Similarity**, NewsMirror analyzes textual similarities between articles and groups related coverage together.

The result is a centralized news discovery and comparison experience that encourages readers to explore multiple perspectives rather than relying on a single source.

## Key Features

| Feature                         | Description                                                                 |
| ------------------------------- | --------------------------------------------------------------------------- |
| Multi-Source Aggregation        | Fetches news articles from multiple publishers through RSS feeds.           |
| Intelligent Story Matching      | Identifies related news articles using TF-IDF and Cosine Similarity.        |
| In Focus                        | Highlights stories covered by multiple publishers.                          |
| Same Story, Different Headlines | Makes it easier to compare how different publishers present the same event. |
| Trending Stories                | Provides quick access to featured and popular news coverage.                |
| Coverage Pulse                  | Offers an overview of cross-publisher story coverage.                       |
| Breaking News Ticker            | Displays a continuously updated news ticker.                                |
| Search & Category Filtering     | Helps users discover articles by keywords and categories.                   |
| Quick Notes                     | Allows readers to save personal notes associated with news articles.        |
| Responsive Interface            | Provides an accessible browsing experience across different screen sizes.   |

## How NewsMirror Works

NewsMirror follows a backend-driven news aggregation and text-similarity pipeline.

```mermaid
flowchart TD
    A[Multiple News Publishers] --> B[RSS Feeds]
    B --> C[Node.js + Express Backend]
    C --> D[Article Extraction and Processing]
    D --> E[TF-IDF Vectorization]
    E --> F[Cosine Similarity Calculation]
    F --> G[Related Story Grouping]
    G --> H[NewsMirror Frontend]
    H --> I[News Discovery and Comparison]
```

### 1. News Collection

The backend retrieves news articles from configured publisher RSS feeds using `rss-parser`.

### 2. Article Processing

Extracted articles are normalized and processed to obtain relevant information such as headlines, descriptions, sources, categories, links, and available images.

### 3. TF-IDF Vectorization

Term Frequency–Inverse Document Frequency (TF-IDF) represents article text numerically by considering the importance of words within an article relative to the collection.

### 4. Cosine Similarity

Cosine Similarity measures the similarity between article text representations.

[
\text{Cosine Similarity}(A,B)=
\frac{A\cdot B}{|A||B|}
]

A similarity threshold is used to identify potentially related articles.

### 5. Story Grouping

Articles with sufficient textual similarity are grouped together, allowing readers to explore coverage of related events from different publishers.

### 6. Frontend Presentation

The processed news data is delivered to the frontend through the Express API and presented through NewsMirror's comparison-focused interface.

## Technology Stack

### Frontend

- **HTML5** – Semantic page structure.
- **CSS3** – Responsive layouts, styling, and visual presentation.
- **JavaScript (ES6+)** – Dynamic content rendering, filtering, search, and user interactions.

### Backend

- **Node.js** – Server-side JavaScript runtime.
- **Express.js** – Backend application and REST API.
- **rss-parser** – RSS feed extraction and parsing.
- **Natural** – Natural Language Processing and text analysis.

### Text Analysis

- TF-IDF
- Cosine Similarity
- Text preprocessing
- Similarity-based article grouping

### Browser Storage

- **LocalStorage** – Persistent storage of personal notes within the user's browser.

## Project Structure

```text
NewsMirror/
│
├── index.html              # Main application interface
├── style.css               # Styling and responsive layouts
├── script.js               # Frontend logic and interactions
│
├── server.js               # Express backend and news API
│
├── similarity-test.js      # Similarity testing
├── test-image.js           # Image extraction testing
│
├── package.json            # Project dependencies and scripts
├── package-lock.json       # Dependency lock file
├── .gitignore              # Excluded files and directories
│
└── README.md               # Project documentation
```

## Installation & Setup

Follow these steps to run NewsMirror locally.

### Prerequisites

Ensure that the following are installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/nidhyavarlyani/NewsMirror.git
```

### Step 2: Navigate to the Project

```bash
cd NewsMirror
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Backend Server

```bash
npm start
```

The backend server starts at:

```text
http://localhost:3000
```

### Step 5: Access the News API

Open the following endpoint in your browser:

```text
http://localhost:3000/news
```

The endpoint returns the collected news articles and related story groups in JSON format.

### Step 6: Launch the Frontend

Open `index.html` using a local development server, such as the VS Code Live Server extension.

Ensure the frontend API configuration points to the running backend.

## API Reference

| Method | Endpoint | Description                                       |
| ------ | -------- | ------------------------------------------------- |
| GET    | `/`      | Checks backend server availability.               |
| GET    | `/news`  | Retrieves news articles and related story groups. |

### Example API Response Structure

```json
{
  "news": [
    {
      "title": "Example news headline",
      "source": "News Publisher",
      "url": "https://example.com/article"
    }
  ],
  "storyGroups": []
}
```

*The example illustrates the response structure; actual article data depends on the configured RSS feeds.*

## Engineering Highlights

NewsMirror demonstrates the practical application of several software engineering concepts:

- **Full-Stack Development:** Integration of a JavaScript frontend with a Node.js and Express backend.
- **API Development:** Designing and consuming REST-style endpoints.
- **Data Aggregation:** Collecting information from multiple external RSS sources.
- **Natural Language Processing:** Applying TF-IDF to represent text for similarity analysis.
- **Similarity Algorithms:** Using Cosine Similarity to discover related articles.
- **Dynamic UI Rendering:** Presenting continuously retrieved and processed information.
- **Browser-Based Persistence:** Using LocalStorage to retain user-created notes.

## Current Scope & Limitations

- News availability depends on the accessibility and update frequency of external RSS feeds.
- Story matching is based on textual similarity and may not always identify the actual context of an event.
- Saved notes are stored locally in the browser and are not synchronized across devices.
- Article images and descriptions depend on the metadata provided by individual publishers.

## Future Enhancements

- Expand coverage to additional trusted news publishers.
- Improve story matching through advanced NLP techniques.
- Introduce publisher-wise coverage analytics.
- Add historical story tracking and comparison.
- Implement user authentication and cloud-based note synchronization.
- Explore multilingual news comparison.

## Learning Outcomes

Developing NewsMirror provided practical experience in:

- Building and integrating frontend and backend components.
- Working with external data sources and RSS feeds.
- Processing and analyzing textual data.
- Implementing similarity-based matching algorithms.
- Designing interactive and responsive web interfaces.
- Managing dependencies and version control using Git and GitHub.

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Commit your updates.
5. Submit a pull request.

## Author

**Nidhya Varlyani**

Computer Science Engineering

GitHub: [@nidhyavarlyani](https://github.com/nidhyavarlyani)

---

\<p align="center">
&#x20; \<strong>NewsMirror\</strong>\<br/>
&#x20; Explore beyond the headline. Understand the story.
\</p>

