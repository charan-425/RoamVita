const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req,res)=>{
    const { q, category } = req.query;
    let filter = {};

    if (q && q.trim() !== "") {
        const searchQuery = q.trim();
        filter.$or = [
            { location: { $regex: searchQuery, $options: "i" } },
            { country: { $regex: searchQuery, $options: "i" } },
            { title: { $regex: searchQuery, $options: "i" } }
        ];
    }

    if (category && category.trim() !== "") {
        filter.category = category.trim();
    }

    const allListings = await Listing.find(filter);

    res.render("listings/index.ejs", { 
        allListings, 
        searchQuery: q || "",
        selectedCategory: category || ""
    });
};

module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id).populate({path: "reviews", populate:{path:"author",},}).populate("owner");
    if(!listing){
        req.flash("error", "Listing does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", {listing});
};

module.exports.createListing=async(req,res)=>{
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    }).send();

    let url=req.file.path;
    let filename=req.file.filename;
    const newListing=new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image= {url, filename};
    if(response.body.features && response.body.features.length) {
        newListing.geometry = response.body.features[0].geometry;
    } else {
        newListing.geometry = { type: "Point", coordinates: [77.2090, 28.6139] };
    }
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error", "Listing does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl= listing.image.url;
    originalImageUrl=originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs",{listing, originalImageUrl});
};

module.exports.updateListing=async(req,res)=>{
    let {id} = req.params;
    let listing=await Listing.findByIdAndUpdate(id, {...req.body.listing});
    if(req.body.listing.location) {
        let response = await geocodingClient.forwardGeocode({
            query: req.body.listing.location,
            limit: 1
        }).send();
        if(response.body.features && response.body.features.length) {
            listing.geometry = response.body.features[0].geometry;
        }
    }
    if(typeof req.file!="undefined"){
        let url=req.file.path;
        let filename=req.file.filename;
        listing.image={url, filename};
    }
    await listing.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing= async(req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};