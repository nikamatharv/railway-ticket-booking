const stations = ["Satara", "Pune", "Mumbai", "Kolhapur"];
// Sample data, not real train timings. seats = seats per journey date.
const trains = [
  { no: "101", name: "Sahyadri Demo", from: "Satara", to: "Pune", time: "07:00", fare: 120, seats: 3 },
  { no: "102", name: "Deccan Demo", from: "Pune", to: "Mumbai", time: "09:30", fare: 210, seats: 5 },
  { no: "103", name: "Krishna Demo", from: "Kolhapur", to: "Pune", time: "06:15", fare: 180, seats: 4 },
  { no: "104", name: "Koyna Demo", from: "Pune", to: "Satara", time: "18:00", fare: 120, seats: 3 }
];
const $ = id => document.getElementById(id);
let bookings = [];
try { bookings = JSON.parse(localStorage.getItem("bookings")) || []; } catch (e) {}
let selected = null;

const save = () => { try { localStorage.setItem("bookings", JSON.stringify(bookings)); } catch (e) {} };
const seatsLeft = (t, date) => t.seats - bookings.filter(b => b.no === t.no && b.date === date).length;

function row(text, label, action, disabled) {
  const div = document.createElement("div");
  div.className = "row";
  const span = document.createElement("span");
  span.textContent = text; // textContent keeps user input from running as HTML
  const btn = document.createElement("button");
  btn.textContent = label;
  btn.disabled = disabled;
  btn.onclick = action;
  div.append(span, btn);
  return div;
}

function search() {
  const from = $("from").value, to = $("to").value, date = $("date").value;
  const found = trains.filter(t => t.from === from && t.to === to);
  $("msg").textContent = found.length ? "" : "No trains on this route. Try another pair of stations.";
  $("results").replaceChildren(...found.map(t => {
    const left = seatsLeft(t, date);
    return row(`${t.no} ${t.name}, ${t.time}, ₹${t.fare}, ${left} seats left`, "Select", () => {
      selected = { ...t, date };
      $("chosen").textContent = `${t.name} on ${date}`;
      $("book").hidden = false;
    }, left <= 0);
  }));
}

function showBookings() {
  const list = bookings.map((b, i) => row(`PNR ${b.pnr}: ${b.name} (${b.age}), ${b.from} to ${b.to}, ${b.date}`, "Cancel ticket", () => {
    bookings.splice(i, 1);
    save();
    refresh();
  }));
  $("bookings").replaceChildren(...list);
  if (!list.length) $("bookings").textContent = "No tickets yet. Search for a train to book one.";
}

function refresh() {
  showBookings();
  if ($("results").children.length) search();
}

for (const id of ["from", "to"]) stations.forEach(s => $(id).add(new Option(s, s)));
$("to").value = "Pune";
const now = new Date();
$("date").min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

$("search").onsubmit = e => { e.preventDefault(); $("book").hidden = true; search(); };

$("passenger").onsubmit = e => {
  e.preventDefault();
  const name = $("name").value.trim();
  if (name.length < 3) { $("msg").textContent = "Enter a name with at least 3 letters."; return; }
  if (seatsLeft(selected, selected.date) <= 0) { $("msg").textContent = "This train is full."; return; }
bookings.push({ pnr: Date.now().toString().slice(-8), no: selected.no, from: selected.from, to: selected.to, date: selected.date, name, age: $("age").value });  save();
  e.target.reset();
  $("book").hidden = true;
  $("msg").textContent = "Ticket booked.";
  refresh();
};

showBookings();