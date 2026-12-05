mapboxgl.accessToken = mapToken;

const listingElement = document.getElementById('listing-data');
const listing = listingElement ? JSON.parse(listingElement.textContent) : null;

const defaultCoordinates = [77.2090, 28.6139]; // Default coordinates (e.g. New Delhi) if listing geometry is not available
const coordinates = (listing && listing.geometry && listing.geometry.coordinates && listing.geometry.coordinates.length === 2)
    ? listing.geometry.coordinates
    : defaultCoordinates;

const map = new mapboxgl.Map({
    container: 'map', // container ID
    style: 'mapbox://styles/mapbox/streets-v12', // style URL
    center: coordinates, // starting position [lng, lat]
    zoom: 9 // starting zoom
});

// Create marker and popup
const popup = new mapboxgl.Popup({ offset: 25 })
    .setHTML(`<h4>${listing ? listing.title : 'Listing Location'}</h4><p>Exact location will be provided after booking</p>`);

const marker = new mapboxgl.Marker({ color: "#fe424d" })
    .setLngLat(coordinates)
    .setPopup(popup)
    .addTo(map);
