const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

// Simulated hazards: coordinates + message + severity
let hazards = [
  { id: 1, pos: [17.8, 78.7], msg: "Flooded road!", severity: "high", imageUrl: "https://via.placeholder.com/150" },
  { id: 2, pos: [17.9, 78.8], msg: "Potholes", severity: "medium", imageUrl: "https://via.placeholder.com/150" },
];

const searchLocation = async (query) => {
  const res = await axios.get(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`
  );
  return res.data.map(place => ({
    label: place.display_name,
    value: [parseFloat(place.lat), parseFloat(place.lon)]
  }));
};

app.get("/hazards", (req, res) => {
  res.json(hazards);
});

app.post("/hazards", (req, res) => {
  const newHazard = { id: Date.now(), ...req.body };
  hazards.push(newHazard);
  res.json(newHazard);
});

app.listen(5000, () => console.log("Hazard server running on http://localhost:5000"));