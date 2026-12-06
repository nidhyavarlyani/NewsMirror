const container = document.getElementById("news-container");
const searchInput = document.getElementById("search-input");
const sourceFilter = document.getElementById("source-filter");
const breakingText = document.getElementById("breaking-text");
const focusContainer = document.getElementById("focus-container");
const trendingContainer = document.getElementById("trending-container");
const coverageContainer = document.getElementById("coverage-container");
// Notes elements
const notesButton = document.getElementById("floating-notes-button");
const notesPopup = document.getElementById("quick-notes-popup");
const closeNotesButton = document.getElementById("close-quick-notes");
const quickNotesForm = document.getElementById("quick-notes-form");

const quickNoteTitle = document.getElementById("quick-note-title");
const quickNoteContent = document.getElementById("quick-note-content");
const quickNoteArticle = document.getElementById("quick-note-article");
const quickNoteUrl = document.getElementById("quick-note-url");

const notesContainer = document.getElementById("notes-container");
const notesSearch = document.getElementById("notes-search");
let visibleArticleCount = 10;
const articleBatchSize = 10;

const showMoreButton = document.createElement("button");
showMoreButton.id = "show-more-button";
showMoreButton.className = "show-more-button";
showMoreButton.textContent = "Show More Articles ↓";
showMoreButton.hidden = true;

container.insertAdjacentElement("afterend", showMoreButton);
let savedNotes = [];
try {
    savedNotes = JSON.parse(localStorage.getItem("newsLensNotes")) || [];
} catch (error) {
    console.log("Unable to read saved notes:", error);
}
let editingNoteId = null;

let showFocus = true;
let storyGroups = [];
let backendNews = [];
let selectedCategory = "all";
let breakingIndex = 0;
let breakingTimer = null;

function startBreakingNews() {
    if (!backendNews.length) return;

    if (breakingTimer) {
        clearInterval(breakingTimer);
    }

    breakingIndex = 0;
    breakingText.textContent = backendNews[breakingIndex].title;

    breakingTimer = setInterval(function() {
        breakingText.classList.add("fade-out");

        setTimeout(function() {
            breakingIndex = (breakingIndex + 1) % backendNews.length;
            breakingText.textContent = backendNews[breakingIndex].title;
            breakingText.classList.remove("fade-out");
        }, 450);
    }, 5000);
}

function displayInFocus(storyGroups) {
    const focusSection = document.getElementById("focus-section");

    focusSection.style.display = showFocus ? "block" : "none";
    focusContainer.innerHTML = "";

    if (!storyGroups || storyGroups.length === 0) {
        focusContainer.innerHTML = `
            <div class="no-focus">
                <p>No multi-source stories available right now.</p>
            </div>
        `;
        return;
    }

    const group = storyGroups[0];
    const articles = group.articles || [];

    if (articles.length < 2) {
        focusContainer.innerHTML = `
            <div class="no-focus">
                <p>No multi-source stories available right now.</p>
            </div>
        `;
        return;
    }

    const mainArticle =
        articles.find(function(article) {
            return article.image;
        }) || articles[0];

    let similarities = [];

    for (let article of articles) {
        if (!article.relatedNews) continue;

        for (let related of article.relatedNews) {
            const match = articles.find(function(item) {
                return item.url === related.url;
            });

            if (match) {
                similarities.push(related.similarity);
            }
        }
    }

    let coverageScore = 0;

    if (similarities.length > 0) {
        coverageScore = Math.round(
            similarities.reduce(function(a, b) {
                return a + b;
            }, 0) / similarities.length * 100
        );
    }

    const articleCards = articles.map(function(article) {
        return `
            <a
                href="${article.url}"
                target="_blank"
                rel="noopener noreferrer"
                class="publisher-card"
            >
                <span class="publisher-name">${article.source}</span>
                <h4>${article.title}</h4>
                <span class="publisher-link">Open original article →</span>
            </a>
        `;
    }).join("");

    focusContainer.innerHTML = `
        <article class="focus-story">
            <div class="focus-main-image">
                ${
                    mainArticle.image
                    ? `<img src="${mainArticle.image}" alt="${mainArticle.title}">`
                    : `<div class="focus-no-image">NewsLens</div>`
                }
                <div class="focus-image-overlay">
                    <div class="focus-meta">
                        <span>${mainArticle.category}</span>
                        <span>${articles.length} PUBLISHERS</span>
                    </div>
                    <h3>${group.title}</h3>
                </div>
            </div>
            <div class="focus-comparison">
                <div class="comparison-heading">
                    <div>
                        <p>HEADLINE COMPARISON</p>
                        <h3>How the headlines differ</h3>
                    </div>
                    <span class="coverage-score">${coverageScore}% related</span>
                </div>
                <div class="publisher-headlines">
                    ${articleCards}
                </div>
                <button class="compare-button" type="button" id="compare-story-button">
                    Compare Story →
                </button>
                <div class="comparison-message" id="comparison-message"></div>
            </div>
        </article>
    `;

    const compareButton = document.getElementById("compare-story-button");
    const comparisonMessage = document.getElementById("comparison-message");

    compareButton.addEventListener("click", function() {
        comparisonMessage.innerHTML = `
            <strong>${articles.length} publishers</strong>
            are covering this story.
            Click any headline above to read the original coverage.
        `;

        comparisonMessage.classList.add("show");
    });
}

