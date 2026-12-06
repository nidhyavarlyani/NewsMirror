const Parser = require("rss-parser");

const parser = new Parser({
    customFields: {
        item: ["media:content"]
    }
});

async function testIndiaToday(){
    try{
        const feed = await parser.parseURL(
            "https://www.indiatoday.in/rss/1206578"
        );

        console.log("INDIA TODAY ITEMS:");

        console.dir(feed.items.slice(0, 3), {
            depth: 5
        });

    }catch(error){
        console.log("India Today RSS failed:");
        console.log(error.message);
    }
}

testIndiaToday();