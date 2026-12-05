const mongoose = require("mongoose");
const initData = require("./data");
const Listing = require("../models/listing.js");

main()
    .then(()=>{
        console.log("connection successful");
    })
    .catch((err)=>{
        console.log(err);
    })

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

const initDB = async ()=>{
    await Listing.deleteMany({});
    initData.data= initData.data.map((obj) => ({
        ...obj, 
        owner: '696ddd407c1625c9de376100',
        geometry: { type: "Point", coordinates: [77.2090, 28.6139] }
    }));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
}

initDB();