/*

Funktioner:
Skapa todos
Uppdatera todos
    - Uppdatera status
    - Uppdatera namn
Radera todos
Lista upp todos

Endpoints:

GET /todos (hämta alla todos)
-> 200 Ok [todos...]

POST /todos (skapa en todo)
{
    "id": 1,
    "title": string,
    "deadline": date,
    "status": string,
}
-> 201 Created {todo}
-> 400 Bad Request {error}

PUT /todos/:id/title (uppdatera titel för en todo)
{
    "title": string
}
-> 204 No Content

PUT /todos/:id/status (uppdatera status för en todo)
{
    "status": string
}
-> 204 No Content

DELETE /todos/:id (radera en todo)
-> 204 No Content
-> 404 Not Found

*/

// Express är ett ramverk för att bygga webbservrar och API:er i Node.js
const express = require("express");
const app = express();

// Vår databas - en array som håller alla todos i minnet
// OBS: När servern startas om försvinner alla ändringar
// Senare kommer vi byta ut detta mot en riktig databas (PostgreSQL)
const todos = [
    {
        id: 1,
        title: "Complete project proposal",
        deadline: new Date("2025-11-10"),
        status: "PENDING"
    },
    {
        id: 2,
        title: "Review pull requests",
        deadline: new Date("2025-11-06"),
        status: "PENDING"
    },
    {
        id: 3,
        title: "Update documentation",
        deadline: new Date("2025-11-08"),
        status: "PENDING"
    },
    {
        id: 4,
        title: "Fix bug in authentication module",
        deadline: new Date("2025-11-05"),
        status: "PENDING"
    },
    {
        id: 5,
        title: "Prepare weekly status report",
        deadline: new Date("2025-11-07"),
        status: "PENDING"
    },
    {
        id: 6,
        title: "Schedule team meeting",
        deadline: new Date("2025-11-12"),
        status: "PENDING"
    },
    {
        id: 7,
        title: "Refactor user service",
        deadline: new Date("2025-11-15"),
        status: "PENDING"
    },
    {
        id: 8,
        title: "Write unit tests for new features",
        deadline: new Date("2025-11-09"),
        status: "PENDING"
    },
    {
        id: 9,
        title: "Deploy to staging environment",
        deadline: new Date("2025-11-11"),
        status: "PENDING"
    },
    {
        id: 10,
        title: "Update dependencies",
        deadline: new Date("2025-11-14"),
        status: "PENDING"
    }
];

// Räknare för att ge varje ny todo ett unikt ID
// Startar på 11 eftersom vi redan har 10 todos ovan
let idCounter = 11;

// Middleware som gör att vi kan läsa JSON-data från request body
// Utan denna kan vi inte ta emot data från klienten
app.use(express.json());

// ============================================
// POST /todos - Skapa en ny todo
// ============================================
app.post("/todos", (req, res) => {
    // Validering 1: Kolla att title finns med i requesten
    const title = req.body.title;
    if (title === undefined) {
        res.status(400).json({
            error: "Property 'title' must be included"
        });
        return;
    }

    // Validering 2: Kolla att title är en sträng
    if (typeof title !== "string") {
        res.status(400).json({
            error: "Property 'title' must be a string"
        });
        return;
    }

    // Validering 3: Kolla att title inte är tom (bara mellanslag)
    // trim() tar bort mellanslag i början och slutet
    if (title.trim().length === 0) {
        res.status(400).json({
            error: "Property 'title' must not be blank"
        });
        return;
    }

    // Validering 4: Kolla att deadline finns med
    const deadlineString = req.body.deadline;
    if (deadlineString === undefined) {
        res.status(400).json({
            error: "Property 'deadline' must be included"
        });
        return;
    }

    // Validering 5: Kolla att deadline är en sträng
    if (typeof deadlineString !== "string") {
        res.status(400).json({
            error: "Property 'deadline' must be a string with a date (YYYY-MM-DD)"
        });
        return;
    }

    // Försök konvertera strängen till ett Date-objekt
    const deadline = new Date(deadlineString);

    // Validering 6: Kolla att datumet är giltigt
    // Om det är ogiltigt blir getTime() NaN (Not a Number)
    if (Number.isNaN(deadline.getTime())) {
        res.status(400).json({
            error: "Property 'deadline' must be a valid date (YYYY-MM-DD)"
        });
        return;
    }

    // Allt är ok! Skapa todo-objektet
    // idCounter++ använder nuvarande värde och ökar det sen med 1
    const todo = {
        id: idCounter++,
        title,
        deadline,
        status: "PENDING",
    };

    // Lägg till i vår array
    todos.push(todo);

    // Skicka tillbaka den nya todon med statuskod 201 (Created)
    res.status(201).json(todo);
});

// ============================================
// GET /todos - Hämta alla todos
// ============================================
app.get("/todos", (req, res) => {
    // Enkelt! Skicka bara tillbaka hela arrayen som JSON
    res.json(todos);
});

