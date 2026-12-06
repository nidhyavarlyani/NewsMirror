const natural = require("natural");

const TfIdf = natural.TfIdf;

const tfidf = new TfIdf();

const news1 = "India launches new AI education program";

const news2 = "New artificial intelligence education initiative launched in India";

const news3 = "India wins cricket match against Australia";


tfidf.addDocument(news1);
tfidf.addDocument(news2);
tfidf.addDocument(news3);


// Get all unique words

let words = new Set();

for (let i = 0; i < 3; i++) {

    tfidf.listTerms(i).forEach(function(item) {
        words.add(item.term);
    });

}

words = Array.from(words);


// Create TF-IDF vector

function createVector(documentIndex) {

    let vector = [];

    for (let word of words) {

        let value = 0;

        const terms = tfidf.listTerms(documentIndex);

        for (let item of terms) {

            if (item.term === word) {
                value = item.tfidf;
                break;
            }

        }

        vector.push(value);
    }

    return vector;
}


// Create vectors

const vector1 = createVector(0);

const vector2 = createVector(1);

const vector3 = createVector(2);


console.log("\nVector 1:");
console.log(vector1);

console.log("\nVector 2:");
console.log(vector2);

console.log("\nVector 3:");
console.log(vector3);
function cosineSimilarity(vectorA, vectorB) {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];

        magnitudeA += vectorA[i] * vectorA[i];

        magnitudeB += vectorB[i] * vectorB[i];
    }

    return dotProduct /
        (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}
const similarity12 =
    cosineSimilarity(vector1, vector2);

const similarity13 =
    cosineSimilarity(vector1, vector3);

console.log("\nNews 1 vs News 2:");
console.log(similarity12);

console.log("\nNews 1 vs News 3:");
console.log(similarity13);