function displayNews() {
    container.innerHTML = "";
    let displayedCount = 0;
    let matchingCount = 0;
    const searchText = searchInput.value.toLowerCase();
    const selectedSource = sourceFilter.value;

    for (let item of backendNews) {
        const matchesSearch = item.title.toLowerCase().includes(searchText);
        const matchesSource =
            selectedSource === "all" || item.source === selectedSource;
        const matchesCategory =
            selectedCategory === "all" || item.category === selectedCategory;

        if (matchesSearch && matchesSource && matchesCategory) {
    matchingCount++;

    if (displayedCount >= visibleArticleCount) {
        continue;
    }

    displayedCount++;

    const card = document.createElement("div");
            card.className = "news-card";

            
let relatedHTML = "";

if (item.relatedNews && item.relatedNews.length > 0) {
    relatedHTML = `
        <div class="related-stories">
            <h4>Related Stories</h4>
            ${item.relatedNews.slice(0, 2).map(function(story) {
                return `
                    <a
                        href="${story.url}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="related-story"
                    >
                        <span>${story.source}</span>
                        <strong>${story.title}</strong>
                        <small>Similarity: ${Math.round(story.similarity * 100)}%</small>
                    </a>
                `;
            }).join("")}
        </div>
    `;
} else {
    const sameSource = backendNews.filter(function(story) {
        return story.source === item.source &&
            story.url !== item.url;
    }).slice(0, 2);
    relatedHTML = `
        <div class="related-stories">
            <h4>More from ${item.source}</h4>
            ${
                sameSource.length > 0
                ? sameSource.map(function(story) {
                    return `
                        <a
                            href="${story.url}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="related-story"
                        >
                            <span>${story.category || "Latest News"}</span>
                            <strong>${story.title}</strong>
                            <small>Read original article ↗</small>
                        </a>
                    `;
                }).join("")
                : `<p class="no-related-stories">No other articles from this publisher right now.</p>`
            }
        </div>
    `;
}


            card.innerHTML = `
                <div class="news-image-container">
                    ${
                        item.image
                        ? `<img src="${item.image}" class="news-image" alt="${item.title}">`
                        : `<div class="news-image-placeholder">No Image</div>`
                    }
                    <div class="news-overlay">
                        <p class="source">${item.source}</p>
                        <h3>${item.title}</h3>
                        <p class="date">${item.date}</p>
                    </div>
                </div>
                <div class="news-card-content">
                    <p class="category">${item.category} · ${item.originalCategory || "General"}</p>
                    <p class="description">${item.description || ""}</p>
                    <a href="${item.url}" target="_blank" rel="noopener noreferrer">
                        <button>Read Original Article</button>
                    </a>
                    ${relatedHTML}
                </div>
            `;

            container.appendChild(card);
        }
    }

    if (container.innerHTML === "") {
        container.innerHTML = "<p>No news found.</p>";
    }
    showMoreButton.hidden = displayedCount >= matchingCount;
}
showMoreButton.addEventListener("click", function() {
    visibleArticleCount += articleBatchSize;
    displayNews();
});
function displayTrendingStories() {
    if (!trendingContainer) return;

    const connectedStories = backendNews.filter(function(item) {
        return item.relatedNews && item.relatedNews.length > 0;
    });

    const candidates = connectedStories.concat(
        backendNews.filter(function(item) {
            return !item.relatedNews || item.relatedNews.length === 0;
        })
    );

    const seen = new Set();

    const trending = candidates.filter(function(item) {
        const key = item.url || item.title;

        if (!key || seen.has(key)) return false;

        seen.add(key);
        return true;
    }).slice(0, 4);

    if (trending.length === 0) {
        trendingContainer.innerHTML =
            '<p class="sidebar-empty">No stories available right now.</p>';
        return;
    }

    trendingContainer.innerHTML = trending.map(function(item, index) {
        return `
            <article class="sidebar-trending-item">
                <span class="sidebar-story-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>
                <div class="sidebar-story-content">
                    <a
                        class="sidebar-story-title"
                        href="${item.url}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >${item.title}</a>
                    <p class="sidebar-story-meta">
                        ${item.source || "NewsLens"} <span>·</span> ${item.category || "General"}
                    </p>
                </div>
            </article>
        `;
    }).join("");
}

function displayCoveragePulse() {
    if (!coverageContainer) return;

    const groups = (storyGroups || [])
        .filter(function(group) {
            return group.articles && group.articles.length > 1;
        })
        .sort(function(a, b) {
            return b.articles.length - a.articles.length;
        })
        .slice(0, 3);

    if (groups.length === 0) {
        coverageContainer.innerHTML = `
            <p class="sidebar-empty">
                No matching coverage yet. Check back as new stories arrive.
            </p>
        `;
        return;
    }

    coverageContainer.innerHTML = groups.map(function(group) {
        const articles = group.articles;
        const publishers = [...new Set(
            articles.map(function(article) {
                return article.source;
            }).filter(Boolean)
        )];

        const title = group.title ||
            articles[0].title ||
            "Related coverage";

        return `
            <article class="coverage-pulse-item">
                <div class="coverage-pulse-top">
                    <span class="coverage-pulse-count">
                        ${publishers.length} publishers
                    </span>
                </div>

                <a
                    class="coverage-pulse-title"
                    href="${articles[0].url}"
                    target="_blank"
                    rel="noopener noreferrer"
                >${title}</a>

                <p class="coverage-pulse-sources">
                    ${publishers.join(" · ")}
                </p>

                <div class="coverage-pulse-links">
                    ${articles.map(function(article) {
                        return `
                            <a
                                href="${article.url}"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="coverage-publisher-link"
                                title="${article.title}"
                            >${article.source} ↗</a>
                        `;
                    }).join("")}
                </div>
            </article>
        `;
    }).join("");
}

function displaySidebar() {
    displayTrendingStories();
    displayCoveragePulse();
}
function loadNews() {
    fetch(
    window.location.port === "5500"
        ? "http://localhost:3000/news"
        : "/news"
)
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Unable to fetch news");
            }

            return response.json();
        })
        .then(function(data) {
            backendNews = data.news || [];
            storyGroups = data.storyGroups || [];

            if (backendNews.length > 0) {
                startBreakingNews();
            }

            displayInFocus(storyGroups);
            displayNews();
            displaySidebar();
        })
        .catch(function(error) {
            console.log("Error:", error);
            container.innerHTML = "<p>Unable to load news.</p>";

            if (trendingContainer) {
                trendingContainer.innerHTML =
                    "<p class='sidebar-loading'>Unable to load trending stories.</p>";
            }

            if (coverageContainer) {
                coverageContainer.innerHTML =
                    "<p class='sidebar-loading'>Unable to load coverage pulse.</p>";
            }
        });
}
container.innerHTML = "<p>Loading latest news...</p>";
loadNews();
searchInput.addEventListener("input", function() {
    visibleArticleCount = 10;
    displayNews();
});
sourceFilter.addEventListener("change", function() {
    visibleArticleCount = 10;
    displayNews();
});
const categoryLinks = document.querySelectorAll(
    ".main-nav a[data-category], .sidebar-categories a[data-category]"
);
categoryLinks.forEach(function(link) {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        selectedCategory = link.dataset.category;
        visibleArticleCount = 10;

        showFocus = link.textContent.trim() === "Home";

        displayInFocus(storyGroups);

        categoryLinks.forEach(function(item) {
            item.classList.remove("active");
        });

        document.querySelectorAll(
            `.main-nav a[data-category="${selectedCategory}"], .sidebar-categories a[data-category="${selectedCategory}"]`
        ).forEach(function(item) {
            item.classList.add("active");
        });

        displayNews();
    });
});
setInterval(function() {
    loadNews();
    console.log("News updated automatically");
}, 5 * 60 * 1000);

const homepageLayout = document.getElementById("homepage-layout");
const notesSection = document.getElementById("notes-section");
const viewAllNotesButton = document.getElementById("view-all-notes");
const backToHomeButton = document.getElementById("back-to-home");
const notesForm = document.getElementById("notes-form");
const noteTitle = document.getElementById("note-title");
const noteContent = document.getElementById("note-content");
const noteArticle = document.getElementById("linked-article-title");
const noteUrl = document.getElementById("linked-article-url");
const noteStatus = document.getElementById("quick-note-status");

// Open Quick Notes
notesButton.addEventListener("click", function() {
    notesPopup.hidden = false;
});

// Close Quick Notes
closeNotesButton.addEventListener("click", function() {
    notesPopup.hidden = true;
});

// Open full Notes workspace
function showNotesWorkspace() {
    homepageLayout.hidden = true;
    notesSection.hidden = false;
    notesPopup.hidden = true;
    displaySavedNotes();
}

