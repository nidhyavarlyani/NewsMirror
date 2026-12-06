const Parser=require("rss-parser");
const natural=require("natural");
const express=require("express");
const cors=require("cors");

const parser=new Parser({
    customFields:{
        item:["media:content"]
    }
});
const TfIdf=natural.TfIdf;
const app=express();
const PORT=process.env.PORT || 3000;

app.use(cors());


function getCategory(item) {
    const title = (item.title || "").toLowerCase();
    const categories = (item.categories || [])
        .join(" ")
        .toLowerCase();

    const text = title + " " + categories;

    // Topic-based categories first
    if (/entertainment|bollywood|celebrity|influencer|actor|actress|film|movie|cinema|music video|tv show|reality show/.test(text))
    return "Entertainment";
    if (/cricket|football|tennis|hockey|sports|sport|wwe|ufc|nba|nfl|ipl|t20|fifa|olympics|wrestling|boxing|racing|formula 1|grand prix|badminton|golf|volleyball|basketball|baseball|rugby|athlete|tournament|match|weigh-in|championship|premier league|world cup|seth rollins|roman reigns|triple h|sanju samson|gautam gambhir/.test(text))
        return "Sports";
    if (/technology|artificial intelligence|\bai\b|software|gadget|cybersecurity|smartphone/.test(text))
        return "Technology";
    if (/business|economy|market|finance|stock|banking|company|shares/.test(text))
        return "Business";
    // International indicators
    if (/world news|international|foreign affairs|white house|us election|ukraine|gaza|israel|iran|pakistan|china|russia|united states|donald trump/.test(text))
        return "World";
    // India-related indicators
    if (/\bindia\b|\bindian\b|karnataka|delhi|mumbai|bengaluru|chennai|hyderabad|lok sabha|rajya sabha|supreme court of india/.test(text))
        return "India";

    return "General";
}
function extractImage(item){
    if(item.enclosure&&item.enclosure.url)
        return item.enclosure.url;

    if(
        item["media:content"]&&
        item["media:content"].$&&
        item["media:content"].$.url
    )
        return item["media:content"].$.url;

    const html=
        item.content||
        item["content:encoded"]||
        "";

    const match=html.match(
        /<img[^>]+src=["']([^"']+)["']/i
    );

    if(match)
        return match[1];

    return null;
}

async function getNewsFromRSS(url,source){
    try{
        const feed=await parser.parseURL(url);

        const news=feed.items.map(function(item){
            return{
                source:source,
                title:item.title,
                date:item.pubDate,
                description:item.contentSnippet,
                url:(item.link||"").trim(),
                image:extractImage(item),
                category:getCategory(item),
                originalCategory:item.categories
                    ?item.categories.join(", ")
                    :"General"
            };
        });

        return news;
    }catch(error){
        console.log(source+" RSS failed:",error.message);
        return [];
    }
}