// ============================================
// GET /todos/search-title - Sök todo via titel
// ============================================
// OBS: Denna måste stå FÖRE /todos/:id annars kommer Express
// tro att "search-title" är ett id och skicka till fel route
app.get("/todos/search-title", (req, res) => {
    // Query params kommer från URL:en, t.ex. /todos/search-title?title=bug
    const title = req.query.title;
    if (title === undefined) {
        res.status(400).json({ error: "Query param 'title' must be included" });
        return;
    }

    if (typeof title !== "string") {
        res.status(400).json({ error: "Query param 'title' must be a string" });
        return;
    }

    // Sök genom todos och hitta första som innehåller söktexten
    // toLowerCase() gör sökningen case-insensitive (skillnad mellan stora/små bokstäver spelar ingen roll)
    // includes() kollar om texten finns någonstans i titeln
    const todo = todos.find(all => all.title.toLowerCase().includes(title.toLowerCase()));
    if (todo === undefined) {
        res.status(404).json({ error: "Todo with id not found" });
        return;
    }

    res.json(todo);
});

// ============================================
// GET /todos/:id - Hämta en specifik todo
// ============================================
app.get("/todos/:id", (req, res) => {
    // :id i URL:en blir en parameter, t.ex. /todos/5 ger req.params.id = "5"
    // parseInt() konverterar strängen till ett nummer
    const id = Number.parseInt(req.params.id);

    // Om användaren skickar något som inte är ett nummer blir det NaN
    if (Number.isNaN(id)) {
        res.status(400).json({ error: "Id param must be a number" });
        return;
    }

    // Sök i arrayen efter en todo med matchande id
    const todo = todos.find(all => all.id === id);
    if (todo === undefined) {
        res.status(404).json({ error: "Todo with id not found" });
        return;
    }

    res.json(todo);
});

// ============================================
// PUT /todos/:id/title - Uppdatera titel
// ============================================
app.put("/todos/:id/title", (req, res) => {
    // Hämta och validera id från URL:en
    const id = Number.parseInt(req.params.id);
    if (Number.isNaN(id)) {
        res.status(400).json({ error: "Id param must be a number" });
        return;
    }

    // Samma validering som när vi skapar en todo
    const title = req.body.title;
    if (title === undefined) {
        res.status(400).json({
            error: "Property 'title' must be included"
        });
        return;
    }

    if (typeof title !== "string") {
        res.status(400).json({
            error: "Property 'title' must be a string"
        });
        return;
    }

    if (title.trim().length === 0) {
        res.status(400).json({
            error: "Property 'title' must not be blank"
        });
        return;
    }

    // Hitta todon som ska uppdateras
    const todo = todos.find(all => all.id === id);
    if (todo === undefined) {
        res.status(404).send();
    }

    // Uppdatera titeln direkt på objektet i arrayen
    todo.title = title;
    // 204 betyder "No Content" - operationen lyckades men vi skickar inget tillbaka
    res.status(204).send();
});

// ============================================
// PUT /todos/:id/status - Uppdatera status
// ============================================
app.put("/todos/:id/status", (req, res) => {
    // Validera id
    const id = Number.parseInt(req.params.id);
    if (Number.isNaN(id)) {
        res.status(400).json({ error: "Id param must be a number" });
        return;
    }

    // Hämta och validera status
    const status = req.body.status;
    if (status === undefined) {
        res.status(400).json({
            error: "Property 'status' must be included"
        });
        return;
    }

    if (typeof status !== "string") {
        res.status(400).json({
            error: "Property 'status' must be a string"
        });
        return;
    }

    // Kolla att status är ett av de tillåtna värdena
    // Vi använder && (OCH) och !== (inte lika med) för att säkerställa korrekt värde
    if (status !== "PENDING" && status !== "IN-PROGRESS" && status !== "COMPLETED") {
        res.status(400).json({
            error: "Property 'status' must be 'PENDING', 'IN-PROGRESS' OR 'COMPLETED'"
        });
        return;
    }

    // Hitta och uppdatera todon
    const todo = todos.find(all => all.id === id);
    if (todo === undefined) {
        res.status(404).send();
    }

    todo.status = status;
    res.status(204).send();
});

// ============================================
// DELETE /todos/:id - Radera en todo
// ============================================
app.delete("/todos/:id", (req, res) => {
    // Validera id
    const id = Number.parseInt(req.params.id);
    if (Number.isNaN(id)) {
        res.status(400).json({ error: "Id param must be a number" });
        return;
    }

    // Loopa igenom arrayen och hitta todon med matchande id
    for (let i = 0; i < todos.length; i++) {
        const todo = todos[i];
        if (todo.id === id) {
            // splice(index, antal) tar bort element från arrayen
            // splice(i, 1) betyder "ta bort 1 element på position i"
            todos.splice(i, 1);
            res.status(204).send();
            return;
        }
    }

    // Om vi kommer hit hittades ingen todo med det id:t
    res.status(404).send();
});

// ============================================
// Starta servern
// ============================================
// listen() startar servern på port 3000
// Callback-funktionen körs när servern är igång och redo
app.listen(3000, () => {
    console.log("Server started on port 3000.");
});