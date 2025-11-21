const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public')); // your HTML/CSS/JS files

const BUSES_FILE = './public/buses.json';

// Get all buses
app.get('/api/buses', (req, res) => {
  const data = JSON.parse(fs.readFileSync(BUSES_FILE));
  res.json(data);
});

// Delete a bus by id
app.delete('/api/buses/:id', (req, res) => {
  const id = req.params.id;
  let buses = JSON.parse(fs.readFileSync(BUSES_FILE));
  const lengthBefore = buses.length;
  buses = buses.filter(b => b.id !== id);

  if (buses.length === lengthBefore) return res.status(404).json({ error: 'Bus not found' });

  fs.writeFileSync(BUSES_FILE, JSON.stringify(buses, null, 2));
  res.json({ success: true, message: 'Bus deleted' });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

async function deleteBus(busId) {
  if (!confirm('Are you sure you want to delete this bus?')) return;

  try {
    const res = await fetch(`/api/buses/${busId}`, { method: 'DELETE' });
    const data = await res.json();

    if (res.ok) {
      alert('Bus deleted successfully.');
      loadBuses(); // reload list
    } else {
      alert(data.error || 'Failed to delete bus.');
    }
  } catch (err) {
    console.error(err);
    alert('Error deleting bus.');
  }
}

async function loadBuses() {
  try {
    const response = await fetch('/api/buses');
    const jsonBuses = await response.json();
    const ownerBuses = JSON.parse(localStorage.getItem('buses') || '[]');
    const allBuses = [...jsonBuses, ...ownerBuses];
    renderBuses(allBuses);
    populateRouteFilter(allBuses);
  } catch (err) {
    console.error(err);
    alert('Failed to load buses.');
  }
}