function calculateSimilarities(news){
    const stopWords=new Set([
        "the","a","an","as","of","to","in","on","for","and",
        "at","by","from","with","is","are","was","were","has",
        "have","had","this","that","after","before","over",
        "into","amid","says","said","new","day","latest"
    ]);

    function getKeywords(title){
        return new Set(
            title
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g," ")
                .split(/\s+/)
                .filter(function(word){
                    return word.length>2&&!stopWords.has(word);
                })
        );
    }

    const tfidf=new TfIdf();

    for(let item of news){
        tfidf.addDocument(item.title||"");
    }

    const vectors=[];
    let words=new Set();

    for(let i=0;i<news.length;i++){
        tfidf.listTerms(i).forEach(function(item){
            words.add(item.term);
        });
    }

    words=Array.from(words);

    for(let i=0;i<news.length;i++){
        const vector=[];
        const terms=tfidf.listTerms(i);

        for(let word of words){
            let value=0;

            for(let item of terms){
                if(item.term===word){
                    value=item.tfidf;
                    break;
                }
            }

            vector.push(value);
        }

        vectors.push(vector);
    }

    for(let i=0;i<news.length;i++){
        news[i].relatedNews=[];

        for(let j=0;j<news.length;j++){
            if(i===j)
                continue;

            if(news[i].source===news[j].source)
                continue;

            const vectorA=vectors[i];
            const vectorB=vectors[j];

            let dotProduct=0;
            let magnitudeA=0;
            let magnitudeB=0;

            for(let k=0;k<vectorA.length;k++){
                dotProduct+=vectorA[k]*vectorB[k];
                magnitudeA+=vectorA[k]*vectorA[k];
                magnitudeB+=vectorB[k]*vectorB[k];
            }

            if(magnitudeA===0||magnitudeB===0)
                continue;

            const tfidfScore=
                dotProduct/
                (Math.sqrt(magnitudeA)*Math.sqrt(magnitudeB));

            const keywordsA=getKeywords(news[i].title||"");
            const keywordsB=getKeywords(news[j].title||"");

            let commonWords=0;

            for(let word of keywordsA){
                if(keywordsB.has(word)){
                    commonWords++;
                }
            }

            const smallerSet=Math.min(
                keywordsA.size,
                keywordsB.size
            );

            const keywordScore=
                smallerSet>0
                ?commonWords/smallerSet
                :0;

            const sameCategory=
                news[i].category===news[j].category;

            const isRelated=
                (
                    tfidfScore>=0.25&&
                    commonWords>=2
                )||
                (
                    keywordScore>=0.40&&
                    commonWords>=3
                );

            if(isRelated){
                news[i].relatedNews.push({
                    source:news[j].source,
                    title:news[j].title,
                    url:news[j].url,
                    category:news[j].category,
                    similarity:Number(
                        Math.max(
                            tfidfScore,
                            keywordScore
                        ).toFixed(2)
                    )
                });
            }
        }

        news[i].relatedNews.sort(function(a,b){
            return b.similarity-a.similarity;
        });

        news[i].relatedNews=
            news[i].relatedNews.slice(0,3);
    }

    return news;
}
function createStoryGroups(news){
    const groups=[];
    const assigned=new Set();

    for(let i=0;i<news.length;i++){
        if(assigned.has(i))
            continue;

        const articles=[news[i]];
        const sources=new Set([news[i].source]);

        for(let j=0;j<news.length;j++){
            if(i===j)
                continue;

            if(assigned.has(j))
                continue;

            if(sources.has(news[j].source))
                continue;

            const related=news[i].relatedNews.find(function(item){
                return item.url===news[j].url;
            });

            if(related){
                articles.push(news[j]);
                sources.add(news[j].source);
            }
        }

        if(articles.length>=2){
            for(let article of articles){
                const index=news.findIndex(function(item){
                    return item.url===article.url;
                });

                if(index!==-1){
                    assigned.add(index);
                }
            }

            groups.push({
                title:articles[0].title,
                articles:articles,
                sourceCount:articles.length
            });
        }
    }

    groups.sort(function(a,b){
        return b.sourceCount-a.sourceCount;
    });

    return groups;
}
// Serve the NewsMirror frontend
app.get("/", function(req, res) {
    res.sendFile(__dirname + "/index.html");
});

// Serve frontend CSS
app.get("/style.css", function(req, res) {
    res.sendFile(__dirname + "/style.css");
});

// Serve frontend JavaScript
app.get("/script.js", function(req, res) {
    res.sendFile(__dirname + "/script.js");
});

app.get("/news",async function(req,res){
    try{
        const htNews=await getNewsFromRSS(
            "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml",
            "Hindustan Times"
        );

        const toiNews=await getNewsFromRSS(
            "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
            "Times of India"
        );

        const indiaTodayNews=await getNewsFromRSS(
            "https://www.indiatoday.in/rss/1206578",
            "India Today"
        );
        const techNews = await getNewsFromRSS(
            "https://www.theverge.com/rss/index.xml",
            "The Verge"
        );
        const sportsNews = await getNewsFromRSS(
            "https://feeds.feedburner.com/ndtvsports-latest",
            "NDTV Sports"
        );
        
        const entertainmentNews = await getNewsFromRSS(
            "https://www.hindustantimes.com/feeds/rss/entertainment/rssfeed.xml",
            "Hindustan Times"
        );


        const news=[
            ...htNews,
            ...toiNews,
            ...indiaTodayNews,
            ...techNews,
            ...sportsNews,
            ...entertainmentNews
        ];
        const categoryCounts = {};

news.forEach(function(item) {
    categoryCounts[item.category] =
        (categoryCounts[item.category] || 0) + 1;
});

console.log("CATEGORY COUNTS:", categoryCounts);
console.log(
    "ENTERTAINMENT HEADLINES:",
    news
        .filter(item => item.category === "Entertainment")
        .map(item => ({
            source: item.source,
            title: item.title
        }))
);



        news.sort(function(a,b){
            return new Date(b.date)-new Date(a.date);
        });

        calculateSimilarities(news);

        const storyGroups=createStoryGroups(news);

        res.json({
            news:news,
            storyGroups:storyGroups
        });

    }catch(error){
        console.log("Error fetching news:",error);

        res.status(500).json({
            error:"Unable to fetch news"
        });
    }
});

app.listen(PORT,function(){
    console.log(
        "NewsMirror server is running on port "+PORT
    );
});