// Return to homepage
function showHomepage() {
    notesSection.hidden = true;
    homepageLayout.hidden = false;
    editingNoteId = null;
    notesForm.reset();
}

viewAllNotesButton.addEventListener("click", showNotesWorkspace);
backToHomeButton.addEventListener("click", showHomepage);

// Save notes in localStorage
function saveNotesToStorage() {
    localStorage.setItem("newsLensNotes", JSON.stringify(savedNotes));
}

// Create a new note
function createNote(title, content, article, url) {
    return {
        id: Date.now(),
        title: title.trim() || "Untitled Note",
        content: content.trim(),
        article: article.trim(),
        url: url.trim(),
        date: new Date().toLocaleString()
    };
}

// Quick Notes form
quickNotesForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const content = quickNoteContent.value.trim();
    if (!content) return;

    const note = createNote(
        quickNoteTitle.value,
        content,
        quickNoteArticle.value,
        quickNoteUrl.value
    );

    savedNotes.unshift(note);
    saveNotesToStorage();
    quickNotesForm.reset();
    displaySavedNotes();

    noteStatus.textContent = "✓ Note saved successfully!";
    setTimeout(function() {
        noteStatus.textContent = "";
    }, 2500);
});

// Full Notes workspace form
notesForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const content = noteContent.value.trim();
    if (!content) return;

    if (editingNoteId !== null) {
        const note = savedNotes.find(function(item) {
            return item.id === editingNoteId;
        });

        if (note) {
            note.title = noteTitle.value.trim() || "Untitled Note";
            note.content = content;
            note.article = noteArticle.value.trim();
            note.url = noteUrl.value.trim();
            note.date = new Date().toLocaleString();
        }

        editingNoteId = null;
    } else {
        savedNotes.unshift(createNote(
            noteTitle.value,
            content,
            noteArticle.value,
            noteUrl.value
        ));
    }

    saveNotesToStorage();
    notesForm.reset();
    document.getElementById("save-note-button").textContent = "Save Note";
    displaySavedNotes();
});

// Escape user text before displaying it as HTML
function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Display saved notes
function displaySavedNotes() {
    if (!notesContainer) return;

    const searchText = notesSearch ? notesSearch.value.toLowerCase() : "";

    const filteredNotes = savedNotes.filter(function(note) {
        return (note.title || "").toLowerCase().includes(searchText) ||
            (note.content || "").toLowerCase().includes(searchText) ||
            (note.article || "").toLowerCase().includes(searchText);
    });

    if (filteredNotes.length === 0) {
        notesContainer.innerHTML = `
            <div class="notes-empty-state">
                <h3>No notes found</h3>
                <p>Your saved thoughts will appear here.</p>
            </div>
        `;
        return;
    }

    notesContainer.innerHTML = filteredNotes.map(function(note) {
        const safeUrl = escapeHTML(note.url);

        return `
            <article class="saved-note">
                <div class="saved-note-top">
                    <span class="saved-note-label">PERSONAL NOTE</span>
                    <small>${escapeHTML(note.date)}</small>
                </div>
                <h3>${escapeHTML(note.title)}</h3>
                <p class="saved-note-content">${escapeHTML(note.content)}</p>
                ${note.article ? `
                    <p class="saved-note-article">
                        Related article: ${escapeHTML(note.article)}
                    </p>
                ` : ""}
                ${note.url ? `
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer">
                        Open Original Article ↗
                    </a>
                ` : ""}
                <div class="saved-note-actions">
                    <button type="button" data-edit-note="${note.id}">Edit</button>
                    <button type="button" data-delete-note="${note.id}">Delete</button>
                </div>
            </article>
        `;
    }).join("");
}

// Edit and delete notes
notesContainer.addEventListener("click", function(event) {
    const editButton = event.target.closest("[data-edit-note]");
    const deleteButton = event.target.closest("[data-delete-note]");

    if (editButton) {
        const id = Number(editButton.dataset.editNote);
        const note = savedNotes.find(function(item) {
            return item.id === id;
        });

        if (!note) return;

        editingNoteId = id;
        noteTitle.value = note.title;
        noteContent.value = note.content;
        noteArticle.value = note.article;
        noteUrl.value = note.url;

        document.getElementById("save-note-button").textContent = "Update Note";
        noteTitle.focus();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteNote);

        if (!confirm("Are you sure you want to delete this note?")) return;

        savedNotes = savedNotes.filter(function(note) {
            return note.id !== id;
        });

        saveNotesToStorage();
        displaySavedNotes();
    }
});

// Search notes
if (notesSearch) {
    notesSearch.addEventListener("input", displaySavedNotes);
}

// Initial display
displaySavedNotes